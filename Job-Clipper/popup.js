
let jobs = [];

const statusColumns = {
    Saved: "savedJobs",
    Applied: "appliedJobs",
    Interview: "interviewJobs",
    Result: "resultJobs"
};

// Load jobs from Chrome storage
async function loadJobs() {
    const data = await chrome.storage.local.get("jobs");
    jobs = data.jobs || [];
    renderJobs();
}

// Save jobs to Chrome storage
async function saveJobs() {
    await chrome.storage.local.set({ jobs });
    renderJobs();
}

// Update dashboard statistics
function updateStats() {
    document.getElementById("totalCount").textContent = jobs.length;

    document.getElementById("appliedCount").textContent =
        jobs.filter(job => job.status === "Applied").length;

    document.getElementById("interviewCount").textContent =
        jobs.filter(job => job.status === "Interview").length;

    document.getElementById("savedCount").textContent =
        jobs.filter(job => job.status === "Saved").length;

    document.getElementById("appliedBoardCount").textContent =
        jobs.filter(job => job.status === "Applied").length;

    document.getElementById("interviewBoardCount").textContent =
        jobs.filter(job => job.status === "Interview").length;

    document.getElementById("resultCount").textContent =
        jobs.filter(job => job.status === "Result").length;
}

// Create a job card
function createJobCard(job) {
    const card = document.createElement("div");
    card.className = "job-card";
    card.draggable = true;
    card.dataset.id = job.id;

    const title = document.createElement("h3");
    title.textContent = job.title;

    const company = document.createElement("p");
    company.textContent = "🏢 " + job.company;

    const deadline = document.createElement("p");
    deadline.textContent = job.deadline
        ? "📅 Deadline: " + job.deadline
        : "📅 No deadline";

    card.append(title, company, deadline);

    // Add job link only if it is a valid HTTP or HTTPS URL
    if (job.link) {
        try {
            const url = new URL(job.link);

            if (url.protocol === "http:" || url.protocol === "https:") {
                const link = document.createElement("a");
                link.href = url.href;
                link.textContent = "Open Opportunity ↗";
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                card.appendChild(link);
            }
        } catch {
            // Ignore invalid links
        }
    }

    // Change job status
    const statusSelect = document.createElement("select");

    ["Saved", "Applied", "Interview", "Result"].forEach(status => {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = status;

        if (job.status === status) {
            option.selected = true;
        }

        statusSelect.appendChild(option);
    });

    statusSelect.addEventListener("change", async () => {
        const selectedJob = jobs.find(item => item.id === job.id);

        if (selectedJob) {
            selectedJob.status = statusSelect.value;
            await saveJobs();
        }
    });

    card.appendChild(statusSelect);

    // Delete job
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", async () => {
        jobs = jobs.filter(item => item.id !== job.id);
        await saveJobs();
    });

    card.appendChild(deleteButton);

    // Drag and drop
    card.addEventListener("dragstart", event => {
        event.dataTransfer.setData("text/plain", job.id);
        event.dataTransfer.effectAllowed = "move";
    });

    return card;
}

// Render jobs into their respective columns
function renderJobs() {
    const searchTerm = document
        .getElementById("searchInput")
        .value.toLowerCase()
        .trim();

    Object.values(statusColumns).forEach(id => {
        document.getElementById(id).replaceChildren();
    });

    const filteredJobs = jobs.filter(job => {
        const title = (job.title || "").toLowerCase();
        const company = (job.company || "").toLowerCase();

        return title.includes(searchTerm) ||
            company.includes(searchTerm);
    });

    Object.entries(statusColumns).forEach(([status, columnId]) => {
        const column = document.getElementById(columnId);

        const matchingJobs = filteredJobs.filter(
            job => job.status === status
        );

        if (matchingJobs.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "empty-message";
            emptyMessage.textContent = "No opportunities yet";
            column.appendChild(emptyMessage);
        } else {
            matchingJobs.forEach(job => {
                column.appendChild(createJobCard(job));
            });
        }
    });

    updateStats();
}

