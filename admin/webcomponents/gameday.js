// node_modules/@iobroker/web-components/build/dialog.js
var DIALOG_CLOSE_EVENT = "iob-dialog-close";
var CHANGE_EVENT = "iob-change";
function isFormDialog(request) {
  return !!request.form;
}

// node_modules/@iobroker/web-components/build/manifest.js
var DECORATION_TYPES = ["header", "staticText", "divider"];
function getText(text, lang) {
  if (text === void 0 || text === null) {
    return "";
  }
  if (typeof text === "object") {
    return text[lang] || text.en || Object.values(text).find((value) => !!value) || "";
  }
  return String(text);
}

// node_modules/@iobroker/web-components/build/settings.js
function getPanelSettingTypes(panel) {
  const types = {};
  for (const [name, setting] of Object.entries(panel.items || {})) {
    if (setting && !DECORATION_TYPES.includes(setting.type)) {
      types[name] = setting.type;
    }
  }
  return types;
}
function toText(value) {
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return value.toString();
  }
  return JSON.stringify(value);
}
function toSettingValue(type, value) {
  if (value === void 0 || value === null) {
    return void 0;
  }
  switch (type) {
    case "number":
    case "slider": {
      if (typeof value === "number") {
        return Number.isFinite(value) ? value : void 0;
      }
      const text = toText(value).trim().replace(",", ".");
      if (!text) {
        return void 0;
      }
      const num = Number(text);
      return Number.isFinite(num) ? num : void 0;
    }
    case "checkbox":
      return value === true || value === "true" || value === 1 || value === "1";
    default:
      return toText(value);
  }
}
function toSettings(types, values) {
  const settings = {};
  for (const [name, type] of Object.entries(types)) {
    const value = toSettingValue(type, values[name]);
    if (value !== void 0) {
      settings[name] = value;
    }
  }
  return settings;
}

