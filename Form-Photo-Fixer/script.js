
// ========================================
// FORM PHOTO FIXER
// ========================================

// DOM elements
const imageInput = document.getElementById("imageInput");
const sourcePreview = document.getElementById("sourcePreview");
const emptyPreview = document.getElementById("emptyPreview");
const sourceInfo = document.getElementById("sourceInfo");

const resultPreview = document.getElementById("resultPreview");
const resultPlaceholder = document.getElementById("resultPlaceholder");
const resultInfo = document.getElementById("resultInfo");

const outputWidth = document.getElementById("outputWidth");
const outputHeight = document.getElementById("outputHeight");
const keepRatio = document.getElementById("keepRatio");

const cropX = document.getElementById("cropX");
const cropY = document.getElementById("cropY");
const cropWidth = document.getElementById("cropWidth");
const cropHeight = document.getElementById("cropHeight");

const formatSelect = document.getElementById("format");
const targetKB = document.getElementById("targetKB");
const quality = document.getElementById("quality");
const qualityValue = document.getElementById("qualityValue");

const processBtn = document.getElementById("processBtn");
const downloadBtn = document.getElementById("downloadBtn");
const resetCropBtn = document.getElementById("resetCropBtn");

const presetSelect = document.getElementById("preset");
const savePresetBtn = document.getElementById("savePresetBtn");
const savedPresets = document.getElementById("savedPresets");
const deletePresetBtn = document.getElementById("deletePresetBtn");

const statusMessage = document.getElementById("statusMessage");


// Application state
let activeType = "photo";
let originalImage = null;
let originalImageUrl = null;
let processedBlob = null;
let processedUrl = null;
let imageName = "form-image";


// ========================================
// HELPER FUNCTIONS
// ========================================

function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("error", isError);
}

function formatBytes(bytes) {
    if (bytes < 1024) {
        return bytes + " bytes";
    }

    return (bytes / 1024).toFixed(2) + " KB";
}

function getValidNumber(input, fallback, min, max) {
    const value = Number(input.value);

    if (!Number.isFinite(value)) {
        return fallback;
    }

    return Math.min(max, Math.max(min, Math.round(value)));
}

function getCropSettings() {
    const x = getValidNumber(cropX, 0, 0, 99);
    const y = getValidNumber(cropY, 0, 0, 99);

    const width = getValidNumber(cropWidth, 100, 1, 100 - x);
    const height = getValidNumber(cropHeight, 100, 1, 100 - y);

    cropX.value = x;
    cropY.value = y;
    cropWidth.value = width;
    cropHeight.value = height;

    return { x, y, width, height };
}

function getOutputDimensions() {
    const width = getValidNumber(outputWidth, 300, 1, 6000);
    const height = getValidNumber(outputHeight, 400, 1, 6000);

    outputWidth.value = width;
    outputHeight.value = height;

    return { width, height };
}

function clearProcessedImage() {
    processedBlob = null;

    if (processedUrl) {
        URL.revokeObjectURL(processedUrl);
        processedUrl = null;
    }

    resultPreview.hidden = true;
    resultPreview.removeAttribute("src");

    resultPlaceholder.hidden = false;
    resultInfo.textContent = "No processed image yet.";

    downloadBtn.disabled = true;
}


// ========================================
// PHOTO AND SIGNATURE TABS
// ========================================

document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(item => {
            item.classList.remove("active");
        });

        tab.classList.add("active");

        activeType = tab.dataset.type;

        clearProcessedImage();
        showStatus(
            activeType === "photo"
                ? "Photo mode selected."
                : "Signature mode selected."
        );

        resetCrop();
        updateDefaultSettings();
    });
});

function updateDefaultSettings() {
    if (activeType === "photo") {
        outputWidth.value = 300;
        outputHeight.value = 400;
        targetKB.value = 100;
        imageName = "form-photo";
    } else {
        outputWidth.value = 300;
        outputHeight.value = 100;
        targetKB.value = 50;
        imageName = "form-signature";
    }

    presetSelect.value = "";
}


// ========================================
// IMAGE UPLOAD
// ========================================

imageInput.addEventListener("change", event => {
    const file = event.target.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        showStatus("Please upload a JPG, PNG or WebP image.", true);
        imageInput.value = "";
        return;
    }

    // Limit original upload size to 15 MB
    if (file.size > 15 * 1024 * 1024) {
        showStatus("Image is too large. Maximum upload size is 15 MB.", true);
        imageInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = event => {
        const img = new Image();

        img.onload = () => {
            if (img.width * img.height > 40000000) {
                showStatus("Image dimensions are too large to process.", true);
                imageInput.value = "";
                return;
            }

            originalImage = img;

            if (originalImageUrl) {
                URL.revokeObjectURL(originalImageUrl);
            }

            originalImageUrl = event.target.result;

            sourcePreview.src = originalImageUrl;
            sourcePreview.hidden = false;
            emptyPreview.hidden = true;

            sourceInfo.textContent =
                `${file.name} | ${img.width} × ${img.height} px | ${formatBytes(file.size)}`;

            imageName = file.name.replace(/\.[^/.]+$/, "") || "form-image";

            clearProcessedImage();

            resetCrop();

            if (keepRatio.checked) {
                outputHeight.value = Math.max(
                    1,
                    Math.round(
                        Number(outputWidth.value) * img.height / img.width
                    )
                );
            }

            showStatus("Image uploaded successfully.");
        };

        img.onerror = () => {
            showStatus("Could not open this image.", true);
        };

        img.src = event.target.result;
    };

    reader.onerror = () => {
        showStatus("Unable to read the selected file.", true);
    };

    reader.readAsDataURL(file);
});


