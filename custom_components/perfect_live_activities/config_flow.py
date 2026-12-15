from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResult
import voluptuous as vol

from .const import DOMAIN


class PerfectLiveActivitiesConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Set up the integration."""

    VERSION = 1

    async def async_step_user(self, user_input=None) -> FlowResult:
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            return self.async_create_entry(title="Perfect Live Activities", data={})
        return self.async_show_form(step_id="user", data_schema=vol.Schema({}))


    @staticmethod
    def async_get_options_flow(config_entry):
        return PerfectLiveActivitiesOptionsFlow()


class PerfectLiveActivitiesOptionsFlow(config_entries.OptionsFlow):
    """Options flow placeholder for future global settings."""

    async def async_step_init(self, user_input=None) -> FlowResult:
        return self.async_create_entry(title="", data=user_input or {})
