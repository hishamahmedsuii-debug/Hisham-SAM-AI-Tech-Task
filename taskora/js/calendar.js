
/* =========================================
   TASKORA — CALENDAR.JS
   Interactive Calendar and Daily Schedule
   ========================================= */


/* =========================================
   1. CALENDAR VARIABLES
   ========================================= */

let calendarDate = new Date();

let selectedCalendarDate = new Date();


/* =========================================
   2. DATE FORMATTING
   ========================================= */

function getLocalDateString(date) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function parseLocalDate(dateString) {

    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day);

}


/* =========================================
   3. RENDER CALENDAR
   ========================================= */

function renderCalendar() {

    const calendarGrid = document.getElementById("calendarGrid");

    const calendarMonth = document.getElementById("calendarMonth");

    if (!calendarGrid || !calendarMonth) {
        return;
    }

    const year = calendarDate.getFullYear();

    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const daysInPreviousMonth = new Date(year, month, 0).getDate();

    const todayString = getLocalDateString(new Date());

    const selectedString = getLocalDateString(selectedCalendarDate);


    // Update month heading
    calendarMonth.textContent = calendarDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });


    let calendarHTML = "";


    // Previous month's remaining days
    for (let i = firstDay - 1; i >= 0; i--) {

        const day = daysInPreviousMonth - i;

        calendarHTML += `
            <button class="calendar-day other-month" disabled>
                <span>${day}</span>
            </button>
        `;

    }


    // Current month's days
    for (let day = 1; day <= daysInMonth; day++) {

        const date = new Date(year, month, day);

        const dateString = getLocalDateString(date);

        const dayTasks = tasks.filter(task => task.dueDate === dateString);

        const hasTasks = dayTasks.length > 0;

        const hasCompleted = dayTasks.some(task => task.completed);

        const hasPending = dayTasks.some(task => !task.completed);


        let classes = "calendar-day";

        if (dateString === todayString) {
            classes += " today";
        }

        if (dateString === selectedString) {
            classes += " selected";
        }

        if (hasTasks) {
            classes += " has-tasks";
        }


        calendarHTML += `

            <button
                class="${classes}"
                data-date="${dateString}"
                aria-label="${date.toDateString()}, ${dayTasks.length} tasks"
                aria-pressed="${dateString === selectedString}"
            >

                <span>${day}</span>

                <span class="calendar-indicators">

                    ${hasPending ? '<span class="calendar-dot pending-dot"></span>' : ""}

                    ${hasCompleted ? '<span class="calendar-dot completed-dot"></span>' : ""}

                </span>

            </button>

        `;

    }


    // Next month's starting days
    const totalCells = firstDay + daysInMonth;

    const remainingCells = totalCells % 7 === 0
        ? 0
        : 7 - (totalCells % 7);


    for (let day = 1; day <= remainingCells; day++) {

        calendarHTML += `
            <button class="calendar-day other-month" disabled>
                <span>${day}</span>
            </button>
        `;

    }


    calendarGrid.innerHTML = calendarHTML;


    // Display selected date tasks
    renderDailySchedule();

    if (window.lucide) {
        lucide.createIcons();
    }

}


/* =========================================
   4. DAILY SCHEDULE
   ========================================= */

function renderDailySchedule() {

    const scheduleList = document.getElementById("scheduleList");

    const selectedDateLabel = document.getElementById("selectedDateLabel");

    if (!scheduleList || !selectedDateLabel) {
        return;
    }


    const selectedString = getLocalDateString(selectedCalendarDate);

    const selectedTasks = tasks.filter(task => task.dueDate === selectedString);


    selectedDateLabel.textContent = selectedCalendarDate.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });


    if (selectedTasks.length === 0) {

        scheduleList.innerHTML = `

            <div class="dashboard-empty">

                <i data-lucide="calendar-check"></i>

                <p>No tasks scheduled for this date.</p>

                <span>Add a task with this due date to see it here.</span>

            </div>

        `;

        if (window.lucide) {
            lucide.createIcons();
        }

        return;

    }


    scheduleList.innerHTML = selectedTasks.map(task => {

        const priority = (task.priority || "medium").toLowerCase();

        return `

            <div class="schedule-task ${task.completed ? "completed" : ""}"
                 data-id="${escapeHTML(task.id)}">

                <input
                    type="checkbox"
                    class="schedule-task-check"
                    ${task.completed ? "checked" : ""}
                    aria-label="Complete ${escapeHTML(task.title)}"
                >

                <div class="schedule-task-info">

                    <h4>${escapeHTML(task.title)}</h4>

                    <span class="priority-badge ${priority}">
                        ${escapeHTML(task.priority || "Medium")}
                    </span>

                    <span class="schedule-status">
                        ${task.completed ? "Completed" : "Pending"}
                    </span>

                </div>

                <button
                    class="action-btn schedule-edit-btn"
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
   5. CALENDAR NAVIGATION
   ========================================= */

document.getElementById("prevMonth")?.addEventListener("click", () => {

    calendarDate.setMonth(calendarDate.getMonth() - 1);

    renderCalendar();

});


document.getElementById("nextMonth")?.addEventListener("click", () => {

    calendarDate.setMonth(calendarDate.getMonth() + 1);

    renderCalendar();

});


document.getElementById("todayBtn")?.addEventListener("click", () => {

    calendarDate = new Date();

    selectedCalendarDate = new Date();

    renderCalendar();

});


/* =========================================
   6. SELECT A CALENDAR DATE
   ========================================= */

document.getElementById("calendarGrid")?.addEventListener("click", event => {

    const dayButton = event.target.closest(".calendar-day[data-date]");

    if (!dayButton) {
        return;
    }

    selectedCalendarDate = parseLocalDate(dayButton.dataset.date);

    renderCalendar();

});


/* =========================================
   7. DAILY SCHEDULE ACTIONS
   ========================================= */

document.getElementById("scheduleList")?.addEventListener("change", event => {

    if (!event.target.classList.contains("schedule-task-check")) {
        return;
    }

    const row = event.target.closest(".schedule-task");

    if (row) {
        toggleTaskCompletion(row.dataset.id);
    }

});


document.getElementById("scheduleList")?.addEventListener("click", event => {

    const editButton = event.target.closest(".schedule-edit-btn");

    if (!editButton) {
        return;
    }

    const row = editButton.closest(".schedule-task");

    if (row) {
        editTask(row.dataset.id);
    }

});


/* =========================================
   8. INITIALIZE CALENDAR
   ========================================= */

renderCalendar();