// ========================================
// CROP SETTINGS
// ========================================

function resetCrop() {
    cropX.value = 0;
    cropY.value = 0;
    cropWidth.value = 100;
    cropHeight.value = 100;
}

resetCropBtn.addEventListener("click", () => {
    resetCrop();
    clearProcessedImage();
    showStatus("Crop settings reset.");
});

[cropX, cropY, cropWidth, cropHeight].forEach(input => {
    input.addEventListener("input", () => {
        getCropSettings();
        clearProcessedImage();
    });
});


// ========================================
// KEEP ASPECT RATIO
// ========================================

outputWidth.addEventListener("input", () => {
    if (!keepRatio.checked || !originalImage) return;

    const crop = getCropSettings();

    const ratio =
        (originalImage.width * crop.width) /
        (originalImage.height * crop.height);

    const width = getValidNumber(outputWidth, 300, 1, 6000);

    outputHeight.value = Math.min(
        6000,
        Math.max(1, Math.round(width / ratio))
    );

    clearProcessedImage();
});

outputHeight.addEventListener("input", () => {
    if (!keepRatio.checked || !originalImage) return;

    const crop = getCropSettings();

    const ratio =
        (originalImage.width * crop.width) /
        (originalImage.height * crop.height);

    const height = getValidNumber(outputHeight, 400, 1, 6000);

    outputWidth.value = Math.min(
        6000,
        Math.max(1, Math.round(height * ratio))
    );

    clearProcessedImage();
});

keepRatio.addEventListener("change", clearProcessedImage);


// ========================================
// QUALITY DISPLAY
// ========================================

quality.addEventListener("input", () => {
    qualityValue.textContent = quality.value + "%";
    clearProcessedImage();
});

[formatSelect, targetKB].forEach(input => {
    input.addEventListener("change", clearProcessedImage);
});


// ========================================
// IMAGE PROCESSING
// ========================================

function canvasToBlob(canvas, mimeType, imageQuality) {
    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (blob) {
                resolve(blob);
            } else {
                reject(new Error("Image conversion failed."));
            }
        }, mimeType, imageQuality);
    });
}

async function compressImage(canvas, mimeType, desiredKB, initialQuality) {
    const targetBytes = desiredKB * 1024;

    // PNG does not support lossy quality adjustment
    if (mimeType === "image/png") {
        const blob = await canvasToBlob(canvas, mimeType);
        return {
            blob,
            reachedTarget: blob.size <= targetBytes
        };
    }

    let low = 0.05;
    let high = initialQuality;
    let bestBlob = await canvasToBlob(canvas, mimeType, low);

    if (bestBlob.size > targetBytes) {
        return {
            blob: bestBlob,
            reachedTarget: false
        };
    }

    for (let i = 0; i < 9; i++) {
        const middle = (low + high) / 2;

        const blob = await canvasToBlob(
            canvas,
            mimeType,
            middle
        );

        if (blob.size <= targetBytes) {
            bestBlob = blob;
            low = middle;
        } else {
            high = middle;
        }
    }

    return {
        blob: bestBlob,
        reachedTarget: true
    };
}


async function processImage() {
    if (!originalImage) {
        showStatus("Please upload an image first.", true);
        return;
    }

    try {
        processBtn.disabled = true;
        downloadBtn.disabled = true;

        showStatus("Processing your image...");

        const crop = getCropSettings();
        const dimensions = getOutputDimensions();

        const sourceX = originalImage.width * crop.x / 100;
        const sourceY = originalImage.height * crop.y / 100;

        const sourceWidth = originalImage.width * crop.width / 100;
        const sourceHeight = originalImage.height * crop.height / 100;

        const canvas = document.createElement("canvas");

        canvas.width = dimensions.width;
        canvas.height = dimensions.height;

        const context = canvas.getContext("2d");

        if (!context) {
            throw new Error("Canvas is not supported in this browser.");
        }

        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "high";

        // White background avoids transparent areas becoming black in JPEG
        if (formatSelect.value === "image/jpeg") {
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, canvas.width, canvas.height);
        }

        context.drawImage(
            originalImage,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            0,
            0,
            canvas.width,
            canvas.height
        );

        const mimeType = formatSelect.value;
        const desiredKB = getValidNumber(targetKB, 100, 1, 10000);
        const imageQuality = Number(quality.value) / 100;

        const result = await compressImage(
            canvas,
            mimeType,
            desiredKB,
            imageQuality
        );

        processedBlob = result.blob;

        if (processedUrl) {
            URL.revokeObjectURL(processedUrl);
        }

        processedUrl = URL.createObjectURL(processedBlob);

        resultPreview.src = processedUrl;
        resultPreview.hidden = false;
        resultPlaceholder.hidden = true;

        resultInfo.textContent =
            `Dimensions: ${canvas.width} × ${canvas.height} px | ` +
            `Format: ${mimeType.split("/")[1].toUpperCase()} | ` +
            `Size: ${formatBytes(processedBlob.size)}`;

        downloadBtn.disabled = false;

        if (result.reachedTarget) {
            showStatus("Image processed successfully. Target size reached or matched.");
        } else {
            showStatus(
                "Image processed, but the requested file size could not be reached. Try a larger target size or smaller dimensions.",
                true
            );
        }

    } catch (error) {
        console.error(error);
        showStatus(error.message || "Something went wrong while processing.", true);

    } finally {
        processBtn.disabled = false;
    }
}

