"""Perfect Live Activities integration."""
from __future__ import annotations

import logging
import re
from pathlib import Path
from typing import Any

from homeassistant.components.http import StaticPathConfig
from homeassistant.components import frontend, panel_custom
from homeassistant.core import HomeAssistant, callback, Event, State
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.storage import Store
from homeassistant.helpers.template import Template
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers import service
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import slugify

from .const import (
    DOMAIN, STORAGE_VERSION, STORAGE_KEY,
    WS_TYPE_LIST, WS_TYPE_SAVE, WS_TYPE_DELETE,
)

_LOGGER = logging.getLogger(__name__)
TAG_RE = re.compile(r"^[a-zA-Z0-9_-]{1,64}$")


def _render(hass: HomeAssistant, value: Any, state: State | None = None) -> str:
    if value is None:
        return ""
    if isinstance(value, (int, float, bool)):
        return str(value)
    template = Template(str(value), hass)
    template.hass = hass
    variables = {"trigger": {"to_state": state}} if state else {}
    try:
        return str(template.async_render(variables, parse_result=False))
    except Exception:
        _LOGGER.exception("Could not render Live Activity template: %s", value)
        return str(value)


def _as_int(value: Any) -> int | None:
    if value in (None, ""):
        return None
    try:
        return max(0, int(float(value)))
    except (TypeError, ValueError):
        return None


