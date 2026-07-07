// -------------------------------
// Color Blindness Matrices
// -------------------------------

const MATRICES = {
    protanopia: [
        0.56667, 0.43333, 0,
        0.55833, 0.44167, 0,
        0, 0.24167, 0.75833
    ],

    deuteranopia: [
        0.625, 0.375, 0,
        0.70, 0.30, 0,
        0, 0.30, 0.70
    ],

    tritanopia: [
        0.95, 0.05, 0,
        0, 0.43333, 0.56667,
        0, 0.475, 0.525
    ],

    achromatopsia: [
        0.299, 0.587, 0.114,
        0.299, 0.587, 0.114,
        0.299, 0.587, 0.114
    ]
};

// -------------------------------
// Information Box
// -------------------------------

const MODE_INFO = {

    original: {
        title: "Original Vision",
        desc: "Normal trichromatic vision using red, green and blue cone cells."
    },

    protanopia: {
        title: "Protanopia (Red Blind)",
        desc: "People have difficulty distinguishing reds from greens because L-cones are absent."
    },

    deuteranopia: {
        title: "Deuteranopia (Green Blind)",
        desc: "Green-sensitive cones are absent, making red and green shades difficult to distinguish."
    },

    tritanopia: {
        title: "Tritanopia (Blue Blind)",
        desc: "Blue-sensitive cones are absent. Blues and greens often appear similar."
    },

    achromatopsia: {
        title: "Achromatopsia",
        desc: "Complete color blindness. Vision appears entirely grayscale."
    }

};

// -------------------------------
// DOM Helper
// -------------------------------

const $ = (id) => document.getElementById(id);

// -------------------------------
// DOM Elements
// -------------------------------

const uploadArea = $("uploadArea");
const fileInput = $("fileInput");

const controls = $("controls");

const viewerEmpty = $("viewerEmpty");
const viewerContent = $("viewerContent");

const viewSingle = $("viewSingle");
const viewSplit = $("viewSplit");

const mainCanvas = $("mainCanvas");
const originalCanvas = $("originalCanvas");
const simCanvas = $("simCanvas");

const splitView = $("splitView");

const modeTabs = $("modeTabs");

const currentModeLabel = $("currentModeLabel");
const simLabel = $("simLabel");

const infoTitle = $("infoTitle");
const infoDesc = $("infoDesc");

const changeImageBtn = $("changeImageBtn");
const changeImageWrapper = $("changeImageWrapper");

// -------------------------------
// App State
// -------------------------------

let sourceImage = null;

let currentMode = "original";

let isSplitView = false;

// -------------------------------
// Utility Functions
// -------------------------------

function clamp(value) {

    return Math.min(
        255,
        Math.max(
            0,
            Math.round(value)
        )
    );

}

function clearCanvas(ctx, width, height) {

    ctx.clearRect(
        0,
        0,
        width,
        height
    );

}

function enableHighQuality(ctx) {

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

}

// -------------------------------
// Load Image
// -------------------------------

function loadImage(file) {

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        alert("Please upload an image.");
        return;

    }

    const reader = new FileReader();

    reader.onload = function (event) {

        const img = new Image();

        img.onload = function () {

            sourceImage = img;

            uploadArea.style.display = "none";

            if (changeImageWrapper) {
                changeImageWrapper.classList.remove("hidden");
            }

            controls.classList.add("visible");

            viewerEmpty.classList.add("hidden");

            viewerContent.classList.remove("hidden");

            render();

        };

        img.src = event.target.result;

    };

    reader.readAsDataURL(file);

}

// -------------------------------
// Draw Original Image
// -------------------------------

function drawImageToCanvas(canvas, image) {

    const ctx = canvas.getContext("2d");

    const width = image.naturalWidth;
    const height = image.naturalHeight;

    canvas.width = width;
    canvas.height = height;

    enableHighQuality(ctx);

    clearCanvas(ctx, width, height);

    ctx.drawImage(
        image,
        0,
        0,
        width,
        height
    );

}
// -------------------------------
// Apply Color Matrix
// -------------------------------

