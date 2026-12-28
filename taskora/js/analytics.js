
/* =========================================
   TASKORA — ANALYTICS.JS
   Dynamic Productivity Analytics
   ========================================= */


/* =========================================
   1. CHART VARIABLES
   ========================================= */

let completionChartInstance = null;

let activityChartInstance = null;


/* =========================================
   2. DATE HELPERS
   ========================================= */

function getAnalyticsDateKey(date) {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function getAnalyticsStartDate(days) {

    const date = new Date();

    date.setHours(0, 0, 0, 0);

    date.setDate(date.getDate() - days + 1);

    return date;

}


/* =========================================
   3. UPDATE ANALYTICS
   ========================================= */

function updateAnalytics() {

    if (typeof tasks === "undefined") {
        return;
    }

    const periodElement = document.getElementById("analyticsPeriod");

    const period = periodElement
        ? Number(periodElement.value) || 7
        : 7;

    const startDate = getAnalyticsStartDate(period);

    const now = new Date();


    // Tasks created during the selected period
    const periodTasks = tasks.filter(task => {

        if (!task.createdAt) {
            return false;
        }

        const createdDate = new Date(task.createdAt);

        return !isNaN(createdDate) &&
               createdDate >= startDate &&
               createdDate <= now;

    });


    const total = periodTasks.length;

    const completed = periodTasks.filter(task => task.completed).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    // Update analytics numbers
    setAnalyticsValue("analyticsCompletion", percentage + "%");

    setAnalyticsValue("analyticsCompleted", completed);

    setAnalyticsValue("analyticsPending", pending);

    setAnalyticsValue("analyticsTotal", total);


    // Update progress bar
    const progressBar = document.getElementById("analyticsProgressBar");

    if (progressBar) {
        progressBar.style.width = percentage + "%";
    }


    setAnalyticsValue(
        "progressCompletedText",
        `${completed} completed`
    );

    setAnalyticsValue(
        "progressPercentageText",
        percentage + "%"
    );


    // Render charts
    renderCompletionChart(completed, pending);

    renderActivityChart(period);

}


/* =========================================
   4. SAFE VALUE UPDATE
   ========================================= */

function setAnalyticsValue(elementId, value) {

    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value;
    }

}


/* =========================================
   5. COMPLETION RATE CHART
   ========================================= */

function renderCompletionChart(completed, pending) {

    const canvas = document.getElementById("completionChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    if (completionChartInstance) {
        completionChartInstance.destroy();
    }


    completionChartInstance = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: ["Completed", "Pending"],

            datasets: [{

                data: [completed, pending],

                backgroundColor: [
                    "#22C55E",
                    "#25334A"
                ],

                borderWidth: 0,

                hoverOffset: 6

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            cutout: "75%",

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {

                    backgroundColor: "#142033",

                    titleColor: "#F8FAFC",

                    bodyColor: "#94A3B8",

                    padding: 12

                }

            }

        }

    });

}


/* =========================================
   6. ACTIVITY CHART DATA
   ========================================= */

function getActivityData(period) {

    const now = new Date();

    const startDate = getAnalyticsStartDate(period);

    const buckets = [];


    // Last 7 days: daily activity
    if (period === 7) {

        for (let i = 0; i < 7; i++) {

            const date = new Date(startDate);

            date.setDate(startDate.getDate() + i);

            buckets.push({

                start: new Date(date),

                end: new Date(date),

                label: date.toLocaleDateString("en-US", {
                    weekday: "short"
                })

            });

        }

    }


    // Last 30 or 90 days: weekly activity
    else if (period === 30 || period === 90) {

        let weekNumber = 1;

        for (
            let current = new Date(startDate);
            current <= now;
            current.setDate(current.getDate() + 7)
        ) {

            const bucketStart = new Date(current);

            const bucketEnd = new Date(current);

            bucketEnd.setDate(bucketEnd.getDate() + 6);

            if (bucketEnd > now) {
                bucketEnd.setTime(now.getTime());
            }

            buckets.push({

                start: bucketStart,

                end: bucketEnd,

                label: `Week ${weekNumber}`

            });

            weekNumber++;

        }

    }


    // Last year: monthly activity
    else {

        for (let i = 0; i < 12; i++) {

            const monthDate = new Date(
                now.getFullYear(),
                now.getMonth() - 11 + i,
                1
            );

            const monthEnd = new Date(
                monthDate.getFullYear(),
                monthDate.getMonth() + 1,
                0
            );

            buckets.push({

                start: monthDate,

                end: monthEnd > now ? now : monthEnd,

                label: monthDate.toLocaleDateString("en-US", {
                    month: "short"
                })

            });

        }

    }


    const labels = [];

    const completedCounts = [];


    buckets.forEach(bucket => {

        labels.push(bucket.label);

        const count = tasks.filter(task => {

            if (!task.completedAt) {
                return false;
            }

            const completedDate = new Date(task.completedAt);

            return !isNaN(completedDate) &&
                   completedDate >= bucket.start &&
                   completedDate <= new Date(
                       bucket.end.getFullYear(),
                       bucket.end.getMonth(),
                       bucket.end.getDate(),
                       23, 59, 59, 999
                   );

        }).length;

        completedCounts.push(count);

    });


    return {
        labels,
        completedCounts
    };

}


/* =========================================
   7. WEEKLY ACTIVITY CHART
   ========================================= */

function renderActivityChart(period) {

    const canvas = document.getElementById("activityChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const activityData = getActivityData(period);

    if (activityChartInstance) {
        activityChartInstance.destroy();
    }


    activityChartInstance = new Chart(canvas, {

        type: "bar",

        data: {

            labels: activityData.labels,

            datasets: [{

                label: "Completed Tasks",

                data: activityData.completedCounts,

                backgroundColor: "#3B82F6",

                borderRadius: 6,

                barThickness: "flex",

                maxBarThickness: 30

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {

                    backgroundColor: "#142033",

                    titleColor: "#F8FAFC",

                    bodyColor: "#94A3B8",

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
   8. PERIOD FILTER
   ========================================= */

document.getElementById("analyticsPeriod")?.addEventListener(
    "change",
    updateAnalytics
);


/* =========================================
   9. INITIALIZE ANALYTICS
   ========================================= */

updateAnalytics();
