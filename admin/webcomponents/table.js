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

// widgets/openligadb/myi18n/translations.json
var translations_default = {
  lcount: {
    en: "Groups",
    de: "Gruppen",
    ru: "\u0413\u0440\u0443\u043F\u043F\u044B",
    pt: "Grupos",
    nl: "Groepen",
    fr: "Groupes",
    it: "Gruppi",
    es: "Grupos",
    pl: "Grupy",
    uk: "\u0413\u0440\u0443\u043F\u0438",
    "zh-cn": "Groups"
  },
  maxicon: {
    en: "Icon size",
    de: "Gr\xF6\xDFe des Symbols",
    ru: "\u0420\u0430\u0437\u043C\u0435\u0440 \u0437\u043D\u0430\u0447\u043A\u0430",
    pt: "Tamanho do \xEDcone",
    nl: "Pictogramgrootte",
    fr: "Taille de l'ic\xF4ne",
    it: "Dimensione dell'icona",
    es: "Tama\xF1o del icono",
    pl: "Rozmiar ikony",
    uk: "\u0420\u043E\u0437\u043C\u0456\u0440 \u0456\u043A\u043E\u043D\u043A\u0438",
    "zh-cn": "Icon size"
  },
  showresult: {
    en: "Display result",
    de: "Ergebnis anzeigen",
    ru: "\u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F",
    pt: "Exibir resultado",
    nl: "Resultaat weergeven",
    fr: "Afficher le r\xE9sultat",
    it: "Visualizzazione del risultato",
    es: "Mostrar resultado",
    pl: "Wy\u015Bwietlany wynik",
    uk: "\u0412\u0456\u0434\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0438 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442",
    "zh-cn": "Display result"
  },
  showabbreviation: {
    en: "Display abbreviation",
    de: "Abk\xFCrzungen anzeigen",
    ru: "\u041E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u0430\u0431\u0431\u0440\u0435\u0432\u0438\u0430\u0442\u0443\u0440\u044B",
    pt: "Exibir abreviatura",
    nl: "Afkorting weergeven",
    fr: "Afficher l'abr\xE9viation",
    it: "Abbreviazione del display",
    es: "Mostrar abreviatura",
    pl: "Wy\u015Bwietlany skr\xF3t",
    uk: "\u0412\u0456\u0434\u043E\u0431\u0440\u0430\u0436\u0430\u0442\u0438 \u0430\u0431\u0440\u0435\u0432\u0456\u0430\u0442\u0443\u0440\u0443",
    "zh-cn": "Display abbreviation"
  },
  showweekday: {
    en: "Display weekday",
    de: "Wochentag anzeigen",
    ru: "\u041E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 \u0434\u043D\u044F \u043D\u0435\u0434\u0435\u043B\u0438",
    pt: "Exibir dia da semana",
    nl: "Weekdag weergeven",
    fr: "Afficher le jour de la semaine",
    it: "Visualizza il giorno della settimana",
    es: "Mostrar d\xEDa de la semana",
    pl: "Wy\u015Bwietlanie dnia tygodnia",
    uk: "\u0412\u0456\u0434\u043E\u0431\u0440\u0430\u0436\u0430\u0442\u0438 \u0434\u0435\u043D\u044C \u0442\u0438\u0436\u043D\u044F",
    "zh-cn": "Display weekday"
  },
  group_leagues: {
    en: "Group",
    de: "Gruppe",
    ru: "\u0413\u0440\u0443\u043F\u043F\u0430",
    pt: "Grupo",
    nl: "Groep",
    fr: "Groupe",
    it: "Gruppo",
    es: "Grupo",
    pl: "Grupa",
    uk: "\u0413\u0440\u0443\u043F\u0430",
    "zh-cn": "Group"
  },
  "oid-allmatches": {
    en: "ID allmatches",
    de: "ID allmatches",
    ru: "ID allmatches",
    pt: "ID allmatches",
    nl: "ID alle overeenkomsten",
    fr: "ID allmatches",
    it: "ID allmatches",
    es: "ID allmatches",
    pl: "ID allmatches",
    uk: "\u0406\u0434\u0435\u043D\u0442\u0438\u0444\u0456\u043A\u0430\u0442\u043E\u0440 \u0437\u0431\u0456\u0433\u0430\u0454\u0442\u044C\u0441\u044F",
    "zh-cn": "ID allmatches"
  },
  "oid-currgameday": {
    en: "ID currgameday",
    de: "ID currgameday",
    ru: "ID currgameday",
    pt: "ID currgameday",
    nl: "ID huidige dag",
    fr: "ID jour courant",
    it: "ID currgameday",
    es: "ID currgameday",
    pl: "ID currgameday",
    uk: "ID currgameday",
    "zh-cn": "ID currgameday"
  },
  showgameday: {
    en: "Gameday",
    de: "Spieltag",
    ru: "Gameday",
    pt: "Dia de jogo",
    nl: "Gameday",
    fr: "Jour de match",
    it: "Giornata di gioco",
    es: "Gameday",
    pl: "Gameday",
    uk: "Gameday",
    "zh-cn": "Gameday"
  },
  showgamedaycount: {
    en: "Number of match days",
    de: "Anzahl der Spieltage",
    ru: "\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u0438\u0433\u0440\u043E\u0432\u044B\u0445 \u0434\u043D\u0435\u0439",
    pt: "N\xFAmero de dias de jogo",
    nl: "Aantal wedstrijddagen",
    fr: "Nombre de jours de match",
    it: "Numero di giorni di partita",
    es: "N\xFAmero de d\xEDas de partido",
    pl: "Liczba dni meczowych",
    uk: "\u041A\u0456\u043B\u044C\u043A\u0456\u0441\u0442\u044C \u0456\u0433\u0440\u043E\u0432\u0438\u0445 \u0434\u043D\u0456\u0432",
    "zh-cn": "Number of match days"
  },
  shortname: {
    en: "Short name",
    de: "Kurzer Name",
    ru: "\u041A\u0440\u0430\u0442\u043A\u043E\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
    pt: "Nome abreviado",
    nl: "Korte naam",
    fr: "Nom court",
    it: "Nome breve",
    es: "Nombre corto",
    pl: "Nazwa skr\xF3cona",
    uk: "\u041A\u043E\u0440\u043E\u0442\u043A\u0430 \u043D\u0430\u0437\u0432\u0430",
    "zh-cn": "Short name"
  },
  onlylogo: {
    en: "only Logo",
    de: "nur Logo",
    ru: "\u0442\u043E\u043B\u044C\u043A\u043E \u043B\u043E\u0433\u043E\u0442\u0438\u043F",
    pt: "apenas log\xF3tipo",
    nl: "alleen logo",
    fr: "uniquement le logo",
    it: "solo Logo",
    es: "s\xF3lo Logotipo",
    pl: "tylko logo",
    uk: "\u0442\u0456\u043B\u044C\u043A\u0438 \u041B\u043E\u0433\u043E\u0442\u0438\u043F",
    "zh-cn": "only Logo"
  },
  abbreviation: {
    en: "Abbreviation",
    de: "Abk\xFCrzung",
    ru: "\u0410\u0431\u0431\u0440\u0435\u0432\u0438\u0430\u0442\u0443\u0440\u0430",
    pt: "Abreviatura",
    nl: "Afkorting",
    fr: "Abr\xE9viation",
    it: "Abbreviazione",
    es: "Abreviatura",
    pl: "Skr\xF3t",
    uk: "\u0410\u0431\u0440\u0435\u0432\u0456\u0430\u0442\u0443\u0440\u0430",
    "zh-cn": "Abbreviation"
  },
  filter: {
    en: "Filter",
    de: "Filter",
    ru: "\u0424\u0438\u043B\u044C\u0442\u0440",
    pt: "Filtro",
    nl: "Filter",
    fr: "Filtre",
    it: "Filtro",
    es: "Filtro",
    pl: "Filtr",
    uk: "\u0424\u0456\u043B\u044C\u0442\u0440",
    "zh-cn": "Filter"
  },
  highlight: {
    en: "Highlight",
    de: "Highlight",
    ru: "\u0412\u044B\u0434\u0435\u043B\u0438\u0442\u0435",
    pt: "Destaque",
    nl: "Markeer",
    fr: "Mise en \xE9vidence",
    it: "In evidenza",
    es: "Destaque",
    pl: "Pod\u015Bwietlenie",
    uk: "\u041F\u0456\u0434\u043A\u0440\u0435\u0441\u043B\u0438\u0442\u0438",
    "zh-cn": "Highlight"
  },
  showtrend: {
    en: "Show trend",
    de: "Trend anzeigen",
    ru: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0442\u0435\u043D\u0434\u0435\u043D\u0446\u0438\u044E",
    pt: "Mostrar tend\xEAncia",
    nl: "Toon trend",
    fr: "Afficher la tendance",
    it: "Mostra la tendenza",
    es: "Mostrar tendencia",
    pl: "Poka\u017C trend",
    uk: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0442\u0435\u043D\u0434\u0435\u043D\u0446\u0456\u044E",
    "zh-cn": "Show trend"
  },
  mode: {
    en: "Mode",
    de: "Modus",
    ru: "\u0420\u0435\u0436\u0438\u043C",
    pt: "Modo",
    nl: "Modus",
    fr: "Mode",
    it: "Modalit\xE0",
    es: "Modo",
    pl: "Tryb",
    uk: "\u0420\u0435\u0436\u0438\u043C",
    "zh-cn": "Mode"
  },
  mode_binding: {
    en: "Mode (Binding)",
    de: "Modus (Bindung)",
    ru: "\u0420\u0435\u0436\u0438\u043C (\u043F\u0440\u0438\u0432\u044F\u0437\u043A\u0430)",
    pt: "Modo (Vincula\xE7\xE3o)",
    nl: "Modus (Binding)",
    fr: "Mode (liant)",
    it: "Modalit\xE0 (vincolante)",
    es: "Modo (encuadernaci\xF3n)",
    pl: "Tryb (wi\u0105zanie)",
    uk: "\u0420\u0435\u0436\u0438\u043C (\u043F\u0440\u0438\u0432'\u044F\u0437\u043A\u0430)",
    "zh-cn": "Mode (Binding)"
  },
  group_icons: {
    en: "Trend icons",
    de: "Trend-Symbole",
    ru: "\u041C\u043E\u0434\u043D\u044B\u0435 \u0438\u043A\u043E\u043D\u043A\u0438",
    pt: "\xCDcones de tend\xEAncia",
    nl: "Trendpictogrammen",
    fr: "Ic\xF4nes de tendance",
    it: "Icone di tendenza",
    es: "Iconos de tendencias",
    pl: "Ikony trend\xF3w",
    uk: "\u0417\u043D\u0430\u0447\u043A\u0438 \u0442\u0440\u0435\u043D\u0434\u0456\u0432",
    "zh-cn": "Trend icons"
  },
  iconup: {
    en: "Trend upward",
    de: "Tendenz steigend",
    ru: "\u0422\u0435\u043D\u0434\u0435\u043D\u0446\u0438\u044F \u043A \u0440\u043E\u0441\u0442\u0443",
    pt: "Tend\xEAncia ascendente",
    nl: "Trend omhoog",
    fr: "Tendance \xE0 la hausse",
    it: "Tendenza al rialzo",
    es: "Tendencia al alza",
    pl: "Tendencja wzrostowa",
    uk: "\u0422\u0435\u043D\u0434\u0435\u043D\u0446\u0456\u044F \u0434\u043E \u0437\u0440\u043E\u0441\u0442\u0430\u043D\u043D\u044F",
    "zh-cn": "Trend upward"
  },
  icondn: {
    en: "Downward trend",
    de: "Abw\xE4rtstrend",
    ru: "\u0422\u0435\u043D\u0434\u0435\u043D\u0446\u0438\u044F \u043A \u0441\u043D\u0438\u0436\u0435\u043D\u0438\u044E",
    pt: "Tend\xEAncia descendente",
    nl: "Dalende trend",
    fr: "Tendance \xE0 la baisse",
    it: "Tendenza al ribasso",
    es: "Tendencia a la baja",
    pl: "Trend spadkowy",
    uk: "\u0422\u0435\u043D\u0434\u0435\u043D\u0446\u0456\u044F \u0434\u043E \u0437\u043D\u0438\u0436\u0435\u043D\u043D\u044F",
    "zh-cn": "Downward trend"
  },
  iconst: {
    en: "Trend unchanged",
    de: "Trend unver\xE4ndert",
    ru: "\u0422\u0435\u043D\u0434\u0435\u043D\u0446\u0438\u044F \u043D\u0435 \u0438\u0437\u043C\u0435\u043D\u0438\u043B\u0430\u0441\u044C",
    pt: "Tend\xEAncia inalterada",
    nl: "Trend onveranderd",
    fr: "Tendance inchang\xE9e",
    it: "Tendenza invariata",
    es: "Tendencia sin cambios",
    pl: "Trend bez zmian",
    uk: "\u0422\u0435\u043D\u0434\u0435\u043D\u0446\u0456\u044F \u043D\u0435 \u0437\u043C\u0456\u043D\u0438\u043B\u0430\u0441\u044F",
    "zh-cn": "Trend unchanged"
  },
  lastgamecount: {
    en: "Last matchday",
    de: "Letzter Spieltag",
    ru: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u043C\u0430\u0442\u0447",
    pt: "\xDAltima jornada",
    nl: "Laatste wedstrijddag",
    fr: "Derni\xE8re journ\xE9e",
    it: "Ultimo giorno di gara",
    es: "\xDAltima jornada",
    pl: "Ostatni dzie\u0144 meczowy",
    uk: "\u041E\u0441\u0442\u0430\u043D\u043D\u0456\u0439 \u0442\u0443\u0440",
    "zh-cn": "Last matchday"
  },
  highlightontop: {
    en: "Highlight at the beginning",
    de: "Hervorhebung am Anfang",
    ru: "\u0412\u044B\u0434\u0435\u043B\u0438\u0442\u0435 \u0432 \u043D\u0430\u0447\u0430\u043B\u0435",
    pt: "Destaque no in\xEDcio",
    nl: "Markeer aan het begin",
    fr: "Surligner au d\xE9but",
    it: "Evidenziare all'inizio",
    es: "Resaltar al principio",
    pl: "Pod\u015Bwietlenie na pocz\u0105tku",
    uk: "\u0412\u0438\u0434\u0456\u043B\u0456\u0442\u044C \u043D\u0430 \u043F\u043E\u0447\u0430\u0442\u043A\u0443",
    "zh-cn": "Highlight at the beginning"
  },
  maxcount: {
    en: "Maximum number",
    de: "Maximale Anzahl",
    ru: "\u041C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u043E\u0435 \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E",
    pt: "N\xFAmero m\xE1ximo",
    nl: "Maximaal aantal",
    fr: "Nombre maximum",
    it: "Numero massimo",
    es: "N\xFAmero m\xE1ximo",
    pl: "Maksymalna liczba",
    uk: "\u041C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u0430 \u043A\u0456\u043B\u044C\u043A\u0456\u0441\u0442\u044C",
    "zh-cn": "Maximum number"
  },
  sort: {
    en: "Sorted",
    de: "Sortiert",
    ru: "\u0421\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u043A\u0430",
    pt: "Selecionados",
    nl: "Gesorteerd",
    fr: "Tri\xE9",
    it: "Ordinato",
    es: "Clasificado",
    pl: "Posortowane",
    uk: "\u0412\u0456\u0434\u0441\u043E\u0440\u0442\u043E\u0432\u0430\u043D\u043E",
    "zh-cn": "Sorted"
  },
  showonlyhighlight: {
    en: "Show highlights only",
    de: "Nur Highlights anzeigen",
    ru: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E \u043E\u0441\u043D\u043E\u0432\u043D\u044B\u0435 \u043C\u043E\u043C\u0435\u043D\u0442\u044B",
    pt: "Mostrar apenas os destaques",
    nl: "Alleen hoogtepunten weergeven",
    fr: "Afficher uniquement les points forts",
    it: "Mostra solo i punti salienti",
    es: "Mostrar s\xF3lo lo m\xE1s destacado",
    pl: "Poka\u017C tylko najwa\u017Cniejsze wydarzenia",
    uk: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0442\u0456\u043B\u044C\u043A\u0438 \u043E\u0441\u043D\u043E\u0432\u043D\u0456 \u043C\u043E\u043C\u0435\u043D\u0442\u0438",
    "zh-cn": "Show highlights only"
  },
  "oid-goalgetters": {
    en: "ID goalgetters",
    de: "ID-Goalgetter",
    ru: "\u0426\u0435\u043B\u0435\u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u0438 ID",
    pt: "ID - objectivos",
    nl: "ID goalgetters",
    fr: "ID goalgetters",
    it: "ID obiettivi",
    es: "ID goalgetters",
    pl: "ID goalgetters",
    uk: "\u0406\u0434\u0435\u043D\u0442\u0438\u0444\u0456\u043A\u0443\u0432\u0430\u0442\u0438 \u0446\u0456\u043B\u0435\u0441\u043F\u0440\u044F\u043C\u043E\u0432\u0430\u043D\u0456\u0441\u0442\u044C",
    "zh-cn": "ID goalgetters"
  },
  Sp: {
    en: "MP",
    de: "Sp",
    ru: "\u0418",
    pt: "J",
    nl: "W",
    fr: "MJ",
    it: "PG",
    es: "PJ",
    pl: "M",
    uk: "\u0406",
    "zh-cn": "\u573A"
  },
  Sp_tooltip: {
    en: "Matches played",
    de: "Anzahl gespielter Spiele",
    ru: "\u0421\u044B\u0433\u0440\u0430\u043D\u043D\u044B\u0435 \u043C\u0430\u0442\u0447\u0438",
    pt: "Partidas jogadas",
    nl: "Gespeelde wedstrijden",
    fr: "Matchs jou\xE9s",
    it: "Partite giocate",
    es: "Partidos jugados",
    pl: "Rozegrane mecze",
    uk: "\u0417\u0456\u0433\u0440\u0430\u043D\u0456 \u043C\u0430\u0442\u0447\u0456",
    "zh-cn": "\u5DF2\u8FDB\u884C\u6BD4\u8D5B"
  },
  S: {
    en: "W",
    de: "S",
    ru: "\u0412",
    pt: "V",
    nl: "W",
    fr: "V",
    it: "V",
    es: "G",
    pl: "Z",
    uk: "\u0412",
    "zh-cn": "\u80DC"
  },
  S_tooltip: {
    en: "Wins",
    de: "Siege",
    ru: "\u041F\u043E\u0431\u0435\u0434\u044B",
    pt: "Vit\xF3rias",
    nl: "Overwinningen",
    fr: "Victoires",
    it: "Vittorie",
    es: "Victorias",
    pl: "Zwyci\u0119stwa",
    uk: "\u041F\u0435\u0440\u0435\u043C\u043E\u0433\u0438",
    "zh-cn": "\u80DC\u573A"
  },
  U: {
    en: "D",
    de: "U",
    ru: "\u041D",
    pt: "E",
    nl: "G",
    fr: "N",
    it: "N",
    es: "E",
    pl: "R",
    uk: "\u041D",
    "zh-cn": "\u5E73"
  },
  U_tooltip: {
    en: "Draws",
    de: "Unentschieden",
    ru: "\u041D\u0438\u0447\u044C\u0438",
    pt: "Empates",
    nl: "Gelijkspel",
    fr: "Matchs nuls",
    it: "Pareggi",
    es: "Empates",
    pl: "Remisy",
    uk: "\u041D\u0456\u0447\u0438\u0457",
    "zh-cn": "\u5E73\u5C40"
  },
  N: {
    en: "L",
    de: "N",
    ru: "\u041F",
    pt: "D",
    nl: "V",
    fr: "D",
    it: "P",
    es: "P",
    pl: "P",
    uk: "\u041F",
    "zh-cn": "\u8D1F"
  },
  N_tooltip: {
    en: "Losses",
    de: "Niederlagen",
    ru: "\u041F\u043E\u0440\u0430\u0436\u0435\u043D\u0438\u044F",
    pt: "Derrotas",
    nl: "Verliezen",
    fr: "D\xE9faites",
    it: "Sconfitte",
    es: "Derrotas",
    pl: "Pora\u017Cki",
    uk: "\u041F\u043E\u0440\u0430\u0437\u043A\u0438",
    "zh-cn": "\u8D1F\u573A"
  },
  Tore: {
    en: "Goals",
    de: "Tore",
    ru: "\u041C\u044F\u0447\u0438",
    pt: "Gols",
    nl: "Doelpunten",
    fr: "Buts",
    it: "Gol",
    es: "Goles",
    pl: "Bramki",
    uk: "\u0413\u043E\u043B\u0438",
    "zh-cn": "\u8FDB\u7403"
  },
  Tore_tooltip: {
    en: "Goals for and against",
    de: "Torverh\xE4ltnis",
    ru: "\u0417\u0430\u0431\u0438\u0442\u044B\u0435 \u0438 \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043D\u044B\u0435 \u043C\u044F\u0447\u0438",
    pt: "Gols marcados e sofridos",
    nl: "Doelpunten voor en tegen",
    fr: "Buts pour et contre",
    it: "Gol fatti e subiti",
    es: "Goles a favor y en contra",
    pl: "Bramki zdobyte i stracone",
    uk: "\u0417\u0430\u0431\u0438\u0442\u0456 \u0442\u0430 \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u0456 \u0433\u043E\u043B\u0438",
    "zh-cn": "\u8FDB\u7403\u4E0E\u5931\u7403"
  },
  Punkte: {
    en: "Pts",
    de: "Punkte",
    ru: "\u041E",
    pt: "Pts",
    nl: "Pnt",
    fr: "Pts",
    it: "Pt",
    es: "Pts",
    pl: "Pkt",
    uk: "\u041E",
    "zh-cn": "\u5206"
  },
  Punkte_tooltip: {
    en: "Points",
    de: "Punktestand",
    ru: "\u041E\u0447\u043A\u0438",
    pt: "Pontos",
    nl: "Punten",
    fr: "Points",
    it: "Punti",
    es: "Puntos",
    pl: "Punkty",
    uk: "\u041E\u0447\u043A\u0438",
    "zh-cn": "\u79EF\u5206"
  },
  T: {
    en: "Tr",
    de: "T",
    ru: "\u0424",
    pt: "Fo",
    nl: "Vorm",
    fr: "Forme",
    it: "Forma",
    es: "Forma",
    pl: "Forma",
    uk: "\u0424",
    "zh-cn": "\u72B6\u6001"
  },
  T_tooltip: {
    en: "Trend",
    de: "Trend",
    ru: "\u0424\u043E\u0440\u043C\u0430 \u043A\u043E\u043C\u0430\u043D\u0434\u044B",
    pt: "Forma recente",
    nl: "Huidige vorm",
    fr: "Forme r\xE9cente",
    it: "Forma recente",
    es: "Rendimiento reciente",
    pl: "Aktualna forma",
    uk: "\u041F\u043E\u0442\u043E\u0447\u043D\u0430 \u0444\u043E\u0440\u043C\u0430",
    "zh-cn": "\u8FD1\u671F\u8868\u73B0"
  },
  Diff: {
    en: "GD",
    de: "Diff",
    ru: "\u0420\u041C",
    pt: "SG",
    nl: "DS",
    fr: "Diff",
    it: "Diff",
    es: "DG",
    pl: "RB",
    uk: "\u0420\u041C",
    "zh-cn": "\u51C0"
  },
  Diff_tooltip: {
    en: "Goal difference",
    de: "Tordifferenz",
    ru: "\u0420\u0430\u0437\u043D\u0438\u0446\u0430 \u043C\u044F\u0447\u0435\u0439",
    pt: "Saldo de gols",
    nl: "Doelsaldo",
    fr: "Diff\xE9rence de buts",
    it: "Differenza reti",
    es: "Diferencia de goles",
    pl: "R\xF3\u017Cnica bramek",
    uk: "\u0420\u0456\u0437\u043D\u0438\u0446\u044F \u043C'\u044F\u0447\u0456\u0432",
    "zh-cn": "\u51C0\u80DC\u7403"
  },
  Club: {
    en: "Club",
    de: "Club",
    ru: "\u041A\u043B\u0443\u0431",
    pt: "Clube",
    nl: "Club",
    fr: "Club",
    it: "Club",
    es: "Club",
    pl: "Klub",
    uk: "\u041A\u043B\u0443\u0431",
    "zh-cn": "\u7403\u961F"
  },
  Club_tooltip: {
    en: "Team name",
    de: "Mannschaft",
    ru: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043A\u043E\u043C\u0430\u043D\u0434\u044B",
    pt: "Nome da equipe",
    nl: "Teamnaam",
    fr: "Nom de l'\xE9quipe",
    it: "Nome della squadra",
    es: "Nombre del equipo",
    pl: "Nazwa dru\u017Cyny",
    uk: "\u041D\u0430\u0437\u0432\u0430 \u043A\u043E\u043C\u0430\u043D\u0434\u0438",
    "zh-cn": "\u7403\u961F\u540D\u79F0"
  },
  Name: {
    en: "Player",
    de: "Name",
    ru: "\u0418\u0433\u0440\u043E\u043A",
    pt: "Jogador",
    nl: "Speler",
    fr: "Joueur",
    it: "Giocatore",
    es: "Jugador",
    pl: "Zawodnik",
    uk: "\u0413\u0440\u0430\u0432\u0435\u0446\u044C",
    "zh-cn": "\u7403\u5458"
  },
  Name_tooltip: {
    en: "Player name",
    de: "Spielername",
    ru: "\u0418\u043C\u044F \u0438\u0433\u0440\u043E\u043A\u0430",
    pt: "Nome do jogador",
    nl: "Naam van de speler",
    fr: "Nom du joueur",
    it: "Nome del giocatore",
    es: "Nombre del jugador",
    pl: "Imi\u0119 zawodnika",
    uk: "\u0406\u043C'\u044F \u0433\u0440\u0430\u0432\u0446\u044F",
    "zh-cn": "\u7403\u5458\u59D3\u540D"
  }
};

