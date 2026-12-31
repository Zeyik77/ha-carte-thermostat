/* Carte Thermostat : la carte Equinox installée (KipK/equinox), remise en page sur deux lignes. Aucune fonction n'est copiée ici. */
const VERSION = "1.0.5";
const TAG = "carte-thermostat";
const ENGINE = "equinox-card";

// Réglages d'Equinox imposés par la mise en page. Tous les autres restent libres.
const FORCED = {
  theme: "flat", display_mode: "compact", primary_display: "setpoint", setpoint_selector: "buttons",
  state_icons_layout: "horizontal", show_mode_labels: false, border_glow_on_action: false,
};

// Ajoutée après les styles d'Equinox. Un élément nouveau, inconnu d'ici, se place dessous avec l'aspect d'Equinox.
const SKIN = `
:host{height:auto;--ink:var(--primary-text-color,#222);--mut:color-mix(in srgb,var(--ink) 58%,transparent);--soft:color-mix(in srgb,var(--ink) 6%,transparent);--press:color-mix(in srgb,var(--ink) 14%,transparent);--edge:inset 0 0 0 1px color-mix(in srgb,var(--ink) 5%,transparent);
--equinox-mode-control-bg:transparent;--equinox-mode-control-border-color:transparent;--equinox-mode-control-hover-bg:var(--press)}
ha-card{--glow:transparent;height:auto;box-shadow:none;background:radial-gradient(90% 170% at 100% 100%,var(--glow),transparent 70%),var(--equinox-card-surface-bg)}
ha-card[active-action="heat"]{--glow:color-mix(in srgb,var(--equinox-heat-color) 11%,transparent)}
ha-card[active-action="cool"]{--glow:color-mix(in srgb,var(--equinox-cool-color) 11%,transparent)}
.card{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:8px;padding:10px 14px 12px;min-height:0}
.card>.layout,.card>.layout>.main{display:contents}
.card>*,.card .main>*{grid-column:1/-1;order:5}
.card>.name{order:0;grid-template-columns:minmax(0,1fr) auto;padding-left:2px;min-height:16px;font-size:12px;line-height:16px;color:var(--mut)}

.card .main>.conditions{order:1;grid-column:1;justify-content:center;align-items:baseline;gap:9px;height:22px;padding:0}
.condition{min-width:0;gap:2px}.conditions .divider{display:none}
.condition:has([kind="temperature"]) ha-icon{display:none}
.condition-value[kind="temperature"]{font-size:18px;line-height:22px;font-weight:500;font-variant-numeric:tabular-nums;color:var(--ink)}
.condition-value[kind="humidity"]{font-size:12px;line-height:22px;color:var(--mut)}.condition ha-icon{--condition-icon-size:13px;color:var(--mut)}

.card>.status{order:2;grid-column:2;justify-content:flex-end;gap:0;min-height:22px;height:22px}
.card:not(:has(.conditions))>.status{grid-column:1/-1}
.status .events{gap:0;min-width:0}
.status .event,.status .lock,.status .menu,.status .action-icon{width:28px;height:28px;color:var(--mut)}
.status ha-icon,.status .action-icon ha-icon{--mdc-icon-size:16px;width:16px;height:16px}.status .action-icon-glow{display:none}
.status .action-icon[tone="heat"]{color:var(--equinox-heat-color)}.status .action-icon[tone="cool"]{color:var(--equinox-cool-color)}
.status .event[tone="warning"]{color:var(--equinox-warning-color)}.status .event[tone="danger"],.status .lock[locked]{color:var(--equinox-danger-color)}.status .event[tone="boost"]{color:var(--equinox-boost-color)}
.status .power-info-button[has-gauge]{height:28px;margin-right:4px}
.status .power-info-button[has-gauge]{width:21px;min-width:21px;padding:0}
.status .power-info-button[has-gauge] .power-gauge{position:relative;gap:0}
.status .power-info-button[has-gauge] .power-gauge-ring{width:21px;height:21px;flex:none}.status .power-gauge-ring svg{width:21px;height:21px}
.status .power-gauge-track,.status .power-gauge-progress{stroke-width:1.5}
.status .power-info-button[has-gauge] .power-gauge-icon{display:none}
.status .power-gauge-value{position:absolute;inset:2px 0 0;display:grid;place-items:center;font-size:7px;line-height:1;letter-spacing:-.3px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ink)}
.status .menu{margin-right:-11px}

.card .main>.setpoint{order:3;grid-column:1;justify-content:center;margin:0}
.setpoint-control{gap:0;height:32px;border-radius:16px;background:var(--soft);box-shadow:var(--edge)}
.setpoint .step,.range-bound .step{width:34px;height:32px;filter:none;--control-button-border-radius:16px;--control-button-background-color:transparent;--control-button-icon-color:var(--mut)}
.setpoint .step ha-icon{--mdc-icon-size:15px;width:15px;height:15px}
.setpoint .target,.range-bound .target{min-width:44px;font-size:14px;font-weight:500;font-variant-numeric:tabular-nums}
.setpoint .target:not([mode="off"]):not([mode="unavailable"]){color:var(--ink)}
.range-bound .target[mode="heat"]{color:var(--equinox-heat-color)!important}.range-bound .target[mode="cool"]{color:var(--equinox-cool-color)!important}
.setpoint .setpoint-unit[aria-hidden]{display:none}.setpoint .setpoint-input{text-align:right}
.range-setpoint-control,.range-setpoint-control[mode="heat-cool"]{flex-direction:column;align-items:flex-start;gap:6px}
.range-bound{flex-direction:row;gap:8px}

.card .main>.compact-selectors{order:4;grid-column:2;justify-self:end;width:auto!important;margin:0!important;gap:2px;height:32px;min-height:0;box-sizing:border-box;padding:3px;border-radius:16px;background:var(--soft);box-shadow:var(--edge)}
.card:not(:has(.setpoint)) .main>.compact-selectors{grid-column:1/-1}
.card .main>.compact-selectors ha-control-button{flex:0 1 38px;width:38px;height:26px;border:0;border-radius:13px;background:none;--control-button-border-radius:13px;--control-button-background-opacity:0}
.card .compact-selectors ha-control-button[active]{background:color-mix(in srgb,var(--control-button-icon-color) 20%,transparent);--control-button-background-color:transparent}
.card .compact-selectors ha-control-button .btn-icon,.card .compact-selectors ha-control-button.fan-selector .btn-icon,.card .compact-selectors ha-control-button.swing-selector .btn-icon{width:20px;height:20px;background:none;box-shadow:none;--equinox-selector-icon-size:16px}
.card .compact-selectors ha-control-button:not([active]) .btn-icon:not([tone]),.card .compact-selectors ha-control-button .btn-icon[tone=""],.card .compact-selectors ha-control-button.fan-selector .btn-icon,.card .compact-selectors ha-control-button.swing-selector .btn-icon{color:color-mix(in srgb,var(--ink) 78%,transparent)}
.card .compact-selectors ha-control-button:is(.fan-selector,.swing-selector) .btn-icon:not([tone="off"]):not([tone$="-off"]){color:var(--eq-tone-color,var(--primary-color))}
.card .compact-selectors ha-control-button .btn-icon ha-icon{--equinox-selector-icon-size:16px;--mdc-icon-size:16px;width:16px;height:16px;transform:none}
.setpoint .target{transform:translateY(.5px)}
.name .menu{width:28px;height:20px;margin-right:-11px;color:var(--mut)}.name .menu ha-icon{--mdc-icon-size:16px;width:16px;height:16px}
/* L'iPhone place le texte un peu plus bas que les autres navigateurs. */
@supports (-webkit-touch-callout:none){.status .power-gauge-value{inset:.7px 0 0}}
/* Écran tactile : sans survol, sinon le dernier bouton touché reste marqué. L'appui, lui, se voit toujours. */
@media (hover:none){
.card :is(.menu,.lock,.event,.power-info-button):not(:active){background:none!important}
.card .setpoint .step:hover:not(:active){--control-button-icon-color:var(--mut);--control-button-background-opacity:0}
.card .main>.compact-selectors ha-control-button:not(:active){--control-button-background-opacity:0}
.condition[clickable]:hover:not(:active){opacity:1}
}
@container (max-width:340px){.card{padding-inline:12px}.setpoint .step{width:30px}.card .main>.compact-selectors ha-control-button{flex-basis:34px}}
`;

