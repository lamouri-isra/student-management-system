/* US03 Add grades, US04 View grades */
(function () {
  let viewedStudent = "";

  function options(obj, label) {
    return Object.entries(obj)
      .map(([k, v]) => `<option value="${App.esc(k)}">${App.esc(k)} - ${App.esc(v[label])}</option>`)
      .join("");
  }

  function render(container) {
    const hasData = Object.keys(App.data.students).length && Object.keys(App.data.courses).length;

    container.innerHTML = `
      <section class="card">
        <h2>Add grade</h2>
        ${hasData ? `
        <form id="grade-form">
          <label>Student <select name="student" required>${options(App.data.students, "name")}</select></label>
          <label>Course <select name="course" required>${options(App.data.courses, "title")}</select></label>
          <label>Grade (0-20) <input name="value" type="number" min="0" max="20" step="0.25" required></label>
          <button class="btn" type="submit">Add</button>
        </form>` : '<p class="empty">Add at least one student and one course first.</p>'}
      </section>
      <section class="card">
        <h2>View grades</h2>
        <form id="view-form">
          <label>Student
            <select name="student"><option value="">-- choose --</option>${options(App.data.students, "name")}</select>
          </label>
        </form>
        <div id="grades-result"></div>
      </section>`;

    const gf = container.querySelector("#grade-form");
    if (gf) gf.addEventListener("submit", e => {
      e.preventDefault();
      const value = parseFloat(gf.elements.value.value);
      if (isNaN(value) || value < 0 || value > 20) return App.toast("Grade must be between 0 and 20.", "error");
      App.data.grades.push({ studentId: gf.elements.student.value, courseCode: gf.elements.course.value, value });
      App.save();
      App.toast("Grade added.");
      viewedStudent = gf.elements.student.value;
      App.refresh();
    });

    const sel = container.querySelector("#view-form select");
    sel.value = viewedStudent;
    sel.addEventListener("change", () => { viewedStudent = sel.value; showGrades(container); });
    showGrades(container);
  }

  function showGrades(container) {
    const out = container.querySelector("#grades-result");
    if (!viewedStudent || !App.data.students[viewedStudent]) { out.innerHTML = ""; return; }
    const grades = App.data.grades.filter(g => g.studentId === viewedStudent);
    if (!grades.length) { out.innerHTML = '<p class="empty">No grades for this student.</p>'; return; }
    const rows = grades.map(g => {
      const course = App.data.courses[g.courseCode];
      return `<tr><td>${App.esc(course ? course.title : g.courseCode)}</td><td>${g.value}</td></tr>`;
    }).join("");
    const avg = grades.reduce((s, g) => s + g.value, 0) / grades.length;
    out.innerHTML = `
      <table><thead><tr><th>Course</th><th>Grade</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="average">Average: ${avg.toFixed(2)} / 20</p>`;
  }

  App.register("grades", "Grades", render, 3);
})();
