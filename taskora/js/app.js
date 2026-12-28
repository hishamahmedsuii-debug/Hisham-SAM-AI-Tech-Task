
/* =========================================
   TASKORA — APP.JS
   Main Application Navigation
   ========================================= */


/* =========================================
   1. DOM ELEMENTS
   ========================================= */

const sidebar = document.getElementById("sidebar");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");

const navItems = document.querySelectorAll(".nav-item");
const pageSections = document.querySelectorAll(".page-section");

const taskModal = document.getElementById("taskModal");
const addTaskBtn = document.getElementById("addTaskBtn");
const calendarAddTaskBtn = document.getElementById("calendarAddTaskBtn");
const emptyAddTaskBtn = document.getElementById("emptyAddTaskBtn");

const closeModalBtn = document.getElementById("closeModal");
const cancelModalBtn = document.getElementById("cancelModal");

const taskForm = document.getElementById("taskForm");

const profileMore = document.getElementById("profileMore");
const profileDropdown = document.getElementById("profileDropdown");

const toast = document.getElementById("toast");
const toastTitle = document.getElementById("toastTitle");
const toastMessage = document.getElementById("toastMessage");
const closeToastBtn = document.getElementById("closeToast");


/* =========================================
   2. PAGE NAVIGATION
   ========================================= */

function navigateToPage(pageId) {

    const targetPage = document.getElementById(pageId);

    if (!targetPage) {
        return;
    }

    // Hide all pages
    pageSections.forEach(section => {
        section.classList.remove("active");
    });

    // Show selected page
    targetPage.classList.add("active");

    // Update active sidebar item
    navItems.forEach(item => {

        item.classList.remove("active");

        if (item.dataset.page === pageId) {
            item.classList.add("active");
        }

    });

    // Close mobile sidebar
    sidebar.classList.remove("mobile-open");

    // Close profile dropdown
    profileDropdown.classList.remove("show");

    // Update page-specific content when available
    if (pageId === "overview" && typeof updateDashboard === "function") {
        updateDashboard();
    }

    if (pageId === "tasks" && typeof renderTasks === "function") {
        renderTasks();
    }

    if (pageId === "completed" && typeof renderCompletedTasks === "function") {
        renderCompletedTasks();
    }

    if (pageId === "calendar" && typeof renderCalendar === "function") {
        renderCalendar();
    }

    if (pageId === "analytics" && typeof updateAnalytics === "function") {
        updateAnalytics();
    }

    // Scroll to top
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* Sidebar navigation buttons */

navItems.forEach(item => {

    item.addEventListener("click", () => {

        const pageId = item.dataset.page;

        navigateToPage(pageId);

    });

});


/* Buttons that navigate to another section */

document.querySelectorAll("[data-goto]").forEach(button => {

    button.addEventListener("click", () => {

        navigateToPage(button.dataset.goto);

    });

});


/* =========================================
   3. MOBILE SIDEBAR
   ========================================= */

mobileMenuBtn.addEventListener("click", () => {

    sidebar.classList.toggle("mobile-open");

});


// Close sidebar when clicking outside it

document.addEventListener("click", event => {

    const clickedInsideSidebar = sidebar.contains(event.target);
    const clickedMenuButton = mobileMenuBtn.contains(event.target);

    if (
        window.innerWidth <= 650 &&
        !clickedInsideSidebar &&
        !clickedMenuButton
    ) {

        sidebar.classList.remove("mobile-open");

    }

});


/* =========================================
   4. TASK MODAL
   ========================================= */

function openTaskModal() {

    if (!taskModal) {
        return;
    }

    // Prepare form for a new task
    if (typeof resetTaskForm === "function") {
        resetTaskForm();
    }

    taskModal.classList.add("show");

    document.body.style.overflow = "hidden";

    // Focus on task title
    setTimeout(() => {

        document.getElementById("taskTitle").focus();

    }, 100);

}


function closeTaskModal() {

    taskModal.classList.remove("show");

    document.body.style.overflow = "";

}


// Open modal buttons

addTaskBtn.addEventListener("click", openTaskModal);

calendarAddTaskBtn.addEventListener("click", openTaskModal);

emptyAddTaskBtn.addEventListener("click", openTaskModal);


// Close modal buttons

closeModalBtn.addEventListener("click", closeTaskModal);

cancelModalBtn.addEventListener("click", closeTaskModal);


// Close modal by clicking outside

taskModal.addEventListener("click", event => {

    if (event.target === taskModal) {

        closeTaskModal();

    }

});


// Close modal with Escape key

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeTaskModal();

        profileDropdown.classList.remove("show");

    }

});


/* =========================================
   5. TOAST NOTIFICATIONS
   ========================================= */

let toastTimer;


function showToast(title, message) {

    toastTitle.textContent = title;

    toastMessage.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// Close toast manually

closeToastBtn.addEventListener("click", () => {

    toast.classList.remove("show");

    clearTimeout(toastTimer);

});


/* =========================================
   6. PROFILE DROPDOWN
   ========================================= */

profileMore.addEventListener("click", event => {

    event.stopPropagation();

    profileDropdown.classList.toggle("show");

});


// Close dropdown when clicking outside

document.addEventListener("click", event => {

    if (
        !profileDropdown.contains(event.target) &&
        !profileMore.contains(event.target)
    ) {

        profileDropdown.classList.remove("show");

    }

});


/* Profile settings shortcut */

document.getElementById("profileSettingsBtn").addEventListener("click", () => {

    navigateToPage("settings");

});


/* =========================================
   7. TOPBAR AVATAR
   ========================================= */

document.getElementById("topbarAvatar").addEventListener("click", () => {

    navigateToPage("settings");

});


/* =========================================
   8. GLOBAL SEARCH SHORTCUT
   ========================================= */

const globalSearch = document.getElementById("globalSearch");

document.addEventListener("keydown", event => {

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {

        event.preventDefault();

        globalSearch.focus();

    }

});


/* Global search navigation */

globalSearch.addEventListener("input", () => {

    const searchValue = globalSearch.value.trim();

    if (searchValue !== "") {

        navigateToPage("tasks");

        const taskSearch = document.getElementById("taskSearch");

        taskSearch.value = searchValue;

        if (typeof renderTasks === "function") {
            renderTasks();
        }

    }

});


/* =========================================
   9. NOTIFICATION BUTTON
   ========================================= */

document.getElementById("notificationBtn").addEventListener("click", () => {

    showToast(
        "Notifications",
        "You're all caught up!"
    );

});


/* =========================================
   10. UPGRADE BUTTON
   ========================================= */

document.getElementById("upgradeBtn").addEventListener("click", () => {

    showToast(
        "TASKORA Pro",
        "Premium plans are not available yet."
    );

});


/* =========================================
   11. LOGOUT BUTTON
   ========================================= */

document.getElementById("logoutBtn").addEventListener("click", () => {

    const confirmed = confirm("Are you sure you want to log out?");

    if (confirmed) {

        showToast(
            "Local Application",
            "There is no account session to log out of."
        );

        profileDropdown.classList.remove("show");

    }

});


/* =========================================
   12. INITIAL PAGE
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {

    navigateToPage("overview");

    // Render Lucide icons
    if (window.lucide) {
        lucide.createIcons();
    }

});
