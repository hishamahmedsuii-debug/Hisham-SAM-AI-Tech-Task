
/* =========================================
   TASKORA — TASK MANAGEMENT
   Add, Edit, Delete, Complete and Restore
   LocalStorage Integration
   ========================================= */


/* =========================================
   1. STORAGE AND VARIABLES
   ========================================= */

const STORAGE_KEY = "taskora_tasks";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

let currentFilter = "all";
let editingTaskId = null;


/* =========================================
   2. SAVE TASKS TO LOCAL STORAGE
   ========================================= */

function saveTasks() {

    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));

}


/* =========================================
   3. GENERATE UNIQUE TASK ID
   ========================================= */

function generateTaskId() {

    return Date.now().toString() + Math.random().toString(36).slice(2, 7);

}


/* =========================================
   4. HTML SECURITY
   ========================================= */

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


/* =========================================
   5. DATE FORMATTING
   ========================================= */

function formatTaskDate(date) {

    if (!date) {
        return "No due date";
    }

    const dateObject = new Date(date + "T00:00:00");

    return dateObject.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });

}


/* =========================================
   6. RESET TASK FORM
   ========================================= */

function resetTaskForm() {

    const form = document.getElementById("taskForm");

    form.reset();

    editingTaskId = null;

    document.getElementById("editingTaskId").value = "";

    document.getElementById("modalHeading").textContent = "Add New Task";

    document.getElementById("saveTaskBtn").textContent = "Add Task";

}


/* =========================================
   7. ADD OR UPDATE TASK
   ========================================= */

document.getElementById("taskForm").addEventListener("submit", event => {

    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();

    const description = document.getElementById("taskDescription").value.trim();

    const priority = document.getElementById("taskPriority").value;

    const dueDate = document.getElementById("taskDueDate").value;

    if (!title) {

        showToast("Missing Information", "Please enter a task title.");

        return;

    }

    // EDIT EXISTING TASK
    if (editingTaskId) {

        const task = tasks.find(item => item.id === editingTaskId);

        if (!task) {
            return;
        }

        task.title = title;
        task.description = description;
        task.priority = priority;
        task.dueDate = dueDate;

        saveTasks();

        closeTaskModal();

        refreshTaskViews();

        showToast("Task Updated", "Your task was updated successfully.");

    }

    // ADD NEW TASK
    else {

        const newTask = {

            id: generateTaskId(),

            title: title,

            description: description,

            priority: priority,

            dueDate: dueDate,

            completed: false,

            createdAt: new Date().toISOString(),

            completedAt: null

        };

        tasks.push(newTask);

        saveTasks();

        closeTaskModal();

        refreshTaskViews();

        showToast("Task Added", "Your new task was created successfully.");

    }

    resetTaskForm();

});


/* =========================================
   8. EDIT TASK
   ========================================= */

function editTask(taskId) {

    const task = tasks.find(item => item.id === taskId);

    if (!task) {
        return;
    }

    editingTaskId = task.id;

    document.getElementById("editingTaskId").value = task.id;

    document.getElementById("taskTitle").value = task.title;

    document.getElementById("taskDescription").value = task.description;

    document.getElementById("taskPriority").value = task.priority;

    document.getElementById("taskDueDate").value = task.dueDate || "";

    document.getElementById("modalHeading").textContent = "Edit Task";

    document.getElementById("saveTaskBtn").textContent = "Save Changes";

    document.getElementById("taskModal").classList.add("show");

    document.body.style.overflow = "hidden";

    document.getElementById("taskTitle").focus();

}


/* =========================================
   9. DELETE TASK
   ========================================= */

function deleteTask(taskId) {

    const task = tasks.find(item => item.id === taskId);

    if (!task) {
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) {
        return;
    }

    tasks = tasks.filter(item => item.id !== taskId);

    saveTasks();

    refreshTaskViews();

    showToast("Task Deleted", "The task was permanently deleted.");

}


/* =========================================
   10. COMPLETE OR RESTORE TASK
   ========================================= */

