/* US06 Search for a student */
(function () {
  let keyword = "";

  function render(container) {
    container.innerHTML = `
      <section class="card">
        <h2>Search student</h2>
        <form onsubmit="return false">
          <label>ID or name <input id="q" value="${App.esc(keyword)}" placeholder="Type to search..." autofocus></label>
        </form>
        <div id="results"></div>
      </section>`;
    const input = container.querySelector("#q");
    input.addEventListener("input", () => { keyword = input.value; show(container); });
    show(container);
  }

  function show(container) {
    const out = container.querySelector("#results");
    const k = keyword.trim().toLowerCase();
    if (!k) { out.innerHTML = ""; return; }
    const found = Object.entries(App.data.students).filter(([id, s]) =>
      id.toLowerCase().includes(k) || s.name.toLowerCase().includes(k));
    out.innerHTML = found.length
      ? `<table><thead><tr><th>ID</th><th>Name</th><th>Email</th></tr></thead><tbody>${
          found.map(([id, s]) => `<tr><td>${App.esc(id)}</td><td>${App.esc(s.name)}</td><td>${App.esc(s.email)}</td></tr>`).join("")
        }</tbody></table>`
      : '<p class="empty">No student found.</p>';
  }

  App.register("search", "Search", render, 4);
})();
