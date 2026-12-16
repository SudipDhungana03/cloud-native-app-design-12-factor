const $ = selector => document.querySelector(selector);
const rows = $("#studentRows"), loading = $("#loadingState"), empty = $("#emptyState");
const dialog = $("#studentDialog"), form = $("#studentForm"), deleteDialog = $("#deleteDialog");
let students = [], deletingId = null, toastTimer;
const palettes = [["#eaf2ff", "#5d85cb"], ["#f1edff", "#7665ce"], ["#e9f7f1", "#4d9b78"], ["#fff1e9", "#c77b54"], ["#fff4dc", "#b58c38"], ["#fcecf2", "#c1668a"]];
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]); }
function initials(name) { return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase(); }
function showToast(message) { const toast = $("#toast"); toast.textContent = message; toast.classList.add("visible"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800); }
async function api(url, options = {}) {
  const response = await fetch(`${window.STUDENT_API_BASE || ""}${url}`, { ...options, headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers } });
  if (!response.ok) { let message = "Something went wrong. Please try again."; try { message = (await response.json()).error || message; } catch {} throw new Error(message); }
  return response.status === 204 ? null : response.json();
}
function renderStudents() {
  loading.classList.add("hidden");
  if (!students.length) {
    rows.innerHTML = ""; empty.classList.remove("hidden");
    const filtered = $("#searchInput").value || $("#courseFilter").value;
    $("#emptyTitle").textContent = filtered ? "No matching students" : "No students yet";
    $("#emptyText").textContent = filtered ? "Try another search or course filter." : "Add your first student to get started.";
    $("#emptyAddButton").classList.toggle("hidden", Boolean(filtered));
    $("#resultCount").textContent = "Showing 0 students"; return;
  }
  empty.classList.add("hidden");
  rows.innerHTML = students.map((student, index) => {
    const [bg, fg] = palettes[index % palettes.length];
    const date = new Date(student.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    const progress = Math.round((student.semester / 12) * 100);
    return `<tr><td><div class="student-cell"><div class="student-avatar" style="background:${bg};color:${fg}">${escapeHtml(initials(student.full_name))}</div><div><div class="student-name">${escapeHtml(student.full_name)}</div><div class="student-email">${escapeHtml(student.email)}</div></div></div></td><td><span class="course-badge">${escapeHtml(student.course)}</span></td><td><div class="semester-progress"><span class="semester-label">Semester ${student.semester}</span><span class="progress-track"><span class="progress-fill" style="display:block;width:${progress}%"></span></span></div></td><td><span class="date-label">${escapeHtml(date)}</span></td><td><div class="row-actions"><button class="action-button" data-edit="${student.id}" aria-label="Edit ${escapeHtml(student.full_name)}" title="Edit">✎</button><button class="action-button delete" data-delete="${student.id}" aria-label="Delete ${escapeHtml(student.full_name)}" title="Delete">⌫</button></div></td></tr>`;
  }).join("");
  $("#resultCount").textContent = `Showing ${students.length} student${students.length === 1 ? "" : "s"}`;
}
async function loadStats() {
  try {
    const [stats, data] = await Promise.all([api("/api/stats"), api("/api/students")]);
    $("#totalStudents").textContent = stats.total_students.toLocaleString();
    $("#totalCourses").textContent = stats.total_courses.toLocaleString();
    const avg = data.length ? data.reduce((sum, student) => sum + student.semester, 0) / data.length : 0;
    $("#averageSemester").textContent = data.length ? avg.toFixed(1) : "—";
  } catch { $("#totalStudents").textContent = "—"; $("#totalCourses").textContent = "—"; $("#averageSemester").textContent = "—"; }
}
async function loadStudents() {
  loading.classList.remove("hidden"); empty.classList.add("hidden"); rows.innerHTML = "";
  const params = new URLSearchParams();
  if ($("#searchInput").value.trim()) params.set("search", $("#searchInput").value.trim());
  if ($("#courseFilter").value) params.set("course", $("#courseFilter").value);
  try { students = await api(`/api/students?${params}`); renderStudents(); }
  catch (error) { loading.classList.add("hidden"); empty.classList.remove("hidden"); $("#emptyTitle").textContent = "Could not load students"; $("#emptyText").textContent = error.message; $("#emptyAddButton").classList.add("hidden"); }
}
async function loadCourses() {
  try {
    const courses = await api("/api/courses"), select = $("#courseFilter"), selected = select.value;
    select.innerHTML = '<option value="">All courses</option>' + courses.map(course => `<option value="${escapeHtml(course)}">${escapeHtml(course)}</option>`).join("");
    select.value = courses.includes(selected) ? selected : "";
  } catch {}
}
async function refresh() { await Promise.all([loadStudents(), loadStats(), loadCourses()]); }
function openForm(student) {
  form.reset(); $("#formError").textContent = ""; $("#studentId").value = student?.id || "";
  $("#dialogTitle").textContent = student ? "Edit student" : "Add student";
  $("#saveButton").textContent = student ? "Save changes" : "Save student";
  if (student) { $("#fullName").value = student.full_name; $("#email").value = student.email; $("#course").value = student.course; $("#semester").value = student.semester; }
  dialog.showModal(); setTimeout(() => $("#fullName").focus(), 50);
}
["#addStudentTop", "#addStudentButton", "#emptyAddButton"].forEach(selector => $(selector).addEventListener("click", () => openForm()));
$("#closeDialog").addEventListener("click", () => dialog.close()); $("#cancelDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
let searchTimer;
$("#searchInput").addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadStudents, 220); });
$("#courseFilter").addEventListener("change", loadStudents);
rows.addEventListener("click", event => {
  const edit = event.target.closest("[data-edit]"), remove = event.target.closest("[data-delete]");
  if (edit) { const student = students.find(item => item.id === Number(edit.dataset.edit)); if (student) openForm(student); }
  if (remove) { deletingId = Number(remove.dataset.delete); deleteDialog.showModal(); }
});
$("#cancelDelete").addEventListener("click", () => deleteDialog.close());
$("#confirmDelete").addEventListener("click", async () => {
  if (!deletingId) return;
  try { await api(`/api/students/${deletingId}`, { method: "DELETE" }); deleteDialog.close(); showToast("Student removed from the directory"); await refresh(); }
  catch (error) { deleteDialog.close(); showToast(error.message); }
  deletingId = null;
});
form.addEventListener("submit", async event => {
  event.preventDefault(); $("#formError").textContent = "";
  const id = $("#studentId").value;
  const payload = Object.fromEntries(new FormData(form).entries()); payload.semester = Number(payload.semester); delete payload.studentId;
  const button = $("#saveButton"); button.disabled = true; button.textContent = "Saving…";
  try {
    await api(id ? `/api/students/${id}` : "/api/students", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
    dialog.close(); showToast(id ? "Student details updated" : "Student added to the directory"); await refresh();
  } catch (error) { $("#formError").textContent = error.message; }
  finally { button.disabled = false; button.textContent = id ? "Save changes" : "Save student"; }
});
document.addEventListener("keydown", event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); $("#searchInput").focus(); } });
api("/api/config").then(config => { $("#welcomeMessage").textContent = config.message; }).catch(() => {});
refresh();