// src-webcomponents/table.js
var style = `
iob-openligadb-table { display:block; box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden; color:inherit; font:inherit }
iob-openligadb-table .scroll { box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:auto }
iob-openligadb-table .oldb-tt { border-collapse:collapse; color:inherit; font:inherit; width:max-content }
iob-openligadb-table .oldb-tt th, iob-openligadb-table .oldb-tt td { white-space:nowrap; padding:2px 5px }
iob-openligadb-table .oldb-center { text-align:center }
iob-openligadb-table .oldb-clubheader { text-align:left }
iob-openligadb-table .oldb-icon { display:block; margin:auto; object-fit:contain }
`;
var modes = /* @__PURE__ */ new Set(["1total", "2home", "3away", "4round1", "5round2"]);
var defaultTrendIcons = {
  up: new URL("./trend_up.png", import.meta.url).href,
  down: new URL("./trend_dn.png", import.meta.url).href,
  stable: new URL("./trend_st.png", import.meta.url).href
};
function trendImageSources(value, defaultImage) {
  if (typeof value !== "string" || !value.trim()) {
    return [defaultImage];
  }
  const input = value.trim();
  if (/^https?:\/\//i.test(input) || /^data:image\//i.test(input)) {
    return [input, defaultImage];
  }
  if (/^(?:<\?xml[\s\S]*?\?>\s*)?<svg[\s>]/i.test(input)) {
    return [`data:image/svg+xml;charset=utf-8,${encodeURIComponent(input)}`, defaultImage];
  }
  const base64 = input.replace(/\s+/g, "");
  if (base64.length >= 32 && /^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    try {
      const header = atob(base64.slice(0, Math.min(128, base64.length) & ~3));
      const mime = header.startsWith("\x89PNG") ? "image/png" : header.startsWith("\xFF\xD8\xFF") ? "image/jpeg" : header.startsWith("GIF8") ? "image/gif" : header.startsWith("RIFF") && header.slice(8, 12) === "WEBP" ? "image/webp" : header.startsWith("BM") ? "image/bmp" : /^\s*(?:<\?xml[\s\S]*?\?>\s*)?<svg[\s>]/i.test(header) ? "image/svg+xml" : null;
      if (mime) {
        return [`data:${mime};base64,${base64}`, defaultImage];
      }
    } catch {
    }
  }
  const path = input.replaceAll("\\", "/").replace(/^\/+/, "").replace(/^(?:iobroker-data\/)?files\//i, "");
  const parts = path.split("/");
  if (!path || parts.some((part) => part === ".." || part === ".")) {
    return [defaultImage];
  }
  const encoded = parts.map(encodeURIComponent).join("/");
  return [`/${encoded}`, `/webfs/${encoded}`, defaultImage];
}
function resultOf(results) {
  return Array.isArray(results) ? results.reduce((best, item) => item?.resultTypeID > (best.resultTypeID || 0) ? item : best, {}) : {};
}
function filtersOf(value) {
  return String(value || "").split(";").map((part) => {
    const match = /^(.*?)\[(.*?)\]$/.exec(part.trim());
    return { name: (match ? match[1] : part).trim(), className: match ? match[2].trim() : "" };
  }).filter((item) => item.name);
}
function isMatch(name, filters) {
  return filters.some((item) => name.toLowerCase().includes(item.name.toLowerCase()));
}
function sortTeams(teams) {
  return [...teams.values()].sort((a, b) => b.points - a.points || b.goalDiff - a.goalDiff);
}
function makeTeam(source) {
  return {
    name: source.teamName,
    shortName: source.shortName || source.teamName,
    icon: source.teamIconUrl || "",
    matches: 0,
    won: 0,
    draw: 0,
    lost: 0,
    goals: 0,
    opponentGoals: 0,
    goalDiff: 0,
    points: 0,
    rank: 0,
    previousRank: null
  };
}
function recordResult(team, goals, opponentGoals) {
  team.matches++;
  team.goals += goals;
  team.opponentGoals += opponentGoals;
  team.goalDiff = team.goals - team.opponentGoals;
  if (goals > opponentGoals) {
    team.won++;
    team.points += 3;
  } else if (goals === opponentGoals) {
    team.draw++;
    team.points++;
  } else {
    team.lost++;
  }
}
function calculateTable(matches, mode, displayDay, lastGameCount) {
  const teams = /* @__PURE__ */ new Map();
  const valid = matches.filter(
    (match) => match?.team1?.teamName && match?.team2?.teamName && Number.isFinite(Number(match?.group?.groupOrderID))
  );
  for (const match of valid) {
    for (const side of ["team1", "team2"]) {
      if (!teams.has(match[side].teamName)) {
        teams.set(match[side].teamName, makeTeam(match[side]));
      }
    }
  }
  const maxDay = Math.max(0, ...valid.map((match) => Number(match.group.groupOrderID)));
  const selected = valid.filter((match) => {
    const day = Number(match.group.groupOrderID);
    return day <= displayDay && day > displayDay - lastGameCount && (mode !== "4round1" || day <= maxDay / 2) && (mode !== "5round2" || day > maxDay / 2);
  }).sort((a, b) => Number(a.group.groupOrderID) - Number(b.group.groupOrderID));
  let activeDay = null;
  let previousRanks = null;
  for (const match of selected) {
    const day = Number(match.group.groupOrderID);
    if (activeDay !== null && day !== activeDay) {
      previousRanks = new Map(sortTeams(teams).map((team, index) => [team.name, index + 1]));
    }
    activeDay = day;
    const result = resultOf(match.matchResults);
    if (result.pointsTeam1 == null || result.pointsTeam2 == null) {
      continue;
    }
    const firstGoals = Number(result.pointsTeam1);
    const secondGoals = Number(result.pointsTeam2);
    if (!Number.isFinite(firstGoals) || !Number.isFinite(secondGoals)) {
      continue;
    }
    if (mode !== "3away") {
      recordResult(teams.get(match.team1.teamName), firstGoals, secondGoals);
    }
    if (mode !== "2home") {
      recordResult(teams.get(match.team2.teamName), secondGoals, firstGoals);
    }
  }
  return sortTeams(teams).map((team, index) => ({
    ...team,
    rank: index + 1,
    previousRank: previousRanks?.get(team.name) ?? null
  }));
}
function addCell(row, tag, value, className = "", title = "") {
  const cell = document.createElement(tag);
  cell.className = className;
  cell.textContent = String(value);
  if (title) {
    cell.title = title;
  }
  row.append(cell);
  return cell;
}
function addImage(cell, sources, alt, maxIcon) {
  const remaining = Array.isArray(sources) ? [...sources] : [sources];
  if (!remaining[0]) {
    return;
  }
  const image = document.createElement("img");
  image.className = "oldb-icon";
  image.src = remaining.shift();
  image.addEventListener("error", () => {
    if (remaining.length) {
      image.src = remaining.shift();
    }
  });
  image.alt = alt;
  image.style.maxWidth = `${maxIcon}px`;
  image.style.maxHeight = `${maxIcon}px`;
  cell.append(image);
}
var TableElement = class extends IobWebComponent {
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
    return [settings.allMatches, settings.currentGameDay, settings.modeBinding];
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
    const boundMode = this.states[settings.modeBinding]?.val;
    const mode = [boundMode, settings.mode].find((value) => modes.has(value)) || "1total";
    const currentDay = Math.trunc(Number(this.states[settings.currentGameDay]?.val) || 1);
    const displayDay = Math.trunc(Number(settings.showGameDay) || currentDay);
    const lastGameCount = Math.max(1, Math.trunc(Number(settings.lastGameCount) || displayDay));
    const teams = calculateTable(matches, mode, displayDay, lastGameCount);
    const maxIcon = Math.max(0, Math.min(200, Number(settings.maxIcon) || 25));
    const marked = filtersOf(settings.highlight);
    const filtered = filtersOf(settings.filter);
    const translate = (key) => translations_default[key]?.[this.systemLang] || translations_default[key]?.en || key;
    const table = document.createElement("table");
    table.className = "oldb-tt";
    const header = table.createTHead().insertRow();
    addCell(header, "th", "#", "oldb-center oldb-rank");
    const club = addCell(header, "th", translate("Club"), "oldb-clubheader", translate("Club_tooltip"));
    club.colSpan = settings.onlyLogo ? 1 : 2;
    for (const [label, className] of [
      ["Sp", "oldb-games"],
      ["S", "oldb-won"],
      ["U", "oldb-draw"],
      ["N", "oldb-lost"],
      ["Tore", "oldb-goals"],
      ["Diff", "oldb-goaldiff"],
      ["Punkte", "oldb-points"]
    ]) {
      addCell(header, "th", translate(label), `oldb-center ${className}`, translate(`${label}_tooltip`));
    }
    if (settings.showTrend) {
      addCell(header, "th", translate("T"), "oldb-center oldb-trend", translate("T_tooltip"));
    }
    const body = table.createTBody();
    for (const team of teams) {
      const name = settings.shortName ? team.shortName : team.name;
      if (filtered.length && !isMatch(team.name, filtered) && !isMatch(team.shortName, filtered)) {
        continue;
      }
      const row = body.insertRow();
      addCell(row, "td", team.rank, "oldb-center oldb-rank");
      addImage(addCell(row, "td", "", "oldb-center"), team.icon, team.name, maxIcon);
      if (!settings.onlyLogo) {
        const cell = addCell(row, "td", "", "oldb-teamname oldb-full");
        const highlight = marked.find((item) => name.toLowerCase().includes(item.name.toLowerCase()));
        if (highlight) {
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
      for (const [value, className] of [
        [team.matches, "oldb-games"],
        [team.won, "oldb-won"],
        [team.draw, "oldb-draw"],
        [team.lost, "oldb-lost"],
        [`${team.goals}:${team.opponentGoals}`, "oldb-goals"],
        [team.goalDiff, "oldb-goaldiff"]
      ]) {
        addCell(row, "td", value, `oldb-center ${className}`);
      }
      const points = addCell(row, "td", "", "oldb-center oldb-points");
      const strong = document.createElement("strong");
      strong.textContent = String(team.points);
      points.append(strong);
      if (settings.showTrend) {
        const trend = addCell(row, "td", "", "oldb-center oldb-trend");
        const icon = team.previousRank === null ? "" : team.rank < team.previousRank ? "up" : team.rank > team.previousRank ? "down" : "stable";
        const sources = icon === "up" ? trendImageSources(settings.iconUp, defaultTrendIcons.up) : icon === "down" ? trendImageSources(settings.iconDown, defaultTrendIcons.down) : icon === "stable" ? trendImageSources(settings.iconStable, defaultTrendIcons.stable) : "";
        addImage(trend, sources, icon, maxIcon);
      }
    }
    this.scroll.replaceChildren(table);
  }
};
defineWebComponent("iob-openligadb-table", TableElement);