// node_modules/@iobroker/web-components/build/theme.js
var FONT_FAMILY = '"Roboto", "Helvetica", "Arial", sans-serif';
var LIGHT_THEME = Object.freeze({
  type: "light",
  primary: "#3399CC",
  primaryContrast: "#FFFFFF",
  secondary: "#164477",
  secondaryContrast: "#FFFFFF",
  background: "#FFFFFF",
  paper: "#FFFFFF",
  text: "rgba(0, 0, 0, 0.87)",
  textSecondary: "rgba(0, 0, 0, 0.6)",
  divider: "rgba(0, 0, 0, 0.12)",
  error: "#D32F2F",
  warning: "#ED6C02",
  info: "#0288D1",
  success: "#2E7D32",
  fontFamily: FONT_FAMILY,
  fontSize: 14,
  borderRadius: 4
});
var DARK_THEME = Object.freeze({
  type: "dark",
  primary: "#4DABF5",
  primaryContrast: "rgba(0, 0, 0, 0.87)",
  secondary: "#436A93",
  secondaryContrast: "#FFFFFF",
  background: "#121212",
  paper: "#121212",
  text: "#FFFFFF",
  textSecondary: "rgba(255, 255, 255, 0.7)",
  divider: "rgba(255, 255, 255, 0.12)",
  error: "#F44336",
  warning: "#FFA726",
  info: "#29B6F6",
  success: "#66BB6A",
  fontFamily: FONT_FAMILY,
  fontSize: 14,
  borderRadius: 4
});
var TEXT_FIELDS = [
  "primary",
  "primaryContrast",
  "secondary",
  "secondaryContrast",
  "background",
  "paper",
  "text",
  "textSecondary",
  "divider",
  "error",
  "warning",
  "info",
  "success",
  "fontFamily"
];
var PIXEL_FIELDS = ["fontSize", "borderRadius"];
function getDefaultTheme(type) {
  return { ...type === "dark" ? DARK_THEME : LIGHT_THEME };
}
function toWebComponentTheme(theme) {
  if (!theme || typeof theme !== "object") {
    return getDefaultTheme(typeof theme === "string" ? theme : "light");
  }
  const given = theme;
  const result = getDefaultTheme(typeof given.type === "string" ? given.type : "light");
  for (const field of TEXT_FIELDS) {
    const value = given[field];
    if (typeof value === "string" && value.trim()) {
      result[field] = value.trim();
    }
  }
  for (const field of PIXEL_FIELDS) {
    const raw = given[field];
    const value = typeof raw === "string" ? parseFloat(raw) : raw;
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
      result[field] = value;
    }
  }
  return result;
}
function isSameTheme(a, b) {
  return a.type === b.type && TEXT_FIELDS.every((field) => a[field] === b[field]) && PIXEL_FIELDS.every((field) => a[field] === b[field]);
}
function toVariable(field) {
  return `--iob-${field.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}
function getThemeCssVariables(theme) {
  const result = {};
  for (const field of TEXT_FIELDS) {
    result[toVariable(field)] = theme[field];
  }
  for (const field of PIXEL_FIELDS) {
    result[toVariable(field)] = `${theme[field]}px`;
  }
  result["color-scheme"] = theme.type;
  return result;
}

// node_modules/@iobroker/web-components/build/nativeDialog.js
var WORDS = {
  ok: { en: "OK", "zh-cn": "\u786E\u5B9A" },
  cancel: {
    en: "Cancel",
    de: "Abbrechen",
    ru: "\u041E\u0442\u043C\u0435\u043D\u0430",
    pt: "Cancelar",
    nl: "Annuleren",
    fr: "Annuler",
    it: "Annulla",
    es: "Cancelar",
    pl: "Anuluj",
    uk: "\u0421\u043A\u0430\u0441\u0443\u0432\u0430\u0442\u0438",
    "zh-cn": "\u53D6\u6D88"
  },
  close: {
    en: "Close",
    de: "Schlie\xDFen",
    ru: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
    pt: "Fechar",
    nl: "Sluiten",
    fr: "Fermer",
    it: "Chiudi",
    es: "Cerrar",
    pl: "Zamknij",
    uk: "\u0417\u0430\u043A\u0440\u0438\u0442\u0438",
    "zh-cn": "\u5173\u95ED"
  }
};
var STYLE = `
dialog {
    box-sizing: border-box;
    width: 480px;
    max-width: calc(100vw - 32px);
    max-height: calc(100vh - 32px);
    padding: 0;
    border: 0;
    border-radius: calc(var(--iob-border-radius) * 2);
    background: var(--iob-paper);
    color: var(--iob-text);
    font-family: var(--iob-font-family);
    font-size: var(--iob-font-size);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}
/* as the dialogs of MUI: a dark paper gets lighter the higher it lies */
dialog.dark { background-image: linear-gradient(rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.16)); }
dialog::backdrop { background: rgba(0, 0, 0, 0.5); }
dialog:focus { outline: none; }
form { display: flex; flex-direction: column; height: 100%; max-height: inherit; margin: 0; }
header { display: flex; align-items: center; gap: 8px; padding: 12px 8px 12px 16px; font-size: 1.15em; font-weight: 500; }
header span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.body { flex: 1; min-height: 0; padding: 0 16px 16px; overflow: auto; display: flex; flex-direction: column; gap: 12px; }
footer { display: flex; justify-content: flex-end; gap: 8px; padding: 0 16px 16px; }
button { font: inherit; padding: 6px 16px; border-radius: var(--iob-border-radius); border: 1px solid var(--iob-primary); background: transparent; color: var(--iob-primary); cursor: pointer; }
button.primary { background: var(--iob-primary); color: var(--iob-primary-contrast); }
button.close { border: 0; padding: 2px 8px; font-size: 1.4em; line-height: 1; color: var(--iob-text-secondary); }
label { display: flex; flex-direction: column; gap: 4px; }
label.check { flex-direction: row; align-items: center; gap: 8px; }
input, select, textarea { font: inherit; accent-color: var(--iob-primary); }
.help { color: var(--iob-text-secondary); font-size: 0.85em; }
h3 { margin: 4px 0 0; font-size: 1em; }
p { margin: 0; }
hr { width: 100%; border: 0; border-top: 1px solid var(--iob-divider); margin: 0; }
[hidden] { display: none !important; }
`;
function toCheck(expression) {
  if (!expression) {
    return null;
  }
  try {
    const fn = new Function("data", `return (${expression});`);
    return (data) => {
      try {
        return !!fn(data);
      } catch {
        return false;
      }
    };
  } catch {
    return null;
  }
}
function asText(value) {
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return "";
}
function readField(field) {
  const { input, setting } = field;
  if (!input) {
    return void 0;
  }
  if (input instanceof HTMLInputElement && input.type === "checkbox") {
    return input.checked;
  }
  if (input instanceof HTMLSelectElement) {
    return setting.options?.[input.selectedIndex]?.value;
  }
  return input.value;
}
function createField(doc, name, setting, value, lang) {
  const field = {
    name,
    setting,
    box: doc.createElement("div"),
    hidden: toCheck(setting.hidden),
    disabled: toCheck(setting.disabled)
  };
  const label = getText(setting.label, lang);
  switch (setting.type) {
    case "header":
      field.box = doc.createElement("h3");
      field.box.textContent = getText(setting.text, lang) || label;
      return field;
    case "staticText":
      field.box = doc.createElement("p");
      field.box.textContent = getText(setting.text, lang) || label;
      return field;
    case "divider":
      field.box = doc.createElement("hr");
      return field;
    default:
      break;
  }
  const box = doc.createElement("label");
  field.box = box;
  const caption = doc.createElement("span");
  caption.textContent = label || name;
  if (setting.type === "checkbox") {
    const input = doc.createElement("input");
    input.type = "checkbox";
    input.checked = value === true || value === "true";
    box.className = "check";
    box.append(input, caption);
    field.input = input;
  } else if (setting.type === "select") {
    const select = doc.createElement("select");
    for (const option of setting.options || []) {
      const element = doc.createElement("option");
      element.textContent = getText(option.label, lang);
      select.append(element);
    }
    const index = (setting.options || []).findIndex((option) => String(option.value) === asText(value));
    select.selectedIndex = index === -1 ? 0 : index;
    box.append(caption, select);
    field.input = select;
  } else if (setting.type === "text" && (setting.minRows || 1) > 1) {
    const textarea = doc.createElement("textarea");
    textarea.rows = setting.minRows || 2;
    textarea.value = asText(value);
    box.append(caption, textarea);
    field.input = textarea;
  } else {
    const input = doc.createElement("input");
    const text = asText(value);
    switch (setting.type) {
      case "number":
      case "slider":
        input.type = setting.type === "slider" ? "range" : "number";
        if (setting.min !== void 0) {
          input.min = String(setting.min);
        }
        if (setting.max !== void 0) {
          input.max = String(setting.max);
        }
        input.step = setting.step !== void 0 ? String(setting.step) : "any";
        break;
      case "password":
        input.type = "password";
        break;
      case "color":
        input.type = !text || /^#[0-9a-f]{6}$/i.test(text) ? "color" : "text";
        break;
      default:
        input.type = "text";
        break;
    }
    input.value = text;
    if (input.type === "range") {
      const shown = doc.createElement("output");
      shown.textContent = input.value;
      input.addEventListener("input", () => shown.textContent = input.value);
      caption.append(": ", shown);
    }
    box.append(caption, input);
    field.input = input;
  }
  if (setting.help) {
    const help = doc.createElement("span");
    help.className = "help";
    help.textContent = getText(setting.help, lang);
    box.append(help);
  }
  return field;
}
function openNativeDialog(request, options = {}) {
  const lang = options.lang || "en";
  const doc = document;
  const word = (key) => WORDS[key][lang] || WORDS[key].en || key;
  const holder = doc.createElement("div");
  holder.setAttribute("data-iob-dialog", "");
  const root = holder.attachShadow({ mode: "open" });
  const style2 = doc.createElement("style");
  style2.textContent = STYLE;
  const dialog = doc.createElement("dialog");
  const theme = toWebComponentTheme(options.theme);
  dialog.className = theme.type === "dark" ? "dark" : "";
  for (const [name, value] of Object.entries(getThemeCssVariables(theme))) {
    dialog.style.setProperty(name, value);
  }
  if (request.width) {
    dialog.style.width = `${request.width}px`;
  }
  if (request.height) {
    dialog.style.height = `${request.height}px`;
  }
  const form = doc.createElement("form");
  const header = doc.createElement("header");
  const title = doc.createElement("span");
  title.textContent = getText(request.title, lang);
  const close = doc.createElement("button");
  close.type = "button";
  close.className = "close";
  close.title = word("close");
  close.setAttribute("aria-label", word("close"));
  close.textContent = "\xD7";
  header.append(title, close);
  const body = doc.createElement("div");
  body.className = "body";
  form.append(header, body);
  dialog.append(form);
  root.append(style2, dialog);
  return new Promise((resolve) => {
    let done = false;
    const finish = (result) => {
      if (done) {
        return;
      }
      done = true;
      if (dialog.open) {
        dialog.close();
      }
      holder.remove();
      resolve(result);
    };
    close.addEventListener("click", () => finish(null));
    dialog.addEventListener("close", () => finish(null));
    form.addEventListener("submit", (event) => event.preventDefault());
    if (isFormDialog(request)) {
      const data = {};
      const fields = [];
      for (const [name, setting] of Object.entries(request.form.items || {})) {
        const value = request.data?.[name] ?? setting.default;
        const field = createField(doc, name, setting, value, lang);
        fields.push(field);
        body.append(field.box);
      }
      const read = () => {
        for (const field of fields) {
          if (field.input) {
            data[field.name] = readField(field);
          }
        }
        return data;
      };
      const check = () => {
        const current = read();
        for (const field of fields) {
          field.box.hidden = field.hidden ? field.hidden(current) : false;
          if (field.input) {
            field.input.disabled = field.disabled ? field.disabled(current) : false;
          }
        }
      };
      form.addEventListener("input", check);
      form.addEventListener("change", check);
      check();
      const first = fields.find((field) => field.input && !field.box.hidden && !field.input.disabled);
      if (first?.input) {
        first.input.autofocus = true;
      }
      const footer = doc.createElement("footer");
      const cancel = doc.createElement("button");
      cancel.type = "button";
      cancel.textContent = getText(request.cancel, lang) || word("cancel");
      cancel.addEventListener("click", () => finish(null));
      const ok = doc.createElement("button");
      ok.type = "submit";
      ok.className = "primary";
      ok.textContent = getText(request.ok, lang) || word("ok");
      footer.append(cancel, ok);
      form.append(footer);
      form.addEventListener("submit", () => finish(toSettings(getPanelSettingTypes(request.form), read())));
    } else {
      body.append(request.element);
      dialog.addEventListener(DIALOG_CLOSE_EVENT, (event) => finish(event.detail ?? null));
    }
    doc.body.append(holder);
    dialog.showModal();
    if (!root.activeElement || root.activeElement === close) {
      dialog.tabIndex = -1;
      dialog.focus();
    }
  });
}

// node_modules/@iobroker/web-components/build/element.js
function toIds(ids) {
  return [...new Set(ids.filter((id) => typeof id === "string" && !!id))];
}
var HOST_PROPERTIES = ["socket", "dialogs", "theme", "editMode", "settings", "value"];
var IobWebComponent = class extends HTMLElement {
  /** The values of the subscribed states, by ID; `null` while a state has no value */
  states = {};
  /**
   * The objects by ID, `null` if there is none: those of `getObjectIds` kept up to date, those of the states of
   * `getStateIds` read once per subscription
   */
  objects = {};
  #socket = null;
  #settings = {};
  #theme = toWebComponentTheme("light");
  #editMode = false;
  #dialogs = null;
  #value = void 0;
  #subscription = null;
  #renderPending = false;
  #onStateChange = (id, state) => {
    if (this.#subscription?.states.includes(id)) {
      this.states[id] = state || null;
      this.#scheduleRender();
    }
  };
  #onObjectChange = (id, obj) => {
    if (this.#subscription?.objects.includes(id)) {
      this.objects[id] = obj || null;
      this.#update();
    }
  };
  /** The connection to ioBroker, set by the host */
  get socket() {
    return this.#socket;
  }
  set socket(socket) {
    this.#socket = socket || null;
    this.#update();
  }
  /** The values of the settings of the manifest, set by the host - a new object on every change */
  get settings() {
    return this.#settings;
  }
  set settings(settings) {
    this.#settings = settings || {};
    this.#update();
  }
  /**
   * The theme of the host, always complete: what the host left out comes from the light or dark theme of ioBroker.
   * The element carries it as CSS variables too (`--iob-primary`, ...), see `getThemeCssVariables()`
   */
  get theme() {
    return this.#theme;
  }
  /** A host older than the theme object sets `light` or `dark` */
  set theme(theme) {
    const value = toWebComponentTheme(theme);
    if (!isSameTheme(value, this.#theme)) {
      this.#theme = value;
      this.#applyTheme();
      this.#scheduleRender();
    }
  }
  /** True while the user arranges the page in the editor of the host: write nothing, react to no clicks */
  get editMode() {
    return this.#editMode;
  }
  set editMode(editMode) {
    const value = !!editMode;
    if (value !== this.#editMode) {
      this.#editMode = value;
      this.#scheduleRender();
    }
  }
  /** Dialogs in the look of the host, if it offers them; `openDialog()` takes the browser's otherwise */
  get dialogs() {
    return this.#dialogs;
  }
  set dialogs(dialogs) {
    this.#dialogs = dialogs || null;
  }
  /**
   * The value the element edits, set by a host that stores one (JSON-Config: the value of the attribute of its
   * item); `undefined` in a host without values. Change it with `changeValue()`
   */
  get value() {
    return this.#value;
  }
  set value(value) {
    if (value !== this.#value) {
      this.#value = value;
      this.#scheduleRender();
    }
  }
  connectedCallback() {
    for (const name of HOST_PROPERTIES) {
      if (Object.prototype.hasOwnProperty.call(this, name)) {
        const value = this[name];
        delete this[name];
        this[name] = value;
      }
    }
    this.#applyTheme();
    this.#update();
  }
  disconnectedCallback() {
    this.#unsubscribe();
  }
  /**
   * The states the element shows for these settings. Empty entries are ignored.
   *
   * The objects of `getObjectIds` may name them too, like the nodes of a diagram: read them from `objects`.
   * This is asked again whenever one of those objects arrives or changes.
   *
   * @param _settings the current settings
   */
  getStateIds(_settings) {
    return [];
  }
  /**
   * The objects the element shows for these settings, kept up to date in `objects` (e.g. a diagram that is
   * edited elsewhere). The objects of the states of `getStateIds` need not be listed: they are read anyway.
   *
   * @param _settings the current settings
   */
  getObjectIds(_settings) {
    return [];
  }
  /** The language of the ioBroker system, `en` while there is no socket. Not `lang`: that is the HTML attribute */
  get systemLang() {
    return this.#socket?.systemLang || "en";
  }
  /**
   * A text of the manifest or of an object in the language of the system
   *
   * @param text a string or `{ en, de, ... }`
   */
  text(text) {
    return getText(text, this.systemLang);
  }
  /**
   * Write a state; does nothing without a socket and in edit mode
   *
   * @param id ID of the state
   * @param val the new value
   */
  setState(id, val) {
    return this.#socket && !this.#editMode ? this.#socket.setState(id, val) : Promise.resolve();
  }
  /**
   * Change the value the element edits: tells the host with the event `iob-change`. A host that stores values
   * takes it, and then it is `value` and the element draws again. A host without values ignores it, and `value`
   * stays as it is. Does nothing in edit mode.
   *
   * Report a change when the user is done - when a slider is let go, not on every move: the host checks every
   * value, may ask the user and marks the configuration as changed.
   *
   * @param value the new value, JSON
   * @returns true if the host took the value
   */
  changeValue(value) {
    if (this.#editMode || this.emit(CHANGE_EVENT, value)) {
      return false;
    }
    this.value = value;
    return true;
  }
  /**
   * Tell the host something, e.g. a click it may want to answer with a dialog of its own: dispatches a
   * `CustomEvent` that bubbles out of the shadow DOM and can be cancelled
   *
   * @param type name of the event, with a `-` like a tag: `flow-node-click`
   * @param detail what the host needs to know
   * @returns false if the host called `preventDefault()`: it answers itself, the element does nothing more
   */
  emit(type, detail) {
    return this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true, cancelable: true }));
  }
  async openDialog(request) {
    if (this.#editMode) {
      return null;
    }
    const result = this.#dialogs ? await this.#dialogs.open(request) : await openNativeDialog(request, { lang: this.systemLang, theme: this.#theme });
    if (isFormDialog(request)) {
      return result && typeof result === "object" ? toSettings(getPanelSettingTypes(request.form), result) : null;
    }
    return result ?? null;
  }
  /** The theme as CSS variables on the element: they reach into its shadow DOM */
  #applyTheme() {
    for (const [name, value] of Object.entries(getThemeCssVariables(this.#theme))) {
      this.style.setProperty(name, value);
    }
  }
  /** Subscribe what the settings name now and unsubscribe the rest, then draw */
  #update() {
    if (!this.isConnected) {
      return;
    }
    const socket = this.#socket;
    const states = socket ? toIds(this.getStateIds(this.#settings)) : [];
    const objects = socket ? toIds(this.getObjectIds(this.#settings)) : [];
    if (this.#subscription && this.#subscription.socket !== socket) {
      this.#unsubscribe();
    }
    const currentStates = this.#subscription?.states || [];
    const currentObjects = this.#subscription?.objects || [];
    const removedStates = currentStates.filter((id) => !states.includes(id));
    const removedObjects = currentObjects.filter((id) => !objects.includes(id));
    const addedStates = states.filter((id) => !currentStates.includes(id));
    const addedObjects = objects.filter((id) => !currentObjects.includes(id));
    if (socket && removedStates.length) {
      socket.unsubscribeState(removedStates, this.#onStateChange);
    }
    if (socket && removedObjects.length) {
      this.#unsubscribeObjects(socket, removedObjects);
    }
    for (const id of removedStates) {
      delete this.states[id];
    }
    for (const id of [...removedStates, ...removedObjects]) {
      if (!states.includes(id) && !objects.includes(id)) {
        delete this.objects[id];
      }
    }
    this.#subscription = socket && (states.length || objects.length) ? { socket, states, objects } : null;
    if (socket && addedStates.length) {
      this.#subscribeStates(socket, addedStates);
    }
    if (socket && addedObjects.length) {
      this.#subscribeObjects(socket, addedObjects);
    }
    this.#scheduleRender();
  }
  #isSubscribed(socket, kind, id) {
    return this.#subscription?.socket === socket && this.#subscription[kind].includes(id);
  }
  #subscribeStates(socket, ids) {
    socket.subscribeState(ids, this.#onStateChange).catch((e) => console.warn(`<${this.localName}>: cannot subscribe ${ids.join(", ")}: ${e}`));
    for (const id of ids) {
      socket.getState(id).then((state) => {
        if (this.#isSubscribed(socket, "states", id) && this.states[id] === void 0) {
          this.states[id] = state || null;
          this.#scheduleRender();
        }
      }).catch(() => {
      });
      socket.getObject(id).then((obj) => {
        if (this.#isSubscribed(socket, "states", id) && !this.#isSubscribed(socket, "objects", id)) {
          this.objects[id] = obj || null;
          this.#scheduleRender();
        }
      }).catch(() => {
      });
    }
  }
  #subscribeObjects(socket, ids) {
    socket.subscribeObject(ids, this.#onObjectChange).catch((e) => console.warn(`<${this.localName}>: cannot subscribe the objects ${ids.join(", ")}: ${e}`));
    for (const id of ids) {
      socket.getObject(id).then((obj) => {
        if (this.#isSubscribed(socket, "objects", id)) {
          this.objects[id] = obj || null;
          this.#update();
        }
      }).catch(() => {
      });
    }
  }
  #unsubscribeObjects(socket, ids) {
    socket.unsubscribeObject(ids, this.#onObjectChange).catch(() => {
    });
  }
  #unsubscribe() {
    if (this.#subscription) {
      const { socket, states, objects } = this.#subscription;
      if (states.length) {
        socket.unsubscribeState(states, this.#onStateChange);
      }
      if (objects.length) {
        this.#unsubscribeObjects(socket, objects);
      }
      this.#subscription = null;
    }
    this.states = {};
    this.objects = {};
  }
  #scheduleRender() {
    if (this.#renderPending) {
      return;
    }
    this.#renderPending = true;
    queueMicrotask(() => {
      this.#renderPending = false;
      if (this.isConnected) {
        this.render();
      }
    });
  }
};
function defineWebComponent(tag, element) {
  const name = typeof tag === "string" ? tag : tag.tag;
  if (!customElements.get(name)) {
    customElements.define(name, element);
  }
}

// src-webcomponents/gameday.js
var style = `
iob-openligadb-gameday { display:block; box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden; color:inherit; font:inherit }
iob-openligadb-gameday .scroll { box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:auto }
iob-openligadb-gameday .oldb-tt { border-collapse:collapse; color:inherit; font:inherit; width:100%; min-width:max-content }
iob-openligadb-gameday .oldb-tt td { white-space:nowrap; padding:2px 5px }
iob-openligadb-gameday .oldb-wrap { white-space:normal !important }
iob-openligadb-gameday .oldb-goal { white-space:nowrap; display:inline-block }
iob-openligadb-gameday .oldb-center { text-align:center }
iob-openligadb-gameday .oldb-right { text-align:right }
iob-openligadb-gameday .oldb-left { text-align:left }
iob-openligadb-gameday .oldb-datetime { font-weight:bold }
iob-openligadb-gameday .oldb-icon { display:block; margin:auto; object-fit:contain }
`;
function parseDate(value) {
  if (typeof value !== "string") {
    return null;
  }
  const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!parts) {
    return null;
  }
  const date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]), Number(parts[4]), Number(parts[5]));
  return Number.isNaN(date.getTime()) ? null : date;
}
function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function resultOf(results) {
  return Array.isArray(results) ? results.reduce((best, item) => item.resultTypeID > (best.resultTypeID || 0) ? item : best, {}) : {};
}
function highlights(value) {
  return String(value || "").split(";").map((part) => {
    const match = /^(.*?)\[(.*?)\]$/.exec(part.trim());
    return { name: (match ? match[1] : part).trim(), className: match ? match[2].trim() : "" };
  }).filter((item) => item.name);
}
function highlightFor(name, filters) {
  return filters.find((item) => name.toLowerCase().includes(item.name.toLowerCase()));
}
function addCell(row, value, className = "", colSpan = 1) {
  const cell = document.createElement("td");
  cell.className = className;
  cell.colSpan = colSpan;
  cell.textContent = String(value);
  row.append(cell);
  return cell;
}
function addIcon(row, team, maxIcon) {
  const cell = addCell(row, "", "oldb-center oldb-tdicon");
  if (team.teamIconUrl) {
    const img = document.createElement("img");
    img.className = "oldb-icon";
    img.src = team.teamIconUrl;
    img.alt = team.teamName;
    img.style.maxWidth = `${maxIcon}px`;
    img.style.maxHeight = `${maxIcon}px`;
    cell.append(img);
  }
}
function addTeamName(row, name, highlight, className, onlyLogo) {
  const cell = addCell(row, "", `${className} oldb-full`);
  if (onlyLogo) {
    cell.textContent = "\xA0";
  } else if (highlight) {
    const bold = document.createElement("b");
    bold.classList.add("favorite");
    for (const token of highlight.className.split(/\s+/).filter(Boolean)) {
      bold.classList.add(token);
    }
    bold.textContent = name;
    cell.append(bold);
  } else {
    cell.textContent = name;
  }
}
function addGoals(table, goals) {
  if (!Array.isArray(goals) || !goals.length) {
    return;
  }
  const row = table.insertRow();
  const cell = addCell(row, "", "oldb-center oldb-wrap", 7);
  const small = document.createElement("small");
  goals.forEach((goal, index) => {
    const span = document.createElement("span");
    span.className = "oldb-goal";
    const name = goal.goalGetterName ? ` ${goal.goalGetterName}` : "";
    const minute = goal.matchMinute ? ` (${goal.matchMinute})` : "";
    span.textContent = `${goal.scoreTeam1}:${goal.scoreTeam2}${name}${minute}${goal.isPenalty ? " (Elfmeter)" : ""}${goal.isOwnGoal ? " (Eigentor)" : ""}`;
    small.append(span);
    if (index < goals.length - 1) {
      small.append(", ");
    }
  });
  cell.append(small);
}
var GameDayElement = class extends IobWebComponent {
  constructor() {
    super();
    this.sheet = document.createElement("style");
    this.sheet.textContent = style;
    this.scroll = document.createElement("div");
    this.scroll.className = "scroll";
  }
  connectedCallback() {
    this.append(this.sheet, this.scroll);
    super.connectedCallback();
  }
  getStateIds(settings) {
    return [settings.allMatches, settings.currentGameDay];
  }
  render() {
    const settings = this.settings;
    const raw = this.states[settings.allMatches]?.val;
    let matches;
    try {
      matches = typeof raw === "string" ? JSON.parse(raw) : raw;
    } catch {
      matches = [];
    }
    if (!Array.isArray(matches)) {
      matches = [];
    }
    const currentGameDay = Number(this.states[settings.currentGameDay]?.val) || 1;
    const configuredDay = Math.trunc(Number(settings.showGameDay) || 0);
    const firstDay = configuredDay < 0 ? currentGameDay + configuredDay : configuredDay || currentGameDay;
    const count = Math.max(1, Math.trunc(Number(settings.showGameDayCount) || 1));
    const maxIcon = Math.max(0, Math.min(200, Number(settings.maxIcon) || 25));
    const filters = highlights(settings.highlight);
    const groups = /* @__PURE__ */ new Map();
    for (const match of matches) {
      const day = Number(match?.group?.groupOrderID);
      if (!match?.team1?.teamName || !match?.team2?.teamName || !parseDate(match.matchDateTime) || day < firstDay || day >= firstDay + count) {
        continue;
      }
      let group = groups.get(match.matchDateTime);
      if (!group) {
        group = { date: parseDate(match.matchDateTime), matches: [], favorite: false };
        groups.set(match.matchDateTime, group);
      }
      const firstName = settings.shortName ? match.team1.shortName || match.team1.teamName : match.team1.teamName;
      const secondName = settings.shortName ? match.team2.shortName || match.team2.teamName : match.team2.teamName;
      const firstHighlight = highlightFor(firstName, filters);
      const secondHighlight = highlightFor(secondName, filters);
      group.favorite ||= !!firstHighlight || !!secondHighlight;
      group.matches.push({ match, firstName, secondName, firstHighlight, secondHighlight });
    }
    const table = document.createElement("table");
    table.className = "oldb-tt";
    const today = /* @__PURE__ */ new Date();
    const dateOptions = settings.showWeekday ? { weekday: "short", month: "2-digit", day: "2-digit" } : { month: "2-digit", day: "2-digit" };
    const timeOptions = { hour: "2-digit", minute: "2-digit" };
    const language = this.systemLang || "en";
    for (const group of groups.values()) {
      const header = table.insertRow();
      if (sameDay(today, group.date)) {
        header.classList.add("todaygameheader");
      }
      if (group.favorite) {
        header.classList.add("favorite");
      }
      addCell(header, group.date.toLocaleString(language, dateOptions), "oldb-right oldb-datetime", 3);
      addCell(header, "");
      addCell(header, group.date.toLocaleString(language, timeOptions), "oldb-left oldb-datetime", 3);
      for (const item of group.matches) {
        const row = table.insertRow();
        if (sameDay(today, parseDate(item.match.matchDateTime))) {
          row.classList.add("todaygame");
        }
        const result = resultOf(item.match.matchResults);
        addTeamName(row, item.firstName, item.firstHighlight, "oldb-right", settings.onlyLogo);
        addIcon(row, item.match.team1, maxIcon);
        addCell(row, result.pointsTeam1 ?? "-", "oldb-center");
        addCell(row, ":", "oldb-center");
        addCell(row, result.pointsTeam2 ?? "-", "oldb-center");
        addIcon(row, item.match.team2, maxIcon);
        addTeamName(row, item.secondName, item.secondHighlight, "oldb-left", settings.onlyLogo);
        if (settings.showGoals) {
          addGoals(table, item.match.goals);
        }
      }
    }
    this.scroll.replaceChildren(table);
  }
};
defineWebComponent("iob-openligadb-gameday", GameDayElement);
