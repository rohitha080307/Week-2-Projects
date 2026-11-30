
const fields = [
    "fullName",
    "jobTitle",
    "email",
    "phone",
    "location",
    "linkedin",
    "github",
    "summary",
    "experience",
    "education",
    "projects",
    "skills",
    "certifications",
    "languages",
    "template"
];

const previewFields = {
    summary: "previewSummary",
    experience: "previewExperience",
    education: "previewEducation",
    projects: "previewProjects",
    skills: "previewSkills",
    certifications: "previewCertifications",
    languages: "previewLanguages"
};

const form = document.getElementById("resumeForm");
const saveBtn = document.getElementById("saveBtn");
const loadBtn = document.getElementById("loadBtn");
const exportBtn = document.getElementById("exportBtn");
const fileInput = document.getElementById("fileInput");

const resumePreview = document.getElementById("resumePreview");


// Collect all form information
function collectResumeData() {
    const data = {};

    fields.forEach(field => {
        data[field] = document.getElementById(field).value;
    });

    return data;
}


// Update the resume preview
function updateResume() {
    const data = collectResumeData();

    document.getElementById("previewName").textContent =
        data.fullName || "Your Name";

    document.getElementById("previewTitle").textContent =
        data.jobTitle || "Your Professional Title";

    const contactDetails = [
        data.email,
        data.phone,
        data.location,
        data.linkedin,
        data.github
    ].filter(Boolean);

    document.getElementById("previewContact").textContent =
        contactDetails.join(" | ") || "Add your contact details";

    Object.keys(previewFields).forEach(field => {
        const previewId = previewFields[field];

        document.getElementById(previewId).textContent =
            data[field] || `Your ${field} will appear here.`;
    });

    resumePreview.className = "resume " + (data.template || "classic");

    saveToLocalStorage();
}


// Save data automatically in browser storage
function saveToLocalStorage() {
    const data = collectResumeData();

    localStorage.setItem("resumeData", JSON.stringify(data));
}


// Restore saved data from browser storage
function restoreResumeData() {
    const savedData = localStorage.getItem("resumeData");

    if (!savedData) {
        updateResume();
        return;
    }

    try {
        const data = JSON.parse(savedData);

        fields.forEach(field => {
            if (data[field] !== undefined) {
                document.getElementById(field).value = data[field];
            }
        });

        updateResume();

    } catch (error) {
        console.error("Could not restore saved resume:", error);
    }
}


// Download resume information as JSON
function saveData() {
    const data = collectResumeData();

    const file = new Blob(
        [JSON.stringify(data, null, 4)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");
    link.href = url;
    link.download = "my-resume-data.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}


// Open the file picker
function openFilePicker() {
    fileInput.click();
}


// Load information from a selected JSON file
function loadData(event) {
    const file = event.target.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);

            if (
                typeof data !== "object" ||
                data === null ||
                Array.isArray(data)
            ) {
                throw new Error("Invalid resume data");
            }

            fields.forEach(field => {
                const input = document.getElementById(field);

                if (typeof data[field] === "string") {
                    input.value = data[field];
                }
            });

            updateResume();

            alert("Resume data loaded successfully!");

        } catch (error) {
            alert("Invalid JSON file. Please select a valid resume backup.");
            console.error("Load error:", error);

        } finally {
            // Allows the same file to be selected again
            fileInput.value = "";
        }
    };

    reader.onerror = function() {
        alert("Unable to read the selected file.");
        fileInput.value = "";
    };

    reader.readAsText(file);
}


// Export resume as PDF
function exportPDF() {
    window.print();
}


// Live update whenever a field changes
form.addEventListener("input", updateResume);
form.addEventListener("change", updateResume);


// Button event listeners
saveBtn.addEventListener("click", saveData);
loadBtn.addEventListener("click", openFilePicker);
fileInput.addEventListener("change", loadData);
exportBtn.addEventListener("click", exportPDF);


// Restore previously saved information on page load
restoreResumeData();
