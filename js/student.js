/* US01 Add student, US02 Modify student, delete, list */
(function () {
  let editingId = null;

  function addStudent(id, name, email) {
    if (!id || !name) return App.toast("ID and name are required.", "error");
    if (!/^\S+@\S+\.\S+$/.test(email)) return App.toast("Invalid email.", "error");
    if (App.data.students[id]) return App.toast("This student ID already exists.", "error");
    App.data.students[id] = { name, email };
    App.save();
    App.toast("Student added.");
  }

  function modifyStudent(id, name, email) {
    if (!name) return App.toast("Name is required.", "error");
    if (!/^\S+@\S+\.\S+$/.test(email)) return App.toast("Invalid email.", "error");
    App.data.students[id] = { name, email };
    App.save();
    App.toast("Student updated.");
  }

  function deleteStudent(id) {
    delete App.data.students[id];
    App.data.grades = App.data.grades.filter(g => g.studentId !== id);
    App.save();
    App.toast("Student deleted.");
  }

  function render(container) {
    const s = editingId ? App.data.students[editingId] : null;
    const rows = Object.entries(App.data.students).map(([id, st]) => `
      <tr>
        <td>${App.esc(id)}</td><td>${App.esc(st.name)}</td><td>${App.esc(st.email)}</td>
        <td class="actions">
          <button class="btn small" data-edit="${App.esc(id)}">Edit</button>
          <button class="btn small danger" data-del="${App.esc(id)}">Delete</button>
        </td>
      </tr>`).join("");

    container.innerHTML = `
      <section class="card">
        <h2>${s ? "Modify student" : "Add student"}</h2>
        <form id="student-form">
          <label>ID <input name="id" value="${s ? App.esc(editingId) : ""}" ${s ? "readonly" : ""} required></label>
          <label>Name <input name="name" value="${s ? App.esc(s.name) : ""}" required></label>
          <label>Email <input name="email" value="${s ? App.esc(s.email) : ""}" required></label>
          <button class="btn" type="submit">${s ? "Update" : "Add"}</button>
          ${s ? '<button class="btn secondary" type="button" id="cancel">Cancel</button>' : ""}
        </form>
      </section>
      <section class="card">
        <h2>Students (${Object.keys(App.data.students).length})</h2>
        ${rows ? `<table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
               : '<p class="empty">No students yet.</p>'}
      </section>`;

    container.querySelector("#student-form").addEventListener("submit", e => {
      e.preventDefault();
      const f = e.target;
      const id = f.elements.id.value.trim(), name = f.elements.name.value.trim(), email = f.elements.email.value.trim();
      if (editingId) { modifyStudent(editingId, name, email); editingId = null; }
      else addStudent(id, name, email);
      App.refresh();
    });
    const cancel = container.querySelector("#cancel");
    if (cancel) cancel.addEventListener("click", () => { editingId = null; App.refresh(); });
    container.querySelectorAll("[data-edit]").forEach(b =>
      b.addEventListener("click", () => { editingId = b.dataset.edit; App.refresh(); }));
    container.querySelectorAll("[data-del]").forEach(b =>
      b.addEventListener("click", () => {
        if (confirm("Delete this student and their grades?")) { deleteStudent(b.dataset.del); App.refresh(); }
      }));
  }

  App.register("students", "Students", render, 1);
})();
