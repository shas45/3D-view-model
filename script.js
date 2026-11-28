import * as THREE from "three";

import { OrbitControls } from
    "three/addons/controls/OrbitControls.js";

import { enableHandControls } from "./hand-controls.js";

import { createMotherboardLevels } from
    "./models/motherboard-levels.js";

import { createCpuLevels } from
    "./models/cpu-levels.js";

import { createMicroprocessorLevels } from
    "./models/microprocessor-levels.js";

import { createOsLevels } from
    "./models/os-levels.js";

import {createVmPagingLevels} from
    "./models/vm-paging-levels.js"

import { createPagingSwapAnimLevels } from
    "./models/paging-swap-anim.js";

// ==========================================
// HTML ELEMENTS
// ==========================================

const container = document.getElementById("scene");
const video = document.getElementById("webcam");
const startButton = document.getElementById("start-camera");
const statusText = document.getElementById("status");
const modelSelect = document.getElementById("model-select");
const toggleTagsButton = document.getElementById("toggle-tags");
const explodeSlider = document.getElementById("explode-slider");
const explodeValue = document.getElementById("explode-value");
const toolbarTitle = document.querySelector(".toolbar h2");
const modelActionsContainer = document.getElementById("model-actions");

const noteCard = document.getElementById("layer-note-card");
const noteTitle = document.getElementById("layer-note-title");
const noteBody = document.getElementById("layer-note-body");
const closeNoteButton = document.getElementById("close-layer-note");
const presetButtons = Array.from(document.querySelectorAll(".preset-btn"));

// ==========================================
// MODEL REGISTRY
// ==========================================

const MODEL_REGISTRY = {
    motherboard: createMotherboardLevels,
    cpu: createCpuLevels,
    microprocessor: createMicroprocessorLevels,
    os: createOsLevels,
    vmPaging: createVmPagingLevels,
    pagingSwap: createPagingSwapAnimLevels
};

// ==========================================
// SCENE
// ==========================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x050b16);

// ==========================================
// CAMERA
// ==========================================

const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(12, 10, 15);
camera.lookAt(0, 1, 0);

// ==========================================
// RENDERER
// ==========================================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.setSize(
    container.clientWidth,
    container.clientHeight
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

container.appendChild(renderer.domElement);

// ==========================================
// LIGHTING
// ==========================================

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    1.5
);

scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    3
);

directionalLight.position.set(10, 15, 10);
directionalLight.castShadow = true;

scene.add(directionalLight);

const fillLight = new THREE.PointLight(
    0x2878ff,
    30,
    50
);

fillLight.position.set(-10, 5, -10);

scene.add(fillLight);

// ==========================================
// MOUSE CONTROLS
// ==========================================

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.enableZoom = true;
controls.enableRotate = true;
controls.enablePan = true;

controls.minDistance = 8;
controls.maxDistance = 60;
controls.zoomSpeed = 1.5;

controls.target.set(0, 1, 0);

controls.update();

// ==========================================
// CAMERA PRESETS & SMOOTH TRANSITIONS
// ==========================================

const CAMERA_PRESETS = {
    overview: {
        position: new THREE.Vector3(12, 10, 15),
        target: new THREE.Vector3(0, 1, 0)
    },
    side: {
        position: new THREE.Vector3(18, 2.2, 0.01),
        target: new THREE.Vector3(0, 1.2, 0)
    },
    top: {
        position: new THREE.Vector3(0.01, 21, 3.5),
        target: new THREE.Vector3(0, 1, 0)
    }
};

let cameraTransition = null;

function setActivePresetButton(presetKey) {
    for (const btn of presetButtons) {
        btn.classList.toggle("active", btn.dataset.preset === presetKey);
    }
}

function goToCameraPreset(presetKey) {
    const preset = CAMERA_PRESETS[presetKey];
    if (!preset) return;

    cameraTransition = {
        endPos: preset.position.clone(),
        endTarget: preset.target.clone(),
        alpha: 0
    };
    setActivePresetButton(presetKey);
}

for (const btn of presetButtons) {
    btn.addEventListener("click", () => {
        goToCameraPreset(btn.dataset.preset);
    });
}

controls.addEventListener("start", () => {
    cameraTransition = null;
});

// ==========================================
// EXPLODE, TAG VISIBILITY & MODEL SWITCHING
// ==========================================

let activeModel = null;
let activeModelKey = null;
let handController = null;
let starting = false;
let showTags = true;
let isDraggingSlider = false;