// Drag-and-drop column handling
document.querySelectorAll(".board-column").forEach(column => {

    column.addEventListener("dragover", event => {
        event.preventDefault();
        column.classList.add("drag-over");
    });

    column.addEventListener("dragleave", () => {
        column.classList.remove("drag-over");
    });

    column.addEventListener("drop", async event => {
        event.preventDefault();
        column.classList.remove("drag-over");

        const jobId = event.dataTransfer.getData("text/plain");
        const newStatus = column.dataset.status;

        const selectedJob = jobs.find(job => job.id === jobId);

        if (selectedJob && newStatus) {
            selectedJob.status = newStatus;
            await saveJobs();
        }
    });
});

// Show manual entry form
document.getElementById("addManualBtn").addEventListener("click", () => {
    document.getElementById("jobForm").classList.remove("hidden");
});

// Hide manual entry form
document.getElementById("cancelBtn").addEventListener("click", () => {
    document.getElementById("jobForm").classList.add("hidden");
});

// Save manually entered job
document.getElementById("saveJobBtn").addEventListener("click", async () => {
    const title = document.getElementById("jobTitle").value.trim();
    const company = document.getElementById("company").value.trim();
    const link = document.getElementById("jobLink").value.trim();
    const deadline = document.getElementById("deadline").value;
    const status = document.getElementById("status").value;

    if (!title || !company) {
        alert("Please enter both job title and company name.");
        return;
    }

    if (link) {
        try {
            const url = new URL(link);

            if (url.protocol !== "http:" && url.protocol !== "https:") {
                throw new Error("Invalid URL");
            }
        } catch {
            alert("Please enter a valid HTTP or HTTPS job URL.");
            return;
        }
    }

    const newJob = {
        id: crypto.randomUUID(),
        title,
        company,
        link,
        deadline,
        status,
        createdAt: new Date().toISOString()
    };

    jobs.push(newJob);

    await saveJobs();

    document.getElementById("jobTitle").value = "";
    document.getElementById("company").value = "";
    document.getElementById("jobLink").value = "";
    document.getElementById("deadline").value = "";
    document.getElementById("status").value = "Saved";

    document.getElementById("jobForm").classList.add("hidden");
});

// Search jobs
document.getElementById("searchInput").addEventListener("input", () => {
    renderJobs();
});

// Save current webpage as a job
document.getElementById("saveCurrentBtn").addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (!tab || !tab.url || !/^https?:\/\//i.test(tab.url)) {
        alert("Please open a job webpage before saving it.");
        return;
    }

    // Fallback uses the current tab's title and URL
    function saveDetectedJob(details) {
        const title = (details.title || tab.title || "Untitled Opportunity").trim();
        const company = (details.company || "Unknown Company").trim();

        const newJob = {
            id: crypto.randomUUID(),
            title,
            company,
            link: tab.url,
            deadline: "",
            status: "Saved",
            createdAt: new Date().toISOString()
        };

        jobs.push(newJob);

        saveJobs().then(() => {
            alert("Opportunity saved successfully!");
        });
    }

    chrome.tabs.sendMessage(
        tab.id,
        { action: "GET_JOB_DETAILS" },
        response => {
            if (chrome.runtime.lastError || !response) {
                saveDetectedJob({
                    title: tab.title,
                    company: "Unknown Company"
                });
            } else {
                saveDetectedJob(response);
            }
        }
    );
});

// Export jobs as CSV
document.getElementById("exportBtn").addEventListener("click", () => {
    if (jobs.length === 0) {
        alert("There are no jobs to export.");
        return;
    }

    const headers = [
        "Title",
        "Company",
        "Link",
        "Deadline",
        "Status"
    ];

    const rows = jobs.map(job => [
        job.title,
        job.company,
        job.link,
        job.deadline,
        job.status
    ]);

    function escapeCSV(value) {
        return `"${String(value || "").replace(/"/g, '""')}"`;
    }

    const csvContent = [
        headers,
        ...rows
    ]
        .map(row => row.map(escapeCSV).join(","))
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = "job-clipper-opportunities.csv";

    downloadLink.click();

    URL.revokeObjectURL(url);
});

// Start the extension dashboard
loadJobs();