function toggleTaskCompletion(taskId) {

    const task = tasks.find(item => item.id === taskId);

    if (!task) {
        return;
    }

    task.completed = !task.completed;

    task.completedAt = task.completed
        ? new Date().toISOString()
        : null;

    saveTasks();

    refreshTaskViews();

    if (task.completed) {

        showToast("Task Completed", "Great work! Keep it up.");

    } else {

        showToast("Task Restored", "Your task is back in pending.");

    }

}


/* =========================================
   11. RENDER TASK LIST
   ========================================= */

function renderTasks() {

    const taskList = document.getElementById("taskList");

    if (!taskList) {
        return;
    }

    const searchValue = document.getElementById("taskSearch").value
        .toLowerCase()
        .trim();

    const priorityValue = document.getElementById("priorityFilter").value;

    let filteredTasks = tasks.filter(task => {

        // Status filter
        if (currentFilter === "pending" && task.completed) {
            return false;
        }

        if (currentFilter === "completed" && !task.completed) {
            return false;
        }

        // Search filter
        const matchesSearch =
            task.title.toLowerCase().includes(searchValue) ||
            task.description.toLowerCase().includes(searchValue);

        if (!matchesSearch) {
            return false;
        }

        // Priority filter
        if (
            priorityValue !== "all" &&
            task.priority.toLowerCase() !== priorityValue.toLowerCase()
        ) {
            return false;
        }

        return true;

    });


    // Sort pending tasks first, then by due date
    filteredTasks.sort((a, b) => {

        if (a.completed !== b.completed) {
            return Number(a.completed) - Number(b.completed);
        }

        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;

        return a.dueDate.localeCompare(b.dueDate);

    });


    // Update counters
    updateTaskCounters();


    // Empty state
    const emptyState = document.getElementById("tasksEmptyState");

    if (filteredTasks.length === 0) {

        taskList.innerHTML = "";

        emptyState.style.display = "flex";

        return;

    }

    emptyState.style.display = "none";


    // Generate task HTML
    taskList.innerHTML = filteredTasks.map(task => {

        const completedClass = task.completed ? "completed" : "";

        const priorityClass = task.priority.toLowerCase();

        return `

            <div class="task-row ${completedClass}" data-id="${escapeHTML(task.id)}">

                <div class="task-row-main">

                    <input
                        type="checkbox"
                        class="task-check"
                        ${task.completed ? "checked" : ""}
                        aria-label="Complete ${escapeHTML(task.title)}"
                    >

                    <div class="task-row-info">

                        <h4 class="${task.completed ? "task-item-title completed" : "task-item-title"}">
                            ${escapeHTML(task.title)}
                        </h4>

                        <p>
                            ${escapeHTML(task.description || "No description")}
                        </p>

                    </div>

                </div>


                <div>
                    <span class="priority-badge ${priorityClass}">
                        ${escapeHTML(task.priority)}
                    </span>
                </div>


                <div class="task-row-date">
                    <i data-lucide="calendar"></i>
                    ${escapeHTML(formatTaskDate(task.dueDate))}
                </div>


                <div class="task-actions">

                    <button
                        class="action-btn edit-task-btn"
                        aria-label="Edit task"
                        title="Edit task"
                    >
                        <i data-lucide="pencil"></i>
                    </button>

                    <button
                        class="action-btn delete delete-task-btn"
                        aria-label="Delete task"
                        title="Delete task"
                    >
                        <i data-lucide="trash-2"></i>
                    </button>

                </div>

            </div>

        `;

    }).join("");


    if (window.lucide) {
        lucide.createIcons();
    }

}


/* =========================================
   12. TASK COUNTERS
   ========================================= */

function updateTaskCounters() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    document.getElementById("allCount").textContent = total;

    document.getElementById("pendingCount").textContent = pending;

    document.getElementById("completedCount").textContent = completed;

}


/* =========================================
   13. FILTER TABS
   ========================================= */

