/* Core: storage, panel registry, notifications */
const App = {
  KEY: "sms-data",
  data: { students: {}, courses: {}, grades: [] },
  panels: [],
  current: null,

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (raw) this.data = JSON.parse(raw);
    } catch (e) { console.error("Load error", e); }
  },

  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); }
    catch (e) { console.error("Save error", e); }
  },

  // Each feature registers a panel (tab)
  register(id, title, render, order = 99) {
    this.panels.push({ id, title, render, order });
  },

  esc(text) {
    const d = document.createElement("div");
    d.textContent = String(text);
    return d.innerHTML;
  },

  toast(message, type = "ok") {
    const t = document.getElementById("toast");
    t.textContent = message;
    t.className = "show " + type;
    clearTimeout(this._timer);
    this._timer = setTimeout(() => (t.className = ""), 2500);
  },

  show(id) {
    this.current = id;
    const panel = this.panels.find(p => p.id === id);
    document.querySelectorAll("#nav button").forEach(b =>
      b.classList.toggle("active", b.dataset.id === id));
    const container = document.getElementById("panel");
    container.innerHTML = "";
    if (panel) panel.render(container);
  },

  refresh() { this.show(this.current); },

  start() {
    this.load();
    this.panels.sort((a, b) => a.order - b.order);
    const nav = document.getElementById("nav");
    nav.innerHTML = "";
    this.panels.forEach(p => {
      const b = document.createElement("button");
      b.textContent = p.title;
      b.dataset.id = p.id;
      b.addEventListener("click", () => this.show(p.id));
      nav.appendChild(b);
    });
    if (this.panels.length) this.show(this.panels[0].id);
  }
};
