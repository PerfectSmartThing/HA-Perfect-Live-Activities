import "/perfect_live_activities/perfect-live-activities-card.js";

const TAG = "perfect-live-activities-panel";

class PerfectLiveActivitiesPanel extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    if (this._card) this._card.hass = hass;
    else this._render();
  }

  set narrow(value) {
    this._narrow = value;
    this._render();
  }

  set panel(value) {
    this._panel = value;
    this._render();
  }

  connectedCallback() {
    this._render();
  }

  _render() {
    if (!this._hass || !customElements.get("perfect-live-activities-card")) return;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    if (!this._card) {
      this.shadowRoot.innerHTML = `
        <style>
          :host { display:block; min-height:100%; box-sizing:border-box; }
          .page { box-sizing:border-box; width:100%; max-width:1100px; margin:0 auto; padding:24px 20px 48px; }
          @media (max-width:600px) { .page { padding:12px 8px 32px; } }
        </style>
        <div class="page"><perfect-live-activities-card></perfect-live-activities-card></div>`;
      this._card = this.shadowRoot.querySelector("perfect-live-activities-card");
      this._card.setConfig({});
    }
    this._card.hass = this._hass;
  }
}

if (!customElements.get(TAG)) customElements.define(TAG, PerfectLiveActivitiesPanel);