function engineConfig(config) {
  const merged = { ...config, ...FORCED, type: `custom:${ENGINE}` };
  // Sans nom écrit dans la configuration, la carte reste sur deux lignes.
  if (!config.name) merged.disable_name = true;
  return merged;
}

class CarteThermostat extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = "<style>:host{display:block}.note{margin:0;padding:14px 16px}</style><div></div>";
  }

  static getStubConfig(hass) {
    return { entity: Object.keys(hass?.states ?? {}).find((id) => id.startsWith("climate.")) ?? "climate.salon" };
  }

  // L'éditeur est celui d'Equinox : ses nouvelles options y arrivent toutes seules.
  static async getConfigElement() {
    await customElements.whenDefined(`${ENGINE}-editor`);
    const editor = document.createElement(`${ENGINE}-editor`);
    editor.addEventListener("config-changed", (e) => { e.detail.config = { ...e.detail.config, type: `custom:${TAG}` }; });
    return editor;
  }

  setConfig(config) {
    if (!String(config?.entity ?? "").startsWith("climate.")) throw new Error("Choisis un thermostat (entité climate).");
    this._config = config;
    this._engine?.setConfig(engineConfig(config));
    this._sync();
  }

  getCardSize() { return 2; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }

  set hass(hass) {
    this._hass = hass;
    this._sync();
  }

  connectedCallback() { this._start(); }
  disconnectedCallback() { clearTimeout(this._late); }

  // Crée la carte Equinox dès qu'elle est chargée, quel que soit l'ordre des ressources.
  async _start() {
    if (this._engine) return;
    const place = this.shadowRoot.lastChild;
    if (!customElements.get(ENGINE)) {
      clearTimeout(this._late);
      this._late = setTimeout(() => {
        if (!this._engine) place.innerHTML = '<ha-card><p class="note">La carte Equinox est introuvable. Installe-la depuis HACS, puis recharge la page.</p></ha-card>';
      }, 8000);
      await customElements.whenDefined(ENGINE);
    }
    clearTimeout(this._late);
    if (this._engine) return;
    this._engine = document.createElement(ENGINE);
    if (this._config) this._engine.setConfig(engineConfig(this._config));
    place.replaceChildren(this._engine);
    this._sync();
  }

  async _sync() {
    if (!this._engine || !this._config || !this._hass) return;
    this._engine.hass = this._hass;
    try {
      await this._engine.updateComplete;
      const face = this._engine.shadowRoot?.querySelector("eq-main-card");
      if (!face || face === this._dressed) return;
      this._dressed = face;
      await face.updateComplete;
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(SKIN);
      face.shadowRoot.adoptedStyleSheets = [...face.shadowRoot.adoptedStyleSheets, sheet];
    } catch (err) { console.warn(`${TAG} : mise en page non appliquée, la carte garde l'aspect d'Equinox`, err); }
  }
}

if (!customElements.get(TAG)) {
  customElements.define(TAG, CarteThermostat);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: TAG, name: "Thermostat", description: "Equinox sur deux lignes, avec toutes ses fonctions", preview: true });
  console.info(`${TAG} ${VERSION}`);
}