// ==========================================
// RAYCASTING, HOVER HIGHLIGHT & STUDY NOTES
// ==========================================

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

let hoveredLevel = null;
let selectedLevel = null;
let pointerDownPos = { x: 0, y: 0 };

function findParentLevel(object) {
    const levels = activeModel?.userData?.levels || [];
    let current = object;
    while (current) {
        if (levels.includes(current)) {
            return current;
        }
        current = current.parent;
    }
    return null;
}

function getHitLevelFromEvent(event) {
    if (!activeModel) return null;

    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    pointerNDC.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(activeModel.children, true);

    const meshHit = hits.find(
        (hit) => !hit.object.isSprite && !hit.object.userData?.isPartTag
    );

    return meshHit ? findParentLevel(meshHit.object) : null;
}

function updateLevelHighlights() {
    const levels = activeModel?.userData?.levels || [];
    const t = THREE.MathUtils.clamp(activeModel?.userData?.explode ?? 1, 0, 1);

    for (const level of levels) {
        const baseY = THREE.MathUtils.lerp(
            level.userData.assembledY ?? level.position.y,
            level.userData.explodedY ?? level.position.y,
            t
        );

        const isSelected = level === selectedLevel;
        const isHovered = level === hoveredLevel;

        const liftY = isSelected ? 0.18 : isHovered ? 0.12 : 0;
        const shiftZ = isSelected ? 0.28 : isHovered ? 0.18 : 0;

        level.position.y = THREE.MathUtils.lerp(level.position.y, baseY + liftY, 0.22);
        level.position.z = THREE.MathUtils.lerp(level.position.z, shiftZ, 0.22);
    }
}

function clearLayerNote() {
    selectedLevel = null;
    if (noteCard) {
        noteCard.hidden = true;
    }
}

function showLayerNote(level) {
    if (!level || !noteCard || !noteTitle || !noteBody) return;

    selectedLevel = level;
    noteTitle.textContent = level.userData?.levelName || level.name || "Selected Layer";
    noteBody.textContent =
        level.userData?.note ||
        `Inspecting ${level.userData?.levelName || "layer"} within ${activeModel?.userData?.title || "current model"}.`;
    noteCard.hidden = false;
}

closeNoteButton?.addEventListener("click", clearLayerNote);

renderer.domElement.addEventListener("pointermove", (event) => {
    hoveredLevel = getHitLevelFromEvent(event);
    renderer.domElement.style.cursor = hoveredLevel ? "pointer" : "grab";
});

renderer.domElement.addEventListener("pointerleave", () => {
    hoveredLevel = null;
    renderer.domElement.style.cursor = "grab";
});

renderer.domElement.addEventListener("pointerdown", (event) => {
    pointerDownPos = { x: event.clientX, y: event.clientY };
});

renderer.domElement.addEventListener("pointerup", (event) => {
    const dist = Math.hypot(
        event.clientX - pointerDownPos.x,
        event.clientY - pointerDownPos.y
    );
    if (dist > 5 || !activeModel) return;

    const level = getHitLevelFromEvent(event);
    if (level) {
        showLayerNote(level);
    } else {
        clearLayerNote();
    }
});

// ==========================================
// MODEL STATE & SWITCHING
// ==========================================

function renderModelActions(model) {
    if (!modelActionsContainer) return;
    modelActionsContainer.innerHTML = "";

    const actions = model?.userData?.actions || [];
    for (const act of actions) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tag-btn";
        btn.textContent = act.label;
        btn.addEventListener("click", () => {
            model?.userData?.[act.method]?.();
        });
        modelActionsContainer.appendChild(btn);
    }
}

function setModelExplode(factor, { fromGesture = false } = {}) {
    const clamped = THREE.MathUtils.clamp(factor, 0, 1);
    const pct = Math.round(clamped * 100);

    activeModel?.userData?.setExplode?.(clamped);

    if (explodeValue) {
        explodeValue.textContent = `${pct}%`;
    }

    if (explodeSlider && (!fromGesture || !isDraggingSlider)) {
        explodeSlider.value = String(pct);
    }
}

function syncTagButton() {
    if (!toggleTagsButton) return;

    toggleTagsButton.textContent = showTags ? "Tags: ON" : "Tags: OFF";
    toggleTagsButton.classList.toggle("active", showTags);
    toggleTagsButton.setAttribute("aria-pressed", String(showTags));
}

function applyTagVisibility(model = activeModel) {
    model?.userData?.setTagsVisible?.(showTags);
    syncTagButton();
}

