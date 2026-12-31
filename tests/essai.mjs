// Vérifie la carte avec le fichier Equinox donné : node tests/essai.mjs equinox-card.js [dossier des captures]
import { chromium } from "playwright";
import * as mdi from "@mdi/js";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const [equinox, shots] = process.argv.slice(2);
if (!equinox) throw new Error("Indiquer le fichier equinox-card.js à tester.");
const icons = Object.fromEntries(Object.entries(mdi).map(([k, v]) => ["mdi:" + k.slice(3).replace(/([A-Z])/g, "-$1").replace(/([a-z])(\d)/g, "$1-$2").toLowerCase().replace(/^-/, ""), v]));
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const errors = [];
async function open(cards, { light = false, width = 402, touch = false } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 760 }, deviceScaleFactor: 3, hasTouch: touch, isMobile: touch });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/icones.js", (r) => r.fulfill({ contentType: "text/javascript", body: `window.ICONES=${JSON.stringify(icons)}` }));
  await page.goto("file://" + here("page.html"));
  if (light) await page.evaluate(() => document.body.classList.add("clair"));
  // La carte arrive avant Equinox : l'ordre des ressources ne doit pas compter.
  await page.addScriptTag({ path: here("../carte-thermostat.js"), type: "module" });
  await page.evaluate((list) => {
    const states = {};
    list.forEach((c, i) => { states[`climate.t${i}`] = VT(c.state, c.attrs); });
    states["sensor.h"] = { state: "44", attributes: { unit_of_measurement: "%", device_class: "humidity" } };
    window.cartes = list.map((c, i) => {
      const el = document.createElement("carte-thermostat");
      el.setConfig({ type: "custom:carte-thermostat", entity: `climate.t${i}`, ...c.config });
      el.hass = faireHass(states); document.body.append(el); return el;
    });
  }, cards);
  await page.addScriptTag({ path: equinox, type: "module" });
  await page.waitForTimeout(500);
  return page;
}
const shot = async (page, name, fullPage = true) => shots && page.screenshot({ path: `${shots}/${name}.png`, fullPage });
const LOCKED = { lock_manager: { is_locked: true, lock_users: true } };
const clim = { hvac_modes: ["heat", "cool", "dry", "fan_only", "off"], fan_modes: ["auto", "low", "high"], fan_mode: "auto", swing_modes: ["off", "vertical"], swing_mode: "off" };
let page = await open([
  { config: { humidity_entity: "sensor.h" } },
  { config: { humidity_entity: "sensor.h" }, attrs: { hvac_action: "heating", current_temperature: 19.2, vtherm_over_switch: { power_percent: 72 } } },
  { state: { state: "cool" }, attrs: { ...clim, hvac_action: "cooling", current_temperature: 26.3, temperature: 24, vtherm_over_switch: undefined, is_over_switch: false, is_over_climate: true, configuration: { type: "over_climate" } } },
  { state: { state: "off" }, attrs: { hvac_action: "off", vtherm_over_switch: { power_percent: 0 }, ...LOCKED } },
]);
await shot(page, "etats");
const face = page.locator("carte-thermostat").first().locator("eq-main-card");
// Repères d'Equinox dont dépend l'habillage.
for (const s of [".card", ".layout > .main", ".setpoint .step", ".compact-selectors ha-control-button", ".status .menu", ".status .lock", ".power-info-button", ".condition [kind=temperature]"]) {
  assert.ok(await face.locator(s).count(), `repère absent dans Equinox : ${s}`);
}
// Deux lignes : la carte reste basse, et tout est sur l'écran.
const heights = await page.evaluate(() => cartes.map((c) => c.offsetHeight));
assert.ok(heights[1] <= 88 && heights[3] <= 88, `carte trop haute : ${heights}`);
assert.ok(await face.locator("[kind=humidity]").isVisible(), "humidité absente");
// Un élément qu'une future version d'Equinox ajouterait doit rester visible.
const extra = await face.evaluate((e) => {
  const boxes = [".main", ".status", ".card"].map((s) => { const b = document.createElement("button"); b.textContent = "Nouveau"; e.shadowRoot.querySelector(s).append(b); const r = b.getBoundingClientRect(); b.remove(); return r.width * r.height; });
  return Math.min(...boxes);
});
assert.ok(extra > 0, "une nouveauté serait masquée");
// Température et humidité centrées sur l'axe de la consigne.
const axis = await face.evaluate((e) => {
  const box = (s) => [...e.shadowRoot.querySelectorAll(s)].map((n) => n.getBoundingClientRect());
  const c = box(".condition"); const p = box(".setpoint-control")[0];
  return Math.abs((c[0].left + c.at(-1).right) / 2 - (p.left + p.right) / 2);
});
assert.ok(axis <= 1, `axe décalé de ${axis} px`);
// Actions réelles d'Equinox.
await face.locator(".step").last().click(); await page.waitForTimeout(1500);
const calls = await page.evaluate(() => appels.map((c) => [c[1], c[2]?.temperature]));
assert.deepEqual(calls.at(-1), ["set_temperature", 22]);
const dialog = async (open, tag, name) => {
  await open(); await page.waitForTimeout(500);
  assert.ok(await face.locator(tag).count(), `${tag} ne s'ouvre pas`);
  await shot(page, name, false);
  await face.evaluate((e) => { e._activeDialog = null; e.requestUpdate(); }); await page.waitForTimeout(100);
};
await dialog(() => face.locator(".compact-selectors ha-control-button").nth(1).click(), "eq-preset-dialog", "presets");
await dialog(() => face.locator(".compact-selectors ha-control-button").first().click(), "eq-hvac-dialog", "modes");
await dialog(() => face.locator(".menu").click(), "eq-menu-dialog", "menu");
await dialog(() => face.locator("[kind=temperature]").click(), "eq-sensor-more-info-dialog", "temperature");
await dialog(() => face.locator(".power-info-button").click(), "eq-sensor-more-info-dialog", "puissance");
// Éditeur : celui d'Equinox, mais le type de la carte est gardé.
const saved = await page.evaluate(async () => {
  const ed = await customElements.get("carte-thermostat").getConfigElement();
  ed.setConfig({ type: "custom:carte-thermostat", entity: "climate.t0" });
  let got; ed.addEventListener("config-changed", (e) => { got = e.detail.config; });
  ed._emitConfigChanged(); return got;
});
assert.equal(saved.type, "custom:carte-thermostat");
page = await open([
  { config: { display_mode: "classic", enable_lock: true } },
  { config: { display_mode: "thin", theme: "liquid_glow", setpoint_selector: "slider" }, attrs: { hvac_action: "heating" } },
  { state: { state: "heat_cool" }, attrs: { ...clim, hvac_modes: ["heat_cool", "off"], temperature: null, target_temp_low: 19, target_temp_high: 24, supported_features: 2, hvac_action: "heating" }, config: { display_mode: "classic" } },
  { state: { state: "unavailable" } },
], { light: true });
await shot(page, "variantes");
page = await open([{ config: { name: "Salon" }, attrs: { specific_states: { messages: ["overpowering_detected"] } } }, { attrs: { ...clim, preset_mode: "none" } }], { width: 320 });
await shot(page, "etroit");
for (const w of await page.evaluate(() => cartes.map((c) => { const r = c.shadowRoot.querySelector("equinox-card").shadowRoot.querySelector("eq-main-card").shadowRoot.querySelector("ha-card"); return [r.scrollWidth, r.clientWidth]; }))) assert.ok(w[0] <= w[1], "débordement");
for (const w of await page.evaluate(() => cartes.map((c) => [c.scrollWidth, c.clientWidth]))) assert.ok(w[0] <= w[1], "débordement");
// Chaque préréglage garde sa couleur ; sans préréglage, l'icône reste neutre.
page = await open(["frost", "eco", "comfort", "boost", "none"].map((p) => ({ config: { humidity_entity: "sensor.h" }, attrs: { preset_mode: p } })));
await shot(page, "presets-couleurs");
const colours = await page.evaluate(() => cartes.map((c) => getComputedStyle(c.shadowRoot.querySelector("equinox-card").shadowRoot.querySelector("eq-main-card").shadowRoot.querySelectorAll(".compact-selectors .btn-icon")[1]).color));
assert.equal(new Set(colours).size, 5, `couleurs des préréglages : ${colours}`);
// Le pourcentage tient dans l'anneau, même à 100 %.
page = await open([0, 5, 25, 72, 100].map((p) => ({ config: { humidity_entity: "sensor.h" }, attrs: { hvac_action: p > 50 ? "heating" : "idle", vtherm_over_switch: { power_percent: p } } })));
await shot(page, "anneau");
const rings = await page.evaluate(() => cartes.map((c) => {
  const root = c.shadowRoot.querySelector("equinox-card").shadowRoot.querySelector("eq-main-card").shadowRoot;
  const range = document.createRange(); range.selectNodeContents(root.querySelector(".power-gauge-value"));
  const t = range.getBoundingClientRect(); const r = root.querySelector(".power-gauge-ring").getBoundingClientRect();
  return [t.width, r.width, Math.abs(t.left + t.width / 2 - r.left - r.width / 2), c.offsetHeight];
}));
for (const [text, ring, shift, height] of rings) assert.ok(text <= ring - 4 && shift <= 1 && height <= 88, `anneau : ${rings.join(" | ")}`);
// Écran tactile : rien ne reste marqué sous le dernier bouton touché.
for (const touch of [false, true]) {
  page = await open([{ config: { humidity_entity: "sensor.h" } }], { touch });
  const card = page.locator("eq-main-card");
  const marked = [];
  for (const name of [".menu", ".lock", ".step >> nth=0", ".compact-selectors ha-control-button >> nth=1"]) {
    await card.locator(name).hover();
    marked.push(await card.locator(name).evaluate((e) => {
      const st = getComputedStyle(e);
      return e.localName === "button" ? st.backgroundColor !== "rgba(0, 0, 0, 0)" : Number(st.getPropertyValue("--control-button-background-opacity")) > 0;
    }));
  }
  assert.ok(marked.every((m) => !m) || !touch, `boutons marqués : ${marked}`);
  assert.ok(touch || marked[0], "le survol à la souris a disparu");
}
// Ventilation et oscillation : colorées en marche, grises à l'arrêt.
const air = [["off", "off"], ["auto", "on"], ["low", "vertical"], ["high", "both"], ["on", "horizontal"], ["Quiet", "on"], ["off", "on"]];
page = await open(air.map(([fan_mode, swing_mode]) => ({ config: { humidity_entity: "sensor.h" }, attrs: { ...clim, fan_modes: ["off", "auto", "low", "high", "on", "Quiet"], swing_modes: ["off", "on", "vertical", "horizontal", "both"], fan_mode, swing_mode } })));
await shot(page, "ventilation");
const tinted = await page.evaluate(() => cartes.map((c) => [".fan-selector", ".swing-selector"].map((q) => {
  const icon = c.shadowRoot.querySelector("equinox-card").shadowRoot.querySelector("eq-main-card").shadowRoot.querySelector(`${q} .btn-icon`);
  const [r, g, b] = getComputedStyle(icon).color.match(/[\d.]+/g).map(Number);
  return Math.max(r, g, b) - Math.min(r, g, b) > (Math.max(r, g, b) > 1 ? 20 : 0.08);
})));
assert.deepEqual(tinted, air.map((pair) => pair.map((mode) => mode !== "off")), "couleurs de ventilation ou d'oscillation");
assert.deepEqual(errors, []);
await browser.close();
console.log("Tout fonctionne.");
