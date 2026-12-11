/* US05 Manage courses */
(function () {
  let editingCode = null;

  function render(container) {
    const c = editingCode ? App.data.courses[editingCode] : null;
    const rows = Object.entries(App.data.courses).map(([code, co]) => `
      <tr>
        <td>${App.esc(code)}</td><td>${App.esc(co.title)}</td>
        <td class="actions">
          <button class="btn small" data-edit="${App.esc(code)}">Edit</button>
          <button class="btn small danger" data-del="${App.esc(code)}">Delete</button>
        </td>
      </tr>`).join("");

    container.innerHTML = `
      <section class="card">
        <h2>${c ? "Modify course" : "Add course"}</h2>
        <form id="course-form">
          <label>Code <input name="code" value="${c ? App.esc(editingCode) : ""}" ${c ? "readonly" : ""} required></label>
          <label>Title <input name="title" value="${c ? App.esc(c.title) : ""}" required></label>
          <button class="btn" type="submit">${c ? "Update" : "Add"}</button>
          ${c ? '<button class="btn secondary" type="button" id="cancel">Cancel</button>' : ""}
        </form>
      </section>
      <section class="card">
        <h2>Courses (${Object.keys(App.data.courses).length})</h2>
        ${rows ? `<table><thead><tr><th>Code</th><th>Title</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
               : '<p class="empty">No courses yet.</p>'}
      </section>`;

    container.querySelector("#course-form").addEventListener("submit", e => {
      e.preventDefault();
      const code = e.target.elements.code.value.trim(), title = e.target.elements.title.value.trim();
      if (!code || !title) return App.toast("Code and title are required.", "error");
      if (!editingCode && App.data.courses[code]) return App.toast("This course code already exists.", "error");
      App.data.courses[code] = { title };
      App.save();
      App.toast(editingCode ? "Course updated." : "Course added.");
      editingCode = null;
      App.refresh();
    });
    const cancel = container.querySelector("#cancel");
    if (cancel) cancel.addEventListener("click", () => { editingCode = null; App.refresh(); });
    container.querySelectorAll("[data-edit]").forEach(b =>
      b.addEventListener("click", () => { editingCode = b.dataset.edit; App.refresh(); }));
    container.querySelectorAll("[data-del]").forEach(b =>
      b.addEventListener("click", () => {
        if (!confirm("Delete this course and its grades?")) return;
        delete App.data.courses[b.dataset.del];
        App.data.grades = App.data.grades.filter(g => g.courseCode !== b.dataset.del);
        App.save();
        App.toast("Course deleted.");
        App.refresh();
      }));
  }

  App.register("courses", "Courses", render, 2);
})();
