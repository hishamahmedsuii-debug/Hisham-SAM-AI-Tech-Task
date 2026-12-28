
/* =========================================
   TASKORA — SETTINGS.JS
   Profile, Theme and Preferences
   ========================================= */

const SETTINGS_KEY = "taskora_settings";

let appSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {
    name: "Hisham Ahmed",
    email: "hisham@email.com",
    theme: "dark",
    taskReminders: true,
    emailNotifications: false,
    defaultPriority: "medium"
};


/* =========================================
   1. SAVE SETTINGS
   ========================================= */

function saveSettings() {
    localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(appSettings)
    );
}


/* =========================================
   2. PROFILE SETTINGS
   ========================================= */

function loadProfileSettings() {

    const nameInput = document.getElementById("settingsName");
    const emailInput = document.getElementById("settingsEmail");

    if (!nameInput || !emailInput) return;

    nameInput.value = appSettings.name;
    emailInput.value = appSettings.email;

    updateProfilePreview();
}


function updateProfilePreview() {

    const name = document.getElementById("settingsPreviewName");
    const email = document.getElementById("settingsPreviewEmail");

    if (name) {
        name.textContent = appSettings.name;
    }

    if (email) {
        email.textContent = appSettings.email;
    }

    const avatar = document.querySelector(".large-avatar");

    if (avatar) {
        avatar.textContent = appSettings.name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("");
    }
}


/* =========================================
   3. SAVE PROFILE
   Email cannot be changed
   ========================================= */

const profileForm = document.getElementById("profileForm");

if (profileForm) {

    profileForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const newName = document
            .getElementById("settingsName")
            .value.trim();

        if (!newName) return;

        // Update name only
        appSettings.name = newName;

        // Email remains unchanged
        saveSettings();

        updateProfilePreview();

        if (typeof showToast === "function") {
            showToast(
                "Profile Updated",
                "Your name has been updated successfully."
            );
        }

    });

}


/* =========================================
   4. THEME SETTINGS
   ========================================= */

function applyTheme(theme) {

    appSettings.theme = theme;

    document.body.classList.toggle(
        "light-theme",
        theme === "light"
    );

    document.querySelectorAll(".theme-option").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.theme === theme
        );

    });

    saveSettings();
}


document.querySelectorAll(".theme-option").forEach(button => {

    button.addEventListener("click", function() {

        applyTheme(this.dataset.theme);

    });

});


/* =========================================
   5. NOTIFICATION SETTINGS
   ========================================= */

function loadNotificationSettings() {

    const reminders = document.getElementById("taskReminders");
    const emails = document.getElementById("emailNotifications");

    if (reminders) {

        reminders.checked = appSettings.taskReminders;

        reminders.addEventListener("change", function() {

            appSettings.taskReminders = this.checked;
            saveSettings();

        });

    }

    if (emails) {

        emails.checked = appSettings.emailNotifications;

        emails.addEventListener("change", function() {

            appSettings.emailNotifications = this.checked;
            saveSettings();

        });

    }

}


/* =========================================
   6. PREFERENCE SETTINGS
   ========================================= */

function loadPreferences() {

    const priority = document.getElementById("defaultPriority");

    if (priority) {
        priority.value = appSettings.defaultPriority;
    }

}


const savePreferencesBtn = document.getElementById("savePreferencesBtn");

if (savePreferencesBtn) {

    savePreferencesBtn.addEventListener("click", function() {

        appSettings.defaultPriority =
            document.getElementById("defaultPriority").value;

        saveSettings();

        if (typeof showToast === "function") {
            showToast(
                "Preferences Saved",
                "Your preferences have been updated."
            );
        }

    });

}


/* =========================================
   7. INITIALIZE SETTINGS
   ========================================= */

function initializeSettings() {

    loadProfileSettings();
    loadNotificationSettings();
    loadPreferences();

    applyTheme(appSettings.theme);

}

initializeSettings();