function applyMatrix(ctx, width, height, matrix) {

    const imageData = ctx.getImageData(0, 0, width, height);

    const pixels = imageData.data;

    for (let i = 0; i < pixels.length; i += 4) {

        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];

        pixels[i] = clamp(
            r * matrix[0] +
            g * matrix[1] +
            b * matrix[2]
        );

        pixels[i + 1] = clamp(
            r * matrix[3] +
            g * matrix[4] +
            b * matrix[5]
        );

        pixels[i + 2] = clamp(
            r * matrix[6] +
            g * matrix[7] +
            b * matrix[8]
        );

    }

    ctx.putImageData(imageData, 0, 0);

}

// -------------------------------
// Draw Simulated Image
// -------------------------------

function drawSimulation(canvas, mode) {

    if (!sourceImage) return;

    drawImageToCanvas(canvas, sourceImage);

    if (mode === "original") return;

    const ctx = canvas.getContext("2d");

    applyMatrix(

        ctx,

        canvas.width,

        canvas.height,

        MATRICES[mode]

    );

}

// -------------------------------
// Responsive Canvas Size
// -------------------------------

function resizeCanvasDisplay(canvas) {

    const parent = canvas.parentElement;

    const maxWidth = parent.clientWidth;

    const ratio = canvas.height / canvas.width;

    let width = maxWidth;

    if (width > 800) {

        width = 800;

    }

    canvas.style.width = width + "px";

    canvas.style.height = (width * ratio) + "px";

}

// -------------------------------
// Update Info Box
// -------------------------------

function updateInfo() {

    const info = MODE_INFO[currentMode];

    infoTitle.textContent = info.title;

    infoDesc.textContent = info.desc;

}

// -------------------------------
// Single View Render
// -------------------------------

function renderSingleView() {

    viewSplit.classList.remove("visible");

    viewSplit.classList.add("hidden");

    viewSingle.classList.remove("hidden");

    drawSimulation(

        mainCanvas,

        currentMode

    );

    resizeCanvasDisplay(mainCanvas);

    currentModeLabel.textContent = currentMode;

}

// -------------------------------
// Split View Render
// -------------------------------

function renderSplitView() {

    viewSingle.classList.add("hidden");

    viewSplit.classList.remove("hidden");

    viewSplit.classList.add("visible");

    drawImageToCanvas(

        originalCanvas,

        sourceImage

    );

    drawSimulation(

        simCanvas,

        currentMode

    );

    resizeCanvasDisplay(originalCanvas);

    resizeCanvasDisplay(simCanvas);

    simLabel.textContent = currentMode;

}

// -------------------------------
// Main Render Function
// -------------------------------

function render() {

    if (!sourceImage) {

        return;

    }

    isSplitView = splitView.checked;

    if (isSplitView) {

        renderSplitView();

    } else {

        renderSingleView();

    }

    updateInfo();

}
// -------------------------------
// Mode Switching
// -------------------------------

modeTabs.addEventListener("click", (event) => {

    const button = event.target.closest(".mode-tab");

    if (!button) return;

    modeTabs
        .querySelectorAll(".mode-tab")
        .forEach(tab => tab.classList.remove("active"));

    button.classList.add("active");

    currentMode = button.dataset.mode;

    render();

});

// -------------------------------
// Split View Toggle
// -------------------------------

splitView.addEventListener("change", () => {

    isSplitView = splitView.checked;

    render();

});

// -------------------------------
// File Upload
// -------------------------------

fileInput.addEventListener("change", (event) => {

    const file = event.target.files[0];

    if (!file) return;

    loadImage(file);

});

// -------------------------------
// Change Image Button
// -------------------------------

if (changeImageBtn) {

    changeImageBtn.addEventListener("click", () => {

        fileInput.value = "";

        fileInput.click();

    });

}

