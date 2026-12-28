
/* =========================================
   TASKORA — DASHBOARD.JS
   Dynamic Dashboard Statistics
   ========================================= */


/* =========================================
   1. UPDATE DASHBOARD STATISTICS
   ========================================= */

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    const productivity = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    // Update statistics
    setDashboardValue("totalTasks", total);

    setDashboardValue("completedTasks", completed);

    setDashboardValue("pendingTasks", pending);

    setDashboardValue("productivityPercentage", productivity + "%");


    // Update progress bar
    const progressBar = document.getElementById("productivityProgress");

    if (progressBar) {
        progressBar.style.width = productivity + "%";
    }

    const progressText = document.getElementById("progressText");

    if (progressText) {
        progressText.textContent = productivity + "% completed";
    }


    // Update today's tasks
    renderTodayTasks();

    // Update weekly chart
    renderWeeklyChart();

    // Update weekly progress summary
    updateWeeklySummary();
}


/* =========================================
   2. SAFE DASHBOARD VALUE UPDATE
   ========================================= */

function setDashboardValue(elementId, value) {

    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value;
    }

}


/* =========================================
   3. TODAY'S TASKS
   ========================================= */

function renderTodayTasks() {

    const todayTaskList = document.getElementById("todayTaskList");

    if (!todayTaskList) {
        return;
    }

    const today = new Date();

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");


    // Tasks due today
    const todayTasks = tasks.filter(task => {

        return task.dueDate === todayString;

    });


    if (todayTasks.length === 0) {

        todayTaskList.innerHTML = `

            <div class="dashboard-empty">

                <i data-lucide="calendar-check"></i>

                <p>No tasks scheduled for today.</p>

            </div>

        `;

        if (window.lucide) {
            lucide.createIcons();
        }

        return;

    }


    todayTaskList.innerHTML = todayTasks.map(task => {

        const priority = task.priority.toLowerCase();

        return `

            <div class="today-task-item" data-id="${escapeHTML(task.id)}">

                <input
                    type="checkbox"
                    class="today-task-check"
                    ${task.completed ? "checked" : ""}
                    aria-label="Complete ${escapeHTML(task.title)}"
                >

                <div class="today-task-info">

                    <h4 class="${task.completed ? "completed" : ""}">
                        ${escapeHTML(task.title)}
                    </h4>

                    <span class="priority-badge ${priority}">
                        ${escapeHTML(task.priority)}
                    </span>

                </div>

                <button
                    class="today-edit-btn"
                    aria-label="Edit task"
                    title="Edit task"
                >
                    <i data-lucide="pencil"></i>
                </button>

            </div>

        `;

    }).join("");


    if (window.lucide) {
        lucide.createIcons();
    }

}


/* =========================================
   4. TODAY'S TASK ACTIONS
   ========================================= */

document.getElementById("todayTaskList").addEventListener("change", event => {

    if (!event.target.classList.contains("today-task-check")) {
        return;
    }

    const row = event.target.closest(".today-task-item");

    if (row) {
        toggleTaskCompletion(row.dataset.id);
    }

});


document.getElementById("todayTaskList").addEventListener("click", event => {

    const button = event.target.closest(".today-edit-btn");

    if (!button) {
        return;
    }

    const row = button.closest(".today-task-item");

    if (row) {
        editTask(row.dataset.id);
    }

});


/* =========================================
   5. WEEKLY PRODUCTIVITY DATA
   ========================================= */

function getWeeklyProductivity() {

    const today = new Date();

    const labels = [];

    const completedCounts = [];

    const createdCounts = [];


    // Get the last seven days
    for (let i = 6; i >= 0; i--) {

        const date = new Date(today);

        date.setDate(today.getDate() - i);

        const dateString = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");


        labels.push(date.toLocaleDateString("en-US", {
            weekday: "short"
        }));


        const completedOnDay = tasks.filter(task => {

            if (!task.completedAt) {
                return false;
            }

            const completedDate = new Date(task.completedAt);

            const completedDateString = [
                completedDate.getFullYear(),
                String(completedDate.getMonth() + 1).padStart(2, "0"),
                String(completedDate.getDate()).padStart(2, "0")
            ].join("-");

            return completedDateString === dateString;

        }).length;


        const createdOnDay = tasks.filter(task => {

            if (!task.createdAt) {
                return false;
            }

            const createdDate = new Date(task.createdAt);

            const createdDateString = [
                createdDate.getFullYear(),
                String(createdDate.getMonth() + 1).padStart(2, "0"),
                String(createdDate.getDate()).padStart(2, "0")
            ].join("-");

            return createdDateString === dateString;

        }).length;


        completedCounts.push(completedOnDay);

        createdCounts.push(createdOnDay);

    }


    return {
        labels,
        completedCounts,
        createdCounts
    };

}


/* =========================================
   6. WEEKLY PRODUCTIVITY CHART
   ========================================= */

let weeklyProductivityChart = null;


function renderWeeklyChart() {

    const canvas = document.getElementById("weeklyChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const weeklyData = getWeeklyProductivity();

    if (weeklyProductivityChart) {
        weeklyProductivityChart.destroy();
    }


    weeklyProductivityChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: weeklyData.labels,

            datasets: [

                {
                    label: "Completed Tasks",

                    data: weeklyData.completedCounts,

                    backgroundColor: "#3B82F6",

                    borderRadius: 6,

                    barThickness: 18
                },

                {
                    label: "Created Tasks",

                    data: weeklyData.createdCounts,

                    backgroundColor: "rgba(59, 130, 246, 0.20)",

                    borderRadius: 6,

                    barThickness: 18
                }

            ]

        },


        options: {

            responsive: true,

            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {

                legend: {

                    display: true,

                    position: "top",

                    align: "end",

                    labels: {

                        color: "#94A3B8",

                        usePointStyle: true,

                        pointStyle: "circle",

                        padding: 18

                    }

                },

                tooltip: {

                    backgroundColor: "#142033",

                    titleColor: "#F8FAFC",

                    bodyColor: "#94A3B8",

                    borderColor: "#25334A",

                    borderWidth: 1,

                    padding: 12

                }

            },


            scales: {

                x: {

                    grid: {
                        display: false
                    },

                    ticks: {
                        color: "#94A3B8"
                    }

                },

                y: {

                    beginAtZero: true,

                    ticks: {

                        color: "#94A3B8",

                        precision: 0

                    },

                    grid: {

                        color: "rgba(148, 163, 184, 0.10)"

                    }

                }

            }

        }

    });

}



/* =========================================
   7. WEEKLY PROGRESS SUMMARY
   ========================================= */

function updateWeeklySummary() {

    const today = new Date();

    // Start date: last 7 days
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    // Get tasks created during the last 7 days
    const weeklyTasks = tasks.filter(task => {

        if (!task.createdAt) {
            return false;
        }

        const createdDate = new Date(task.createdAt);

        return createdDate >= startDate &&
               createdDate <= today;

    });

    // Count completed tasks from this week's tasks
    const completed = weeklyTasks.filter(task => task.completed).length;

    const total = weeklyTasks.length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    // Update HTML elements
    setDashboardValue(
        "weeklyCompleted",
        `${completed} / ${total} Tasks Completed`
    );

    setDashboardValue(
        "weeklyPercentage",
        percentage + "%"
    );

    // Update progress bar
    const progressBar = document.getElementById("weeklyProgressBar");

    if (progressBar) {
        progressBar.style.width = percentage + "%";
    }

}

updateDashboard();