class ActivityManager:
    """Stores rules and sends Companion App Live Activity notifications."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self.store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.rules: dict[str, dict[str, Any]] = {}
        self.unsubs: dict[str, Any] = {}

    async def async_load(self) -> None:
        data = await self.store.async_load() or {}
        self.rules = data.get("rules", {})
        for rule in self.rules.values():
            self._attach(rule)

    async def async_save(self) -> None:
        await self.store.async_save({"rules": self.rules})

    async def async_add_or_update(self, rule: dict[str, Any]) -> dict[str, Any]:
        rule_id = rule.get("id") or slugify(rule.get("name", "activity"))
        rule["id"] = rule_id
        rule.setdefault("tag", slugify(rule.get("name", rule_id))[:64] or rule_id)
        if not TAG_RE.fullmatch(rule["tag"]):
            raise HomeAssistantError("Tag must contain only letters, numbers, hyphens or underscores (max 64).")
        if not rule.get("entity_id"):
            raise HomeAssistantError("Choose a trigger entity.")
        if not rule.get("notify_services"):
            raise HomeAssistantError("Choose at least one Companion App notify service.")
        self._detach(rule_id)
        self.rules[rule_id] = rule
        await self.async_save()
        self._attach(rule)
        return rule

    async def async_delete(self, rule_id: str) -> None:
        self._detach(rule_id)
        rule = self.rules.pop(rule_id, None)
        await self.async_save()
        if rule and rule.get("active"):
            await self._send(rule, end=True)


    def _watched_entities(self, rule: dict[str, Any]) -> set[str]:
        watched = {rule.get("entity_id")} if rule.get("entity_id") else set()
        for element in rule.get("elements", []):
            if element.get("entity_id"):
                watched.add(element["entity_id"])
        for field in ("progress_entity", "when_entity"):
            if rule.get(field):
                watched.add(rule[field])
        return watched

    def _attach(self, rule: dict[str, Any]) -> None:
        rule_id = rule["id"]
        entities = self._watched_entities(rule)
        if not entities or rule_id in self.unsubs:
            return
        self.unsubs[rule_id] = async_track_state_change_event(
            self.hass, list(entities),
            lambda event: self.hass.async_create_task(self._handle(rule_id, event))
        )

    def _detach(self, rule_id: str) -> None:
        unsub = self.unsubs.pop(rule_id, None)
        if unsub:
            unsub()

    async def _handle(self, rule_id: str, event: Event) -> None:
        rule = self.rules.get(rule_id)
        if not rule:
            return
        new_state: State | None = event.data.get("new_state")
        old_state: State | None = event.data.get("old_state")
        if new_state is None:
            return

        trigger_entity = rule.get("entity_id")
        changed_entity = event.data.get("entity_id")
        if changed_entity == trigger_entity:
            current = new_state.state
            start_state = str(rule.get("start_state", "on"))
            end_state = str(rule.get("end_state", ""))

            if current == start_state and (old_state is None or old_state.state != start_state):
                rule["active"] = True
                await self._send(rule, state=new_state)
                await self.async_save()
                return

            if rule.get("active") and end_state and current == end_state:
                await self._send(rule, state=new_state, end=True)
                rule["active"] = False
                await self.async_save()
                return

        if rule.get("active"):
            await self._send(rule, state=new_state)
            await self.async_save()

    def _element_value(self, element: dict[str, Any], trigger_state: State | None) -> str:
        kind = element.get("type", "entity_state")
        if kind == "static":
            return str(element.get("value", ""))
        if kind == "template":
            return _render(self.hass, element.get("template", ""), trigger_state)
        entity_id = element.get("entity_id")
        entity_state = self.hass.states.get(entity_id) if entity_id else None
        if entity_state is None:
            return str(element.get("fallback", ""))
        if kind == "entity_attribute":
            attribute = element.get("attribute")
            value = entity_state.attributes.get(attribute) if attribute else None
            return str(value if value is not None else element.get("fallback", ""))
        return entity_state.state

    def _build_message(self, rule: dict[str, Any], trigger_state: State | None) -> str:
        base = _render(self.hass, rule.get("message", ""), trigger_state).strip()
        parts = [base] if base else []
        for element in rule.get("elements", []):
            value = self._element_value(element, trigger_state).strip()
            if not value:
                continue
            label = str(element.get("label", "")).strip()
            parts.append(f"{label}: {value}" if label else value)
        return " · ".join(parts)
    async def _send(self, rule: dict[str, Any], state: State | None = None, end: bool = False) -> None:
        for notify_service in rule.get("notify_services", []):
            if "." not in notify_service:
                _LOGGER.warning("Invalid notify service in rule %s: %s", rule.get("id"), notify_service)
                continue
            domain, name = notify_service.split(".", 1)
            if domain != "notify":
                _LOGGER.warning("Only notify services are supported: %s", notify_service)
                continue
            if end:
                await self.hass.services.async_call(
                    "notify", name,
                    {"message": "clear_notification", "data": {"tag": rule["tag"]}},
                    blocking=True,
                )
                continue

            title = _render(self.hass, rule.get("title", rule.get("name", "Home Activity")), state)
            message = self._build_message(rule, state)
            if not message:
                trigger_entity_state = self.hass.states.get(rule.get("entity_id", ""))
                message = trigger_entity_state.state if trigger_entity_state else "Activity in progress"
            payload: dict[str, Any] = {
                "tag": rule["tag"],
                "live_update": True,
                "alert_once": True,
            }
            icon = rule.get("icon")
            if icon:
                payload["notification_icon"] = icon
            for key in ("notification_icon_color", "color", "background_color", "text_color",
                        "progress_bar_color", "progress_bar_direction", "url", "relevance_score",
                        "silent", "sticky"):
                if rule.get(key) not in (None, ""):
                    payload[key] = rule[key]

            progress_source = rule.get("progress")
            if rule.get("progress_entity"):
                progress_state = self.hass.states.get(rule["progress_entity"])
                progress_source = progress_state.state if progress_state else None
            progress = _as_int(_render(self.hass, progress_source, state)) if progress_source not in (None, "") else None
            progress_max = _as_int(_render(self.hass, rule.get("progress_max"), state)) if rule.get("progress_max") else None
            if progress is not None and progress_max is not None and progress_max > 0:
                payload["progress"] = min(progress, progress_max)
                payload["progress_max"] = progress_max

            when_source = rule.get("when")
            if rule.get("when_entity"):
                when_state = self.hass.states.get(rule["when_entity"])
                when_source = when_state.state if when_state else None
            when = _as_int(_render(self.hass, when_source, state)) if when_source not in (None, "") else None
            if rule.get("chronometer") and when is not None:
                payload["chronometer"] = True
                payload["when"] = when
                payload["when_relative"] = bool(rule.get("when_relative", True))

            await self.hass.services.async_call(
                "notify", name,
                {"title": title or "Home Activity", "message": message, "data": payload},
                blocking=True,
            )


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    return True


async def async_setup_entry(hass: HomeAssistant, entry) -> bool:
    manager = ActivityManager(hass)
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = manager
    await manager.async_load()

    # Serve the panel and shared editor assets from the integration package.
    www_path = Path(__file__).parent / "www"
    await hass.http.async_register_static_paths([
        StaticPathConfig("/perfect_live_activities", str(www_path), True)
    ])

    # Native Home Assistant sidebar panel. The panel hosts the same editor
    # component as the optional Lovelace card, so no dashboard resource is needed.
    await panel_custom.async_register_panel(
        hass,
        webcomponent_name="perfect-live-activities-panel",
        frontend_url_path="perfect-live-activities",
        sidebar_title="Perfect Live Activities",
        sidebar_icon="mdi:cellphone-message",
        module_url="/perfect_live_activities/perfect-live-activities-panel.js",
        require_admin=True,
        config={},
    )

    hass.http.register_view(ActivityApiView(manager))
    await hass.config_entries.async_forward_entry_setups(entry, [])

    async def _unload(_entry) -> bool:
        for rule_id in list(manager.unsubs):
            manager._detach(rule_id)
        hass.data[DOMAIN].pop(entry.entry_id, None)
        frontend.async_remove_panel(hass, "perfect-live-activities", warn_if_unknown=False)
        return True

    entry.async_on_unload(lambda: hass.async_create_task(_unload(entry)))
    return True


async def async_unload_entry(hass: HomeAssistant, entry) -> bool:
    manager = hass.data.get(DOMAIN, {}).pop(entry.entry_id, None)
    if manager:
        for rule_id in list(manager.unsubs):
            manager._detach(rule_id)
    frontend.async_remove_panel(hass, "perfect-live-activities", warn_if_unknown=False)
    return True


from homeassistant.components.http import HomeAssistantView


class ActivityApiView(HomeAssistantView):
    """Small authenticated REST API used by the dashboard editor."""

    url = "/api/perfect_live_activities/rules"
    name = "api:perfect_live_activities:rules"
    requires_auth = True

    def __init__(self, manager: ActivityManager) -> None:
        self.manager = manager

    async def get(self, request):
        from aiohttp import web
        return web.json_response(list(self.manager.rules.values()))

    async def post(self, request):
        from aiohttp import web
        try:
            data = await request.json()
            rule = await self.manager.async_add_or_update(data)
            return web.json_response(rule)
        except (HomeAssistantError, ValueError, TypeError) as err:
            return web.json_response({"error": str(err)}, status=400)

    async def delete(self, request):
        from aiohttp import web
        rule_id = request.query.get("id")
        if not rule_id:
            return web.json_response({"error": "Missing id"}, status=400)
        await self.manager.async_delete(rule_id)
        return web.json_response({"ok": True})
