// ---------- Setup ----------
let API = "";
let HEADERS = {};
let categories = [];

const $ = (id) => document.getElementById(id);

function showMessage(text) { $("message").textContent = text || ""; }

async function request(path, options = {}) {
  const response = await fetch(API + path, { headers: HEADERS, ...options });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error("Request failed (" + response.status + "): " + detail);
  }
  return response.status === 204 ? null : response.text().then((t) => (t ? JSON.parse(t) : null));
}

async function init() {
  try {
    const config = await (await fetch("config.json")).json();
    API = config.supabaseUrl + "/rest/v1";
    HEADERS = {
      apikey: config.supabaseKey,
      Authorization: "Bearer " + config.supabaseKey,
      "Content-Type": "application/json"
    };
    await loadCategories();
    await loadTasks();
  } catch (err) {
    showMessage("Could not start the app. " + err.message);
  }
}

// ---------- Categories ----------
// GET /categories?select=*
async function loadCategories() {
  categories = await request("/categories?select=*&order=id");
  fillCategorySelect($("taskCategory"), "No category", "");
  fillCategorySelect($("filterCategory"), "All categories", "");
}

function fillCategorySelect(select, firstLabel, firstValue) {
  const current = select.value;
  select.innerHTML = "";
  select.add(new Option(firstLabel, firstValue));
  categories.forEach((c) => select.add(new Option(c.name, c.id)));
  select.value = current;
}

// POST /categories
async function createCategory(name) {
  await request("/categories", { method: "POST", body: JSON.stringify({ name }) });
}

$("categoryForm").addEventListener("submit", async () => {
  const name = $("categoryName").value.trim();
  if (!name) return;
  try {
    await createCategory(name);
    $("categoryName").value = "";
    showMessage("");
    await loadCategories();
    await loadTasks();
  } catch (err) { showMessage(err.message); }
});

// ---------- Tasks ----------
// GET /tasks?select=*,categories(name) with optional filters
async function loadTasks() {
  let path = "/tasks?select=*,categories(name)&order=id";
  const cat = $("filterCategory").value;
  const status = $("filterStatus").value;
  if (cat) path += "&category_id=eq." + cat;         // GET /tasks?category_id=eq.1
  if (status) path += "&completed=eq." + status;     // GET /tasks?completed=eq.false
  try {
    renderTasks(await request(path));
    showMessage("");
  } catch (err) { showMessage(err.message); }
}

function renderTasks(tasks) {
  const list = $("taskList");
  list.innerHTML = "";
  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No tasks match. Add one above or change the filters.";
    list.appendChild(empty);
    return;
  }
  tasks.forEach((task) => list.appendChild(taskRow(task)));
}

function taskRow(task) {
  const li = document.createElement("li");
  li.className = "task" + (task.completed ? " done" : "");

  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = task.completed;
  check.setAttribute("aria-label", "Mark \"" + task.title + "\" as completed");
  check.addEventListener("change", () => updateTask(task.id, { completed: check.checked }));

  const body = document.createElement("div");
  body.className = "body";
  const title = document.createElement("div");
  title.className = "title";
  title.textContent = task.title;
  body.appendChild(title);
  if (task.description) {
    const d = document.createElement("div");
    d.className = "desc";
    d.textContent = task.description;
    body.appendChild(d);
  }
  const badge = document.createElement("span");
  const catName = task.categories ? task.categories.name : null;
  badge.className = "badge" + (catName ? "" : " none");
  badge.textContent = catName || "No category";
  body.appendChild(badge);

  const tools = document.createElement("div");
  tools.className = "tools";
  const move = document.createElement("select");
  move.setAttribute("aria-label", "Change category");
  move.add(new Option("No category", ""));
  categories.forEach((c) => move.add(new Option(c.name, c.id)));
  move.value = task.category_id ?? "";
  move.addEventListener("change", () =>
    updateTask(task.id, { category_id: move.value === "" ? null : Number(move.value) }));

  const btns = document.createElement("div");
  btns.className = "btns";
  const edit = document.createElement("button");
  edit.className = "secondary";
  edit.textContent = "Edit";
  edit.addEventListener("click", () => startEdit(task));
  const del = document.createElement("button");
  del.className = "danger";
  del.textContent = "Delete";
  del.addEventListener("click", () => deleteTask(task.id));
  btns.append(edit, del);
  tools.append(move, btns);

  li.append(check, body, tools);
  return li;
}

// POST /tasks
async function createTask(task) {
  await request("/tasks", { method: "POST", body: JSON.stringify(task) });
}

// PATCH /tasks?id=eq.1
async function updateTask(id, changes) {
  try {
    await request("/tasks?id=eq." + id, { method: "PATCH", body: JSON.stringify(changes) });
    await loadTasks();
  } catch (err) { showMessage(err.message); }
}

// DELETE /tasks?id=eq.1
async function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  try {
    await request("/tasks?id=eq." + id, { method: "DELETE" });
    await loadTasks();
  } catch (err) { showMessage(err.message); }
}

// ---------- Add / edit form ----------
function startEdit(task) {
  $("taskId").value = task.id;
  $("taskTitle").value = task.title;
  $("taskDescription").value = task.description || "";
  $("taskCategory").value = task.category_id ?? "";
  $("formTitle").textContent = "Edit task";
  $("saveBtn").textContent = "Save changes";
  $("cancelBtn").hidden = false;
  $("taskTitle").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  $("taskForm").reset();
  $("taskId").value = "";
  $("formTitle").textContent = "Add a task";
  $("saveBtn").textContent = "Add task";
  $("cancelBtn").hidden = true;
}

$("cancelBtn").addEventListener("click", resetForm);

$("taskForm").addEventListener("submit", async () => {
  const title = $("taskTitle").value.trim();
  if (!title) return;
  const data = {
    title,
    description: $("taskDescription").value.trim() || null,
    category_id: $("taskCategory").value === "" ? null : Number($("taskCategory").value)
  };
  try {
    if ($("taskId").value) {
      await request("/tasks?id=eq." + $("taskId").value, { method: "PATCH", body: JSON.stringify(data) });
    } else {
      await createTask(data);
    }
    resetForm();
    await loadTasks();
  } catch (err) { showMessage(err.message); }
});

$("filterCategory").addEventListener("change", loadTasks);
$("filterStatus").addEventListener("change", loadTasks);

init();