document.querySelectorAll(".filter-tab").forEach(tab => {

    tab.addEventListener("click", () => {

        document.querySelectorAll(".filter-tab").forEach(item => {

            item.classList.remove("active");

        });

        tab.classList.add("active");

        currentFilter = tab.dataset.filter;

        renderTasks();

    });

});


/* =========================================
   14. SEARCH TASKS
   ========================================= */

document.getElementById("taskSearch").addEventListener("input", () => {

    renderTasks();

});


/* =========================================
   15. PRIORITY FILTER
   ========================================= */

document.getElementById("priorityFilter").addEventListener("change", () => {

    renderTasks();

});


/* =========================================
   16. TASK LIST EVENT DELEGATION
   ========================================= */

document.getElementById("taskList").addEventListener("click", event => {

    const row = event.target.closest(".task-row");

    if (!row) {
        return;
    }

    const taskId = row.dataset.id;

    if (event.target.closest(".edit-task-btn")) {

        editTask(taskId);

    }

    if (event.target.closest(".delete-task-btn")) {

        deleteTask(taskId);

    }

});


/* =========================================
   17. TASK COMPLETION CHECKBOX
   ========================================= */

document.getElementById("taskList").addEventListener("change", event => {

    if (event.target.classList.contains("task-check")) {

        const row = event.target.closest(".task-row");

        if (row) {

            toggleTaskCompletion(row.dataset.id);

        }

    }

});


/* =========================================
   18. COMPLETED TASKS SECTION
   ========================================= */

function renderCompletedTasks() {

    const completedList = document.getElementById("completedList");

    if (!completedList) {
        return;
    }

    const completedTasks = tasks.filter(task => task.completed);

    const emptyState = document.getElementById("completedEmptyState");

    document.getElementById("completedPageCount").textContent =
        completedTasks.length;


    if (completedTasks.length === 0) {

        completedList.innerHTML = "";

        emptyState.style.display = "flex";

        return;

    }

    emptyState.style.display = "none";


    completedList.innerHTML = completedTasks.map(task => {

        const completionDate = task.completedAt
            ? new Date(task.completedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
            })
            : "Completed";

        return `

            <div class="completed-task-item" data-id="${escapeHTML(task.id)}">

                <div class="completed-check">
                    <i data-lucide="check"></i>
                </div>

                <div class="completed-task-info">

                    <h4>${escapeHTML(task.title)}</h4>

                    <p>${escapeHTML(task.description || "No description")}</p>

                </div>

                <div class="completed-date">
                    ${escapeHTML(completionDate)}
                </div>

                <div class="task-actions">

                    <button
                        class="action-btn restore-task-btn"
                        title="Restore task"
                        aria-label="Restore task"
                    >
                        <i data-lucide="rotate-ccw"></i>
                    </button>

                    <button
                        class="action-btn delete delete-completed-btn"
                        title="Delete task"
                        aria-label="Delete task"
                    >
                        <i data-lucide="trash-2"></i>
                    </button>

                </div>

            </div>

        `;

    }).join("");


    if (window.lucide) {
        lucide.createIcons();
    }

}


/* =========================================
   19. COMPLETED TASK ACTIONS
   ========================================= */

document.getElementById("completedList").addEventListener("click", event => {

    const row = event.target.closest(".completed-task-item");

    if (!row) {
        return;
    }

    const taskId = row.dataset.id;

    if (event.target.closest(".restore-task-btn")) {

        toggleTaskCompletion(taskId);

    }

    if (event.target.closest(".delete-completed-btn")) {

        deleteTask(taskId);

    }

});


/* =========================================
   20. REFRESH ALL TASK VIEWS
   ========================================= */

function refreshTaskViews() {

    saveTasks();

    renderTasks();

    renderCompletedTasks();

    updateTaskCounters();

    if (typeof updateDashboard === "function") {
        updateDashboard();
    }

    if (typeof updateAnalytics === "function") {
        updateAnalytics();
    }

    if (typeof renderCalendar === "function") {
        renderCalendar();
    }

}


/* =========================================
   21. INITIALIZE TASK MANAGEMENT
   ========================================= */

renderTasks();

renderCompletedTasks();

updateTaskCounters();