processBtn.addEventListener("click", processImage);


// ========================================
// DOWNLOAD IMAGE
// ========================================

downloadBtn.addEventListener("click", () => {
    if (!processedBlob || !processedUrl) {
        showStatus("Please process an image first.", true);
        return;
    }

    const extensionMap = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    };

    const extension = extensionMap[processedBlob.type] || "jpg";

    const link = document.createElement("a");

    link.href = processedUrl;
    link.download = `${imageName}-fixed.${extension}`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    showStatus("Download started successfully.");
});


// ========================================
// QUICK PRESETS
// ========================================

const builtInPresets = {
    passport: {
        width: 300,
        height: 400,
        format: "image/jpeg",
        targetKB: 100,
        quality: 85,
        keepRatio: false
    },

    signature: {
        width: 300,
        height: 100,
        format: "image/jpeg",
        targetKB: 50,
        quality: 85,
        keepRatio: false
    },

    square: {
        width: 300,
        height: 300,
        format: "image/jpeg",
        targetKB: 100,
        quality: 85,
        keepRatio: false
    },

    custom: {
        width: 600,
        height: 800,
        format: "image/jpeg",
        targetKB: 200,
        quality: 90,
        keepRatio: false
    }
};

function applySettings(settings) {
    outputWidth.value = settings.width;
    outputHeight.value = settings.height;
    formatSelect.value = settings.format;
    targetKB.value = settings.targetKB;
    quality.value = settings.quality;
    qualityValue.textContent = settings.quality + "%";
    keepRatio.checked = settings.keepRatio;

    clearProcessedImage();
}

presetSelect.addEventListener("change", () => {
    const selected = presetSelect.value;

    if (!selected) return;

    applySettings(builtInPresets[selected]);

    showStatus(`${presetSelect.options[presetSelect.selectedIndex].text} preset applied.`);
});


// ========================================
// SAVE CUSTOM PRESETS
// ========================================

function getSavedPresets() {
    try {
        const data = JSON.parse(
            localStorage.getItem("formPhotoPresets") || "{}"
        );

        return data && typeof data === "object" && !Array.isArray(data)
            ? data
            : {};
    } catch {
        return {};
    }
}

function refreshPresetList() {
    const presets = getSavedPresets();

    savedPresets.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = Object.keys(presets).length
        ? "Choose saved preset"
        : "No saved presets";

    savedPresets.appendChild(defaultOption);

    Object.keys(presets).forEach(name => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        savedPresets.appendChild(option);
    });
}

savePresetBtn.addEventListener("click", () => {
    const name = prompt("Enter a name for your preset:");

    if (!name || !name.trim()) return;

    const presets = getSavedPresets();

    presets[name.trim()] = {
        width: getOutputDimensions().width,
        height: getOutputDimensions().height,
        format: formatSelect.value,
        targetKB: getValidNumber(targetKB, 100, 1, 10000),
        quality: Number(quality.value),
        keepRatio: keepRatio.checked
    };

    try {
        localStorage.setItem("formPhotoPresets", JSON.stringify(presets));
        refreshPresetList();
        savedPresets.value = name.trim();

        showStatus("Preset saved successfully.");
    } catch {
        showStatus("Could not save preset in browser storage.", true);
    }
});

savedPresets.addEventListener("change", () => {
    const name = savedPresets.value;

    if (!name) return;

    const presets = getSavedPresets();

    if (!presets[name]) return;

    applySettings(presets[name]);

    showStatus(`Preset "${name}" applied.`);
});

deletePresetBtn.addEventListener("click", () => {
    const name = savedPresets.value;

    if (!name) {
        showStatus("Select a saved preset first.", true);
        return;
    }

    const presets = getSavedPresets();

    delete presets[name];

    localStorage.setItem("formPhotoPresets", JSON.stringify(presets));

    refreshPresetList();

    showStatus("Preset deleted successfully.");
});


// ========================================
// INITIALIZE APPLICATION
// ========================================

refreshPresetList();

qualityValue.textContent = quality.value + "%";

showStatus("Welcome! Upload a photo or signature to get started.");
