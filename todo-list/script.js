const STORAGE_KEY = "taskflow_tasks_v1";
const THEME_KEY = "taskflow_theme_v1";

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const taskDialog = document.getElementById("taskDialog");
const taskForm = document.getElementById("taskForm");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

let tasks = loadTasks();
let currentFilter = "all";
let editingTaskId = null;
let toastTimer;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function makeId() {
  return (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric"
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function render() {
  const completed = tasks.filter(task => task.completed).length;
  const active = tasks.length - completed;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  document.getElementById("totalStat").textContent = tasks.length;
  document.getElementById("activeStat").textContent = active;
  document.getElementById("completedStat").textContent = completed;
  document.getElementById("allCount").textContent = tasks.length;
  document.getElementById("activeCount").textContent = active;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("progressPercent").textContent = `${percent}%`;
  document.getElementById("progressFill").style.width = `${percent}%`;
  document.getElementById("progressMessage").textContent =
    tasks.length === 0 ? "A fresh start awaits." :
    percent === 100 ? "Everything is complete. Amazing!" : "Keep going, you're making progress.";

  const heading = { all: "All tasks", active: "In progress", completed: "Completed" };
  document.getElementById("listHeading").textContent = heading[currentFilter];

  const query = searchInput.value.trim().toLowerCase();
  let visibleTasks = tasks.filter(task => {
    const matchesFilter = currentFilter === "all" ||
      (currentFilter === "active" && !task.completed) ||
      (currentFilter === "completed" && task.completed);
    const matchesSearch = `${task.title} ${task.description || ""}`.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  const sort = sortSelect.value;
  visibleTasks.sort((a, b) => {
    if (sort === "oldest") return a.createdAt - b.createdAt;
    if (sort === "due") return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
    if (sort === "priority") {
      const rank = { high: 0, medium: 1, low: 2 };
      return rank[a.priority] - rank[b.priority];
    }
    return b.createdAt - a.createdAt;
  });

  taskList.innerHTML = visibleTasks.map(task => {
    const overdue = task.dueDate && !task.completed &&
      task.dueDate < new Date().toISOString().slice(0, 10);
    return `
      <article class="task-card ${task.completed ? "done" : ""}" data-id="${escapeHTML(task.id)}">
        <button class="check-button" data-action="toggle" aria-label="${task.completed ? "Mark as pending" : "Mark as completed"}">${task.completed ? "✓" : ""}</button>
        <div class="task-content">
          <h3 class="task-title">${escapeHTML(task.title)}</h3>
          ${task.description ? `<p class="task-description">${escapeHTML(task.description)}</p>` : ""}
          <div class="task-meta">
            <span class="pill priority-${escapeHTML(task.priority)}">${escapeHTML(task.priority)} priority</span>
            ${task.dueDate ? `<span class="pill ${overdue ? "due-overdue" : ""}">${overdue ? "Overdue · " : "Due · "}${formatDate(task.dueDate)}</span>` : ""}
            ${task.completed ? '<span class="pill">Completed</span>' : ""}
          </div>
        </div>
        <div class="task-actions">
          <button class="icon-btn" data-action="edit" aria-label="Edit task" title="Edit">✎</button>
          <button class="icon-btn" data-action="delete" aria-label="Delete task" title="Delete">⌫</button>
        </div>
      </article>`;
  }).join("");

  emptyState.classList.toggle("show", visibleTasks.length === 0);
  taskList.style.display = visibleTasks.length === 0 ? "none" : "grid";
  if (visibleTasks.length === 0) {
    const hasAnyTasks = tasks.length > 0;
    emptyState.querySelector("h3").textContent = hasAnyTasks ? "No matching tasks" : "No tasks here yet";
    emptyState.querySelector("p").textContent = hasAnyTasks ? "Try another filter or search term." : "Add a task and make today count.";
    document.getElementById("emptyAddBtn").style.display = hasAnyTasks ? "none" : "inline-block";
  } else {
    document.getElementById("emptyAddBtn").style.display = "inline-block";
  }
}

function openCreateDialog() {
  editingTaskId = null;
  taskForm.reset();
  document.getElementById("dialogTitle").textContent = "Create a task";
  document.getElementById("saveTaskBtn").textContent = "Save task";
  taskDialog.showModal();
  document.getElementById("taskTitle").focus();
}

function openEditDialog(task) {
  editingTaskId = task.id;
  document.getElementById("dialogTitle").textContent = "Edit task";
  document.getElementById("saveTaskBtn").textContent = "Update task";
  document.getElementById("taskTitle").value = task.title;
  document.getElementById("taskDescription").value = task.description || "";
  document.getElementById("taskPriority").value = task.priority || "medium";
  document.getElementById("taskDueDate").value = task.dueDate || "";
  taskDialog.showModal();
  document.getElementById("taskTitle").focus();
}

function closeDialog() {
  taskDialog.close();
  taskForm.reset();
  editingTaskId = null;
}

document.getElementById("addTaskBtn").addEventListener("click", openCreateDialog);
document.getElementById("emptyAddBtn").addEventListener("click", openCreateDialog);
document.getElementById("closeDialog").addEventListener("click", closeDialog);
document.getElementById("cancelDialog").addEventListener("click", closeDialog);

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("taskTitle").value.trim();
  if (!title) return;

  const details = {
    title,
    description: document.getElementById("taskDescription").value.trim(),
    priority: document.getElementById("taskPriority").value,
    dueDate: document.getElementById("taskDueDate").value
  };

  if (editingTaskId) {
    tasks = tasks.map(task => task.id === editingTaskId ? { ...task, ...details } : task);
    showToast("Task updated successfully");
  } else {
    tasks.unshift({
      id: makeId(), ...details, completed: false, createdAt: Date.now()
    });
    showToast("Task added successfully");
  }

  saveTasks();
  closeDialog();
  render();
});

taskList.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const card = button.closest(".task-card");
  const task = tasks.find(item => item.id === card.dataset.id);
  if (!task) return;

  const action = button.dataset.action;
  if (action === "toggle") {
    task.completed = !task.completed;
    showToast(task.completed ? "Task completed — nice work!" : "Task moved back to in progress");
  } else if (action === "edit") {
    openEditDialog(task);
    return;
  } else if (action === "delete") {
    if (!confirm(`Delete "${task.title}"?`)) return;
    tasks = tasks.filter(item => item.id !== task.id);
    showToast("Task deleted");
  }
  saveTasks();
  render();
});

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item === button));
    render();
  });
});

searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  document.getElementById("themeIcon").textContent = theme === "dark" ? "☀" : "☾";
  document.getElementById("themeText").textContent = theme === "dark" ? "Light mode" : "Dark mode";
  localStorage.setItem(THEME_KEY, theme);
}

document.getElementById("themeToggle").addEventListener("click", () => {
  applyTheme(document.body.classList.contains("dark") ? "light" : "dark");
});

const today = new Date();
document.getElementById("dateLabel").textContent = today.toLocaleDateString(undefined, {
  weekday: "long", day: "numeric", month: "long"
});
document.getElementById("todayLabel").textContent = today.toLocaleDateString(undefined, {
  month: "long", year: "numeric"
}).toUpperCase();

applyTheme(localStorage.getItem(THEME_KEY) || "light");
render();