function switchModel(modelKey) {
    const createModel = MODEL_REGISTRY[modelKey] || MODEL_REGISTRY.motherboard;

    clearLayerNote();
    hoveredLevel = null;

    if (activeModel) {
        scene.remove(activeModel);
        activeModel.userData?.dispose?.();
        activeModel = null;
    }

    activeModelKey = modelKey in MODEL_REGISTRY ? modelKey : "motherboard";
    activeModel = createModel();
    scene.add(activeModel);

    renderModelActions(activeModel);

    // Preserve tag visibility across model switches
    applyTagVisibility(activeModel);

    // Sync explode slider and hand controller with the new model's explode state
    const initialExplode = activeModel.userData?.explode ?? 1;
    setModelExplode(initialExplode);
    handController?.setExplode?.(initialExplode);

    if (modelSelect && modelSelect.value !== activeModelKey) {
        modelSelect.value = activeModelKey;
    }

    if (toolbarTitle && activeModel.userData?.title) {
        toolbarTitle.textContent = activeModel.userData.title;
    }

    if (handController?.setObject) {
        handController.setObject(activeModel);
    }

    if (!handController) {
        statusText.textContent =
            `● Ready to explore ${activeModel.userData?.title || activeModelKey}`;
    }
}

window.switchStudyModel = switchModel;

explodeSlider?.addEventListener("pointerdown", () => {
    isDraggingSlider = true;
});

explodeSlider?.addEventListener("pointerup", () => {
    isDraggingSlider = false;
});

explodeSlider?.addEventListener("change", () => {
    isDraggingSlider = false;
});

explodeSlider?.addEventListener("input", (event) => {
    const factor = Number(event.target.value) / 100;
    setModelExplode(factor);
    handController?.setExplode?.(factor);
});

toggleTagsButton?.addEventListener("click", () => {
    showTags = !showTags;
    applyTagVisibility();
});

if (modelSelect) {
    modelSelect.addEventListener("change", (event) => {
        switchModel(event.target.value);
    });
}

switchModel(modelSelect?.value || "motherboard");

// ==========================================
// ANIMATION
// ==========================================

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();

    if (cameraTransition) {
        cameraTransition.alpha = Math.min(cameraTransition.alpha + dt * 2.4, 1);
        const ease = 1 - Math.pow(1 - cameraTransition.alpha, 3);

        camera.position.lerp(cameraTransition.endPos, ease * 0.18);
        controls.target.lerp(cameraTransition.endTarget, ease * 0.18);

        const posDone = camera.position.distanceTo(cameraTransition.endPos) < 0.05;
        const tgtDone = controls.target.distanceTo(cameraTransition.endTarget) < 0.05;

        if (cameraTransition.alpha >= 1 || (posDone && tgtDone)) {
            camera.position.copy(cameraTransition.endPos);
            controls.target.copy(cameraTransition.endTarget);
            cameraTransition = null;
        }
    }

    controls.update();
    updateLevelHighlights();

    activeModel?.userData?.update?.(dt);
    activeModel?.userData?.updateParallax?.(
        activeModel.rotation.y,
        activeModel.rotation.x
    );

    renderer.render(scene, camera);
}

animate();

// ==========================================
// RESPONSIVE SCREEN
// ==========================================

window.addEventListener("resize", () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
});

// ==========================================
// BUTTON APPEARANCE
// ==========================================

function updateButton(isActive) {
    if (isActive) {
        startButton.textContent = "Stop Camera";

        startButton.classList.add("active");
    } else {
        startButton.textContent = "Start Hand Tracking";

        startButton.classList.remove("active");
    }
}

// ==========================================
// START / STOP HAND TRACKING
// ==========================================

startButton.addEventListener("click", async () => {
    if (starting) return;

    // STOP CAMERA
    if (handController) {
        handController.stop();

        handController = null;

        updateButton(false);

        statusText.textContent = "● Camera stopped";

        return;
    }

    // START CAMERA
    try {
        starting = true;

        startButton.disabled = true;

        statusText.textContent = "● Starting hand tracking...";

        handController = await enableHandControls({
            object: activeModel,

            camera: camera,

            video: video,

            status: statusText,

            orbitControls: controls,

            onExplode: (factor) => {
                setModelExplode(factor, { fromGesture: true });
            }
        });

        updateButton(true);
    } catch (error) {
        console.error("Hand tracking error:", error);

        statusText.textContent =
            "● Error: " + error.message;

        handController = null;

        updateButton(false);
    } finally {
        starting = false;

        startButton.disabled = false;
    }
});