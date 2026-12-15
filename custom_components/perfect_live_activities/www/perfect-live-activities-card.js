const CARD_TAG = "perfect-live-activities-card";

class PerfectLiveActivitiesCard extends HTMLElement {
  setConfig(config) { this.config = config || {}; this._render(); }
  set hass(hass) {
    const firstUpdate = !this._hass;
    this._hass = hass;
    if (firstUpdate || !this.shadowRoot) this._render();
    else this.shadowRoot.querySelectorAll("ha-area-picker, ha-device-picker, ha-entity-picker").forEach(picker => { picker.hass = hass; });
  }
  getCardSize() { return 6; }

  async _api(path = "", options = {}) {
    // Use Home Assistant's authenticated frontend API helper. A plain fetch()
    // does not automatically attach the user's HA access token to this request.
    if (!this._hass?.callApi) {
      throw new Error("Home Assistant API is not ready. Please reload the panel.");
    }

    const method = options.method || "GET";
    let data;
    if (options.body !== undefined) {
      data = typeof options.body === "string" ? JSON.parse(options.body) : options.body;
    }

    try {
      return await this._hass.callApi(
        method,
        `perfect_live_activities/rules${path}`,
        data
      );
    } catch (err) {
      throw new Error(err?.message || `Home Assistant API request failed (${method}).`);
    }
  }