// -------------------------------
// Window Resize
// -------------------------------

window.addEventListener("resize", () => {

    if (!sourceImage) return;

    render();

});

// -------------------------------
// Keyboard Shortcuts
// -------------------------------

document.addEventListener("keydown", (event) => {

    if (!sourceImage) return;

    switch (event.key.toLowerCase()) {

        case "1":
            currentMode = "original";
            break;

        case "2":
            currentMode = "protanopia";
            break;

        case "3":
            currentMode = "deuteranopia";
            break;

        case "4":
            currentMode = "tritanopia";
            break;

        case "5":
            currentMode = "achromatopsia";
            break;

        default:
            return;

    }

    modeTabs
        .querySelectorAll(".mode-tab")
        .forEach(tab => {

            tab.classList.toggle(
                "active",
                tab.dataset.mode === currentMode
            );

        });

    render();

});

// -------------------------------
// Reset Function
// -------------------------------

function resetViewer() {

    sourceImage = null;

    currentMode = "original";

    splitView.checked = false;

    isSplitView = false;

    viewerContent.classList.add("hidden");

    viewerEmpty.classList.remove("hidden");

    controls.classList.remove("visible");

    uploadArea.style.display = "block";

    if (changeImageWrapper) {

        changeImageWrapper.classList.add("hidden");

    }

    modeTabs
        .querySelectorAll(".mode-tab")
        .forEach(tab => {

            tab.classList.toggle(
                "active",
                tab.dataset.mode === "original"
            );

        });

    infoTitle.textContent = MODE_INFO.original.title;

    infoDesc.textContent = MODE_INFO.original.desc;

}
// -------------------------------
// Prevent Browser Default Drag Behaviour
// -------------------------------

["dragenter", "dragover", "dragleave", "drop"].forEach(eventName => {

    document.addEventListener(eventName, event => {

        event.preventDefault();
        event.stopPropagation();

    });

});

// -------------------------------
// Upload Area Highlight
// -------------------------------

uploadArea.addEventListener("dragenter", () => {

    uploadArea.classList.add("dragover");

});

uploadArea.addEventListener("dragover", () => {

    uploadArea.classList.add("dragover");

});

uploadArea.addEventListener("dragleave", () => {

    uploadArea.classList.remove("dragover");

});

uploadArea.addEventListener("drop", event => {

    uploadArea.classList.remove("dragover");

    const files = event.dataTransfer.files;

    if (!files.length) return;

    loadImage(files[0]);

});

// -------------------------------
// Click Upload Area
// -------------------------------

uploadArea.addEventListener("click", event => {

    if (event.target === fileInput) return;

    fileInput.click();

});

// -------------------------------
// Paste Image Support
// -------------------------------

document.addEventListener("paste", event => {

    const items = event.clipboardData.items;

    for (const item of items) {

        if (item.type.startsWith("image/")) {

            const file = item.getAsFile();

            loadImage(file);

            break;

        }

    }

});

// -------------------------------
// Double Click Viewer to Reset
// -------------------------------

const viewer = $("viewer");

viewer.addEventListener("dblclick", () => {

    if (!sourceImage) return;

    if (confirm("Remove current image?")) {

        resetViewer();

    }

});

// -------------------------------
// Escape Key = Reset
// -------------------------------

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        if (sourceImage) {

            resetViewer();

        }

    }

});

// -------------------------------
// Initial Info
// -------------------------------

function initialize() {

    viewerContent.classList.add("hidden");

    viewerEmpty.classList.remove("hidden");

    controls.classList.remove("visible");

    viewSplit.classList.add("hidden");

    viewSingle.classList.remove("hidden");

    infoTitle.textContent = MODE_INFO.original.title;

    infoDesc.textContent = MODE_INFO.original.desc;

    if (changeImageWrapper) {

        changeImageWrapper.classList.add("hidden");

    }

}

initialize();
