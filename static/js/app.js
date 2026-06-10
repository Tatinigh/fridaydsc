/**
 * Digit Arithmetic — Frontend Logic
 * ===================================
 *
 * Canvas drawing (mouse + touch), image upload (file picker +
 * drag-and-drop), /predict API calls, digit display, and
 * arithmetic computation displayed as typeset equations.
 */

const API_URL = "/predict";

// ── State ──
const state = {
    digitA: null,
    digitB: null,
    modeA: "draw",
    modeB: "draw",
    uploadedFileA: null,
    uploadedFileB: null,
};

// ============================================================
// Canvas Drawing Engine
// ============================================================

/**
 * Initialize a drawable canvas with mouse and touch support.
 * White background, dark ink — like pen on paper.
 */
function initCanvas(canvasId, brushSliderId, brushValueId) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext("2d");
    const slider = document.getElementById(brushSliderId);
    const valueDisplay = document.getElementById(brushValueId);

    let isDrawing = false;
    let brushSize = parseInt(slider.value, 10);

    // White paper background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dark ink stroke
    ctx.strokeStyle = "#1C1E2E";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = brushSize;

    slider.addEventListener("input", () => {
        brushSize = parseInt(slider.value, 10);
        ctx.lineWidth = brushSize;
        valueDisplay.textContent = `${brushSize}px`;
    });

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        if (e.touches) {
            return {
                x: (e.touches[0].clientX - rect.left) * scaleX,
                y: (e.touches[0].clientY - rect.top) * scaleY,
            };
        }
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY,
        };
    }

    function startDraw(e) {
        e.preventDefault();
        isDrawing = true;
        const pos = getPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    }

    function draw(e) {
        if (!isDrawing) return;
        e.preventDefault();
        const pos = getPos(e);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    }

    function stopDraw() {
        isDrawing = false;
    }

    canvas.addEventListener("mousedown", startDraw);
    canvas.addEventListener("mousemove", draw);
    canvas.addEventListener("mouseup", stopDraw);
    canvas.addEventListener("mouseleave", stopDraw);

    canvas.addEventListener("touchstart", startDraw, { passive: false });
    canvas.addEventListener("touchmove", draw, { passive: false });
    canvas.addEventListener("touchend", stopDraw);

    return { canvas, ctx };
}

/**
 * Clear canvas back to white.
 */
function clearCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#1C1E2E";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
}

// ============================================================
// Upload / Drag-and-Drop
// ============================================================

function initUpload(target) {
    const dropZone = document.getElementById(`drop-zone-${target}`);
    const fileInput = document.getElementById(`file-input-${target}`);
    const clearBtn = document.getElementById(`clear-upload-${target}`);

    ["dragenter", "dragover"].forEach((evt) => {
        dropZone.addEventListener(evt, (e) => {
            e.preventDefault();
            dropZone.classList.add("dragover");
        });
    });

    ["dragleave", "drop"].forEach((evt) => {
        dropZone.addEventListener(evt, (e) => {
            e.preventDefault();
            dropZone.classList.remove("dragover");
        });
    });

    dropZone.addEventListener("drop", (e) => {
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith("image/")) {
            handleFile(file, target);
        }
    });

    dropZone.addEventListener("click", (e) => {
        if (e.target.closest(".browse-link")) return;
        fileInput.click();
    });

    fileInput.addEventListener("change", () => {
        if (fileInput.files[0]) {
            handleFile(fileInput.files[0], target);
        }
    });

    clearBtn.addEventListener("click", () => {
        clearUpload(target);
    });
}

function handleFile(file, target) {
    const preview = document.getElementById(`preview-${target}`);
    const dropZone = document.getElementById(`drop-zone-${target}`);
    const clearBtn = document.getElementById(`clear-upload-${target}`);

    if (target === "a") state.uploadedFileA = file;
    else state.uploadedFileB = file;

    const reader = new FileReader();
    reader.onload = (e) => {
        preview.src = e.target.result;
        preview.classList.remove("hidden");
        dropZone.classList.add("hidden");
        clearBtn.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
}

function clearUpload(target) {
    const preview = document.getElementById(`preview-${target}`);
    const dropZone = document.getElementById(`drop-zone-${target}`);
    const clearBtn = document.getElementById(`clear-upload-${target}`);
    const fileInput = document.getElementById(`file-input-${target}`);

    if (target === "a") state.uploadedFileA = null;
    else state.uploadedFileB = null;

    preview.src = "";
    preview.classList.add("hidden");
    clearBtn.classList.add("hidden");
    dropZone.classList.remove("hidden");
    fileInput.value = "";
}

// ============================================================
// Mode Toggle (Draw ↔ Upload)
// ============================================================

function initModeToggle(target) {
    const drawBtn = document.getElementById(`toggle-draw-${target}`);
    const uploadBtn = document.getElementById(`toggle-upload-${target}`);
    const canvasWrapper = document.getElementById(`canvas-wrapper-${target}`);
    const uploadWrapper = document.getElementById(`upload-wrapper-${target}`);

    drawBtn.addEventListener("click", () => {
        drawBtn.classList.add("active");
        uploadBtn.classList.remove("active");
        canvasWrapper.classList.remove("hidden");
        uploadWrapper.classList.add("hidden");
        if (target === "a") state.modeA = "draw";
        else state.modeB = "draw";
    });

    uploadBtn.addEventListener("click", () => {
        uploadBtn.classList.add("active");
        drawBtn.classList.remove("active");
        uploadWrapper.classList.remove("hidden");
        canvasWrapper.classList.add("hidden");
        if (target === "a") state.modeA = "upload";
        else state.modeB = "upload";
    });
}

// ============================================================
// Prediction
// ============================================================

async function recognizeDigit(target) {
    const mode = target === "a" ? state.modeA : state.modeB;

    if (mode === "draw") {
        const canvas = document.getElementById(`canvas-${target}`);
        const dataURL = canvas.toDataURL("image/png");
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: dataURL }),
        });
        if (!response.ok) throw new Error(`Server error: ${response.status}`);
        const data = await response.json();
        return data.digit;
    } else {
        const file = target === "a" ? state.uploadedFileA : state.uploadedFileB;
        if (!file) throw new Error("No file uploaded");
        const formData = new FormData();
        formData.append("image", file);
        const response = await fetch(API_URL, {
            method: "POST",
            body: formData,
        });
        if (!response.ok) throw new Error(`Server error: ${response.status}`);
        const data = await response.json();
        return data.digit;
    }
}