  _render() {
    if (!this._hass || !this.config) return;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <ha-card><div class="wrap">
        <div class="heading"><div><div class="eyebrow">PERFECT SMART THING</div><h2>Live Activities</h2><p>Build live status experiences from Home Assistant entities.</p></div><button class="primary" id="new">＋ Create activity</button></div>
        <div id="notice" role="status"></div><div id="rules" class="rules">Loading activities…</div>
        <section id="editor" hidden>
          <div class="section-title"><h3 id="form-title">New activity</h3><button id="close" class="quiet">Close</button></div>
          <div class="grid">
            <label>Activity name<input id="name" placeholder="Washing Machine"></label>
            <label>Unique tag<input id="tag" placeholder="washing_machine"></label>
          </div>
          <div class="scope">
            <div class="section-label">1 · TRIGGER ENTITY</div><p>Choose an Area and/or Device first. The Entity picker is then limited to that scope.</p>
            <label>Area <ha-area-picker id="area" no-add></ha-area-picker></label>
            <label>Device <ha-device-picker id="device"></ha-device-picker></label>
            <label>Trigger entity <ha-entity-picker id="entity"></ha-entity-picker></label>
          </div>
          <div class="grid">
            <label>Start when state is<input id="start" value="on"></label>
            <label>End when state is (optional)<input id="end" placeholder="off"></label>
            <label>Notify service(s)<input id="notify" placeholder="notify.mobile_app_iphone"></label>
            <label>Icon (MDI)<input id="icon" placeholder="mdi:washing-machine"></label>
            <label>Title<input id="title" placeholder="Washing Machine"></label>
            <label>Base message<input id="message" placeholder="Cycle in progress"></label>
          </div>

          <div class="builder">
            <div class="builder-head"><div><div class="section-label">2 · DATA BUILDER</div><h3>What should the activity show?</h3><p>Add multiple elements. Every entity-based element has its own Area / Device scope.</p></div><button id="add-element" class="secondary">＋ Add element</button></div>
            <div id="elements" class="elements"></div><div id="empty-elements" class="empty">No extra elements. Add an Entity State, Attribute, Static Text or Template.</div>
          </div>

          <div class="builder">
            <div class="section-label">3 · PROGRESS & TIMER</div>
            <div class="grid">
              <div class="field"><label>Progress entity (optional)</label><div class="mini-scope"><ha-area-picker id="progress-area" no-add></ha-area-picker><ha-device-picker id="progress-device"></ha-device-picker><ha-entity-picker id="progress-entity"></ha-entity-picker></div><small>Numeric entity, e.g. 65 for 65%.</small></div>
              <label>Progress maximum<input id="progress-max" value="100"></label>
              <label>Timer reference in seconds<input id="when" placeholder="e.g. 1800"></label>
              <label class="check"><input type="checkbox" id="chrono"> Show native chronometer</label>
            </div>
          </div>

          <div class="builder">
            <div class="section-label">4 · APPEARANCE</div>
            <div class="grid">
              <label>Accent / icon color<input id="color" type="color" value="#2196f3"></label>
              <label>Progress direction<select id="direction"><option value="increasing">Increasing</option><option value="decreasing">Decreasing</option></select></label>
              <label>Background color<input id="background" type="color" value="#000000"></label>
              <label>Text color<input id="text-color" type="color" value="#ffffff"></label>
            </div>
            <div class="preview"><div class="preview-label">LIVE ACTIVITY PREVIEW · APPROXIMATION</div><div class="preview-card" id="preview-card"><div class="preview-top"><span id="preview-icon">◉</span><strong id="preview-title">Activity title</strong><span class="preview-live">LIVE</span></div><div id="preview-message">Your activity message appears here</div><div class="bar"><i id="preview-bar"></i></div><small>Native Companion App layout · actual appearance varies by platform</small></div></div>
          </div>
          <div class="actions"><button id="save" class="primary">Save activity</button><button id="cancel" class="quiet">Cancel</button></div>
          <p class="hint">Templates are optional advanced features. The phone renders the native Companion App layout; custom photos and fully custom SwiftUI layouts are not exposed by its current API.</p>
        </section>
      </div></ha-card>
      <style>
      :host{display:block}ha-card{overflow:hidden}.wrap{padding:20px}.heading,.section-title,.builder-head{display:flex;align-items:center;justify-content:space-between;gap:16px}.eyebrow,.section-label{font-size:11px;letter-spacing:.12em;font-weight:700;color:var(--secondary-text-color)}h2{margin:4px 0;font-size:22px}h3{margin:5px 0;font-size:17px}p{color:var(--secondary-text-color);margin:4px 0 14px;font-size:13px}.primary,.secondary{background:var(--primary-color);color:white;border:0;border-radius:9px;padding:11px 15px;font-weight:600;cursor:pointer;min-height:42px}.secondary{background:var(--secondary-background-color);color:var(--primary-text-color);border:1px solid var(--divider-color)}.quiet{background:transparent;color:var(--primary-text-color);border:1px solid var(--divider-color);border-radius:8px;padding:9px 12px;cursor:pointer;min-height:40px}.rules{display:grid;gap:9px;margin-top:14px}.rule{border:1px solid var(--divider-color);border-radius:10px;padding:12px;display:flex;align-items:center;justify-content:space-between;gap:10px}.rule strong{display:block}.meta,small{font-size:12px;color:var(--secondary-text-color);margin-top:3px}.rule button{margin-left:6px}.empty{border:1px dashed var(--divider-color);border-radius:10px;padding:18px;text-align:center;color:var(--secondary-text-color)}section{border-top:1px solid var(--divider-color);margin-top:20px;padding-top:18px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0}.grid label,.scope label,.field{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;min-width:0}.grid input,.element input,.element select{box-sizing:border-box;width:100%;min-height:42px;border:1px solid var(--divider-color);border-radius:8px;padding:8px 10px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit;font-weight:400}.scope{padding:14px;border-radius:10px;background:var(--secondary-background-color);display:grid;gap:12px}.scope p{margin:0}.scope ha-area-picker,.scope ha-device-picker,.scope ha-entity-picker,.mini-scope ha-area-picker,.mini-scope ha-device-picker,.mini-scope ha-entity-picker{width:100%;--ha-generic-picker-width:100%}.scope label{gap:4px}.check{flex-direction:row!important;align-items:center}.check input{width:18px;height:18px}.actions{display:flex;gap:8px;margin-top:16px}.hint{margin:12px 0 0}.builder{border:1px solid var(--divider-color);border-radius:12px;padding:14px;margin-top:14px}.builder-head{align-items:flex-start}.elements{display:grid;gap:12px;margin-top:12px}.element{border:1px solid var(--divider-color);border-radius:10px;padding:12px}.element-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.element-head strong{font-size:14px}.element-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.element label{display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--secondary-text-color)}.mini-scope{display:grid;gap:7px}.preview{margin-top:14px}.preview-label{font-size:10px;letter-spacing:.1em;color:var(--secondary-text-color);margin-bottom:7px}.preview-card{background:#101820;color:#fff;border-radius:13px;padding:14px;max-width:440px}.preview-top{display:flex;align-items:center;gap:8px}.preview-top strong{font-size:14px;flex:1}.preview-live{font-size:9px;letter-spacing:.08em;color:#7dd3fc}.preview-card #preview-message{font-size:13px;margin:10px 0}.bar{height:5px;border-radius:8px;background:#53606a;overflow:hidden}.bar i{display:block;height:100%;width:40%;background:#2196f3}.preview-card small{display:block;color:#aeb8c2;margin-top:9px}.error{color:var(--error-color);font-size:13px;margin:8px 0}@media(max-width:560px){.heading,.builder-head{align-items:flex-start;flex-direction:column}.grid,.element-grid{grid-template-columns:1fr}.rule{align-items:flex-start}}
      </style>`;

    this.shadowRoot.querySelectorAll("ha-area-picker, ha-device-picker, ha-entity-picker").forEach(picker => { picker.hass = this._hass; });
    const $ = id => this.shadowRoot.getElementById(id);
    $("new").addEventListener("click", () => this._open());
    $("close").addEventListener("click", () => this._close());
    $("cancel").addEventListener("click", () => this._close());
    $("save").addEventListener("click", () => this._save());
    $("add-element").addEventListener("click", () => this._addElement());
    ["title","message","color","progress-max","background","text-color","icon"].forEach(id => $(id).addEventListener("input", () => this._preview()));
    this._wireScope("area","device","entity");
    this._wireScope("progress-area","progress-device","progress-entity");
    this._loadRules(); this._preview();
  }

  _scopeAllowed(areaId, deviceId) {
    const entities=this._hass.entities||{}, devices=this._hass.devices||{};
    return Object.values(entities).filter(entry=>{
      const device=entry.device_id?devices[entry.device_id]:undefined;
      const entityArea=entry.area_id||device?.area_id;
      if(deviceId&&entry.device_id!==deviceId)return false;
      if(areaId&&entityArea!==areaId)return false;
      return true;
    }).map(entry=>entry.entity_id);
  }

  _wireScope(areaId,deviceId,entityId) {
    const root=this.shadowRoot,area=root.getElementById(areaId),device=root.getElementById(deviceId),entity=root.getElementById(entityId);
    if(!area||!device||!entity)return;
    if(entity.dataset.scopeWired){entity._scopeApply?.();return;}
    const apply=()=>{
      const a=area.value,d=device.value,allowed=this._scopeAllowed(a,d);
      entity.includeEntities=(a||d)?allowed:[];
      entity.disabled=!(a||d);
      entity.helper=(a||d)?`${allowed.length} entities in selected scope`:"Choose an Area and/or Device first.";
      entity.requestUpdate?.();
      if(entity.value&&(a||d)&&!allowed.includes(entity.value))entity.value="";
    };
    area.addEventListener("value-changed",apply);device.addEventListener("value-changed",apply);
    entity.disabled=true;entity.helper="Choose an Area and/or Device first.";entity.dataset.scopeWired="1";entity._scopeApply=apply;apply();
  }

  _addElement(element={}) {
    const container=this.shadowRoot.getElementById("elements"),index=container.children.length,row=document.createElement("div");
    row.className="element";
    row.innerHTML=`<div class="element-head"><strong>Data element ${index+1}</strong><button type="button" class="quiet remove">Remove</button></div>
      <div class="element-grid">
        <label>Type<select class="kind"><option value="entity_state">Entity state</option><option value="entity_attribute">Entity attribute</option><option value="static">Static text</option><option value="template">Template (advanced)</option></select></label>
        <label>Label (optional)<input class="label" placeholder="Mode"></label>
        <label class="value-field">Static value<input class="value" placeholder="Cotton 40°C"></label>
        <label class="template-field">Template<input class="template" placeholder="{{ states('sensor.washer_mode') }}"></label>
        <label class="attribute-field">Attribute name<input class="attribute" placeholder="remaining_time"></label>
        <label class="fallback-field">Fallback<input class="fallback" placeholder="Not available"></label>
      </div>
      <div class="element-scope"><div class="section-label">ENTITY SCOPE</div><div class="mini-scope"><ha-area-picker class="area" no-add></ha-area-picker><ha-device-picker class="device"></ha-device-picker><ha-entity-picker class="entity"></ha-entity-picker></div></div>`;
    container.append(row);
    row.querySelectorAll("ha-area-picker, ha-device-picker, ha-entity-picker").forEach(picker => { picker.hass = this._hass; });
    row.querySelector(".kind").value=element.type||"entity_state";
    row.querySelector(".label").value=element.label||"";
    row.querySelector(".value").value=element.value||"";
    row.querySelector(".template").value=element.template||"";
    row.querySelector(".attribute").value=element.attribute||"";
    row.querySelector(".fallback").value=element.fallback||"";
    row.querySelector(".area").value=element.area_id||"";
    row.querySelector(".device").value=element.device_id||"";
    row.querySelector(".entity").value=element.entity_id||"";
    row.querySelector(".remove").addEventListener("click",()=>{row.remove();this._renumberElements();});
    const updateType=()=>{
      const kind=row.querySelector(".kind").value;
      row.querySelector(".value-field").hidden=kind!=="static";
      row.querySelector(".template-field").hidden=kind!=="template";
      row.querySelector(".attribute-field").hidden=kind!=="entity_attribute";
      row.querySelector(".fallback-field").hidden=kind==="static"||kind==="template";
      row.querySelector(".element-scope").hidden=kind==="static"||kind==="template";
    };
    row.querySelector(".kind").addEventListener("change",updateType);
    const area=row.querySelector(".area"),device=row.querySelector(".device"),entity=row.querySelector(".entity");
    const apply=()=>{
      const allowed=this._scopeAllowed(area.value,device.value);
      entity.includeEntities=(area.value||device.value)?allowed:[];
      entity.disabled=!(area.value||device.value);
      entity.helper=(area.value||device.value)?`${allowed.length} entities in selected scope`:"Choose an Area and/or Device first.";
      entity.requestUpdate?.();
      if(entity.value&&(area.value||device.value)&&!allowed.includes(entity.value))entity.value="";
      updateType();
    };
    area.addEventListener("value-changed",apply);device.addEventListener("value-changed",apply);
    entity.helper="Choose an Area and/or Device first.";entity.addEventListener("value-changed",()=>this._preview());apply();updateType();
    row.addEventListener("input",()=>this._preview());row.addEventListener("change",()=>this._preview());
    this.shadowRoot.getElementById("empty-elements").hidden=true;
  }

  _renumberElements(){
    [...this.shadowRoot.querySelectorAll(".element")].forEach((row,i)=>row.querySelector("strong").textContent=`Data element ${i+1}`);
    this.shadowRoot.getElementById("empty-elements").hidden=!!this.shadowRoot.querySelector(".element");
  }

  async _loadRules(){
    const box=this.shadowRoot.getElementById("rules");
    try{
      const rules=await this._api();box.innerHTML=rules.length?"":'<div class="empty">No activities yet. Create your first one.</div>';
      rules.forEach(rule=>{
        const row=document.createElement("div");row.className="rule";
        const info=document.createElement("div"),name=document.createElement("strong"),meta=document.createElement("div");
        name.textContent=rule.name||rule.id;meta.className="meta";meta.textContent=`${rule.entity_id} · ${rule.elements?.length||0} data elements`;
        info.append(name,meta);
        const actions=document.createElement("div"),edit=document.createElement("button"),del=document.createElement("button");
        edit.className=del.className="quiet";edit.textContent="Edit";del.textContent="Delete";
        edit.addEventListener("click",()=>this._open(rule));
        del.addEventListener("click",async()=>{if(confirm(`Delete ${rule.name||rule.id}?`)){await this._api(`?id=${encodeURIComponent(rule.id)}`,{method:"DELETE"});this._loadRules();}});
        actions.append(edit,del);row.append(info,actions);box.append(row);
      });
    }catch(err){box.textContent=`Could not load rules: ${err.message}`;}
  }

  _open(rule={}){
    const $=id=>this.shadowRoot.getElementById(id);
    $("editor").hidden=false;$("form-title").textContent=rule.id?"Edit activity":"New activity";
    const values={name:rule.name||"",tag:rule.tag||"",start:rule.start_state||"on",end:rule.end_state||"",
      notify:(rule.notify_services||[]).join(", "),icon:rule.icon||"",title:rule.title||"",message:rule.message||"",
      "progress-max":rule.progress_max||"100",when:rule.when||"",color:rule.color||"#2196f3",
      direction:rule.progress_bar_direction||"increasing",background:rule.background_color||"#000000",
      "text-color":rule.text_color||"#ffffff"};
    Object.entries(values).forEach(([k,v])=>$(k).value=v);
    $("chrono").checked=!!rule.chronometer;$("save").dataset.id=rule.id||"";
    $("area").value=rule.area_id||"";$("device").value=rule.device_id||"";$("entity").value=rule.entity_id||"";
    $("progress-area").value=rule.progress_area_id||"";$("progress-device").value=rule.progress_device_id||"";
    $("progress-entity").value=rule.progress_entity||"";
    $("elements").innerHTML="";$("empty-elements").hidden=!!(rule.elements||[]).length;
    (rule.elements||[]).forEach(el=>this._addElement(el));
    this._wireScope("area","device","entity");this._wireScope("progress-area","progress-device","progress-entity");this._preview();
  }

  _preview(){
    if(!this.shadowRoot)return;const $=id=>this.shadowRoot.getElementById(id);
    $("preview-title").textContent=$("title").value||$("name").value||"Activity title";
    const extras=[...this.shadowRoot.querySelectorAll(".element")].map(row=>{
      const kind=row.querySelector(".kind").value,label=row.querySelector(".label").value;
      let val=kind==="static"?row.querySelector(".value").value:kind==="template"?"Template output":row.querySelector(".entity").value||"Selected entity";
      return label?`${label}: ${val}`:val;
    }).filter(Boolean);
    $("preview-message").textContent=[$("message").value,...extras].filter(Boolean).join(" · ")||"Your activity message appears here";
    $("preview-bar").style.background=$("color").value||"#2196f3";
    $("preview-card").style.background=$("background").value||"#101820";
    $("preview-card").style.color=$("text-color").value||"#ffffff";
    $("preview-icon").textContent=$("icon").value||"◉";
  }

  _close(){this.shadowRoot.getElementById("editor").hidden=true;}

  async _save(){
    const $=id=>this.shadowRoot.getElementById(id),val=id=>$(id).value.trim(),notice=$("notice");
    notice.className="";notice.textContent="";
    try{
      if(!val("entity"))throw new Error("Select an Area and/or Device, then choose the trigger entity.");
      const notify=val("notify").split(",").map(x=>x.trim()).filter(Boolean);
      if(!notify.length)throw new Error("Enter at least one notify.mobile_app_* service.");
      const elements=[...this.shadowRoot.querySelectorAll(".element")].map(row=>({
        type:row.querySelector(".kind").value,label:row.querySelector(".label").value.trim(),
        value:row.querySelector(".value").value,template:row.querySelector(".template").value,
        attribute:row.querySelector(".attribute").value.trim(),fallback:row.querySelector(".fallback").value,
        area_id:row.querySelector(".area").value,device_id:row.querySelector(".device").value,
        entity_id:row.querySelector(".entity").value
      }));
      for(const el of elements)if(["entity_state","entity_attribute"].includes(el.type)&&!el.entity_id)
        throw new Error("Each entity-based data element needs an Area and/or Device scope and an Entity.");
      const rule={id:$("save").dataset.id||undefined,name:val("name"),tag:val("tag")||undefined,
        area_id:val("area")||undefined,device_id:val("device")||undefined,entity_id:val("entity"),
        start_state:val("start")||"on",end_state:val("end"),notify_services:notify,icon:val("icon"),
        title:val("title"),message:val("message"),elements,progress_entity:val("progress-entity")||undefined,
        progress_area_id:val("progress-area")||undefined,progress_device_id:val("progress-device")||undefined,
        progress_max:val("progress-max")||"100",when:val("when"),chronometer:$("chrono").checked,when_relative:true,
        color:val("color"),notification_icon_color:val("color"),progress_bar_color:val("color"),
        progress_bar_direction:val("direction"),background_color:val("background"),text_color:val("text-color")};
      await this._api("",{method:"POST",body:JSON.stringify(rule)});
      notice.textContent="Saved successfully.";this._close();this._loadRules();
    }catch(err){notice.className="error";notice.textContent=err.message;}
  }

  static getConfigElement(){return document.createElement("perfect-live-activities-card-editor");}
  static getStubConfig(){return {};}
}
class PerfectLiveActivitiesCardEditor extends HTMLElement{
  setConfig(config){this._config=config;}set hass(hass){this._hass=hass;}
  connectedCallback(){this.innerHTML='<div style="padding:12px">Perfect Live Activities · Configure activity rules inside the card.</div>';}
}
if(!customElements.get(CARD_TAG))customElements.define(CARD_TAG,PerfectLiveActivitiesCard);
if(!customElements.get("perfect-live-activities-card-editor"))customElements.define("perfect-live-activities-card-editor",PerfectLiveActivitiesCardEditor);
window.customCards=window.customCards||[];
window.customCards.push({type:CARD_TAG,name:"Perfect Live Activities",description:"Build and manage Home Assistant Live Activities.",preview:false});
