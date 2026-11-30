
chrome.runtime.onInstalled.addListener(() => {
    chrome.alarms.create("jobDeadlineCheck", {
        periodInMinutes: 60
    });

    checkDeadlines();
});

async function checkDeadlines() {
    const result = await chrome.storage.local.get([
        "jobs",
        "notifiedDeadlines"
    ]);

    const jobs = result.jobs || [];
    const notifiedDeadlines = result.notifiedDeadlines || {};

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const job of jobs) {
        if (!job.deadline) continue;

        const deadline = new Date(job.deadline + "T00:00:00");

        if (Number.isNaN(deadline.getTime())) continue;

        const daysLeft = Math.ceil(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        const notificationKey = `${job.id}-${job.deadline}`;

        if (
            daysLeft >= 0 &&
            daysLeft <= 2 &&
            !notifiedDeadlines[notificationKey]
        ) {
            chrome.notifications.create(notificationKey, {
                type: "basic",
                iconUrl: "icon.png",
                title: "Job Deadline Reminder",
                message: `${job.title} at ${job.company} — ${
                    daysLeft === 0
                        ? "Deadline is today!"
                        : `Deadline in ${daysLeft} day(s).`
                }`,
                priority: 2
            });

            notifiedDeadlines[notificationKey] = true;
        }
    }

    await chrome.storage.local.set({
        notifiedDeadlines
    });
}

chrome.alarms.onAlarm.addListener(alarm => {
    if (alarm.name === "jobDeadlineCheck") {
        checkDeadlines();
    }
});

chrome.runtime.onStartup.addListener(() => {
    checkDeadlines();
});