// ============================================================
// Arithmetic — displayed as typeset equations
// ============================================================

function updateArithmetic() {
    const hint = document.getElementById("arithmetic-hint");
    const a = state.digitA;
    const b = state.digitB;

    // Update the operand values in every equation row
    document.querySelectorAll(".eq-a").forEach((el) => {
        el.textContent = a !== null ? a : "?";
        el.classList.toggle("placeholder", a === null);
    });
    document.querySelectorAll(".eq-b").forEach((el) => {
        el.textContent = b !== null ? b : "?";
        el.classList.toggle("placeholder", b === null);
    });

    const addEl = document.getElementById("result-add");
    const subEl = document.getElementById("result-sub");
    const mulEl = document.getElementById("result-mul");
    const divEl = document.getElementById("result-div");
    const modEl = document.getElementById("result-mod");

    if (a === null || b === null) {
        hint.textContent = "Recognize both digits to see results";
        hint.style.opacity = "1";
        [addEl, subEl, mulEl, divEl, modEl].forEach((el) => {
            el.textContent = "—";
            el.classList.remove("computed");
        });
        document.querySelectorAll(".equation").forEach((t) => t.classList.remove("active"));
        return;
    }

    hint.style.opacity = "0";

    const results = {
        add: a + b,
        sub: a - b,
        mul: a * b,
        div: b !== 0 ? (a / b).toFixed(2).replace(/\.?0+$/, "") : "∞",
        mod: b !== 0 ? a % b : "∞",
    };

    const entries = [
        [addEl, results.add],
        [subEl, results.sub],
        [mulEl, results.mul],
        [divEl, results.div],
        [modEl, results.mod],
    ];

    entries.forEach(([el, val], i) => {
        setTimeout(() => {
            el.textContent = val;
            el.classList.add("computed");
            el.closest(".equation").classList.add("active");
        }, i * 80);
    });
}

// ============================================================
// Recognize Button Wiring
// ============================================================

function initRecognizeButton(target) {
    const btn = document.getElementById(`recognize-${target}`);
    const digitEl = document.getElementById(`digit-value-${target}`);

    btn.addEventListener("click", async () => {
        btn.classList.add("loading");
        btn.disabled = true;
        const originalText = btn.textContent;
        btn.textContent = "Recognizing…";

        try {
            const digit = await recognizeDigit(target);

            if (target === "a") state.digitA = digit;
            else state.digitB = digit;

            digitEl.textContent = digit;
            digitEl.classList.add("recognized");

            updateArithmetic();
        } catch (err) {
            console.error("Recognition error:", err);
            digitEl.textContent = "!";
            digitEl.classList.remove("recognized");
            digitEl.style.color = "#D9383E";
            setTimeout(() => {
                digitEl.style.color = "";
            }, 2000);
        } finally {
            btn.classList.remove("loading");
            btn.disabled = false;
            btn.textContent = originalText;
        }
    });
}

// ============================================================
// Init
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
    initCanvas("canvas-a", "brush-size-a", "brush-value-a");
    initCanvas("canvas-b", "brush-size-b", "brush-value-b");

    document.getElementById("clear-a").addEventListener("click", () => {
        clearCanvas("canvas-a");
        state.digitA = null;
        document.getElementById("digit-value-a").textContent = "?";
        document.getElementById("digit-value-a").classList.remove("recognized");
        updateArithmetic();
    });

    document.getElementById("clear-b").addEventListener("click", () => {
        clearCanvas("canvas-b");
        state.digitB = null;
        document.getElementById("digit-value-b").textContent = "?";
        document.getElementById("digit-value-b").classList.remove("recognized");
        updateArithmetic();
    });

    initModeToggle("a");
    initModeToggle("b");

    initUpload("a");
    initUpload("b");

    initRecognizeButton("a");
    initRecognizeButton("b");
});
