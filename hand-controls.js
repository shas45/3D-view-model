import * as THREE from "three";

import {
    HandLandmarker,
    FilesetResolver
} from "@mediapipe/tasks-vision";

export async function enableHandControls({
    object,
    camera,
    video,
    status,
    orbitControls = null,
    onExplode = null
}) {
    if (!object || !camera || !video || !status) {
        throw new Error("Missing object, camera, video or status element.");
    }

    let currentObject = object;

    // -----------------------------
    // GESTURE & SMOOTHING SETTINGS
    // -----------------------------

    const rotationSensitivity = 7;
    const rotationSmoothness = 0.16;
    const rotationDeadZone = 0.0012;

    const zoomSensitivity = 30;
    const minZoom = 8;
    const maxZoom = 60;
    const zoomSmoothness = 0.18;
    const zoomDeadZone = 0.0015;

    // Normalized pinch ratio (thumb tip 4 to index tip 8, divided by palm size 0->9)
    const pinchClosedRatio = 0.24;
    const pinchOpenRatio = 0.88;
    const explodeDeadZone = 0.02;
    const explodeSmoothness = 0.15;

    // -----------------------------
    // TRACKING STATE
    // -----------------------------

    let previousX = null;
    let previousY = null;
    let previousHandCount = 0;
    let previousHandDistance = null;

    let targetRotX = currentObject.rotation.x;
    let targetRotY = currentObject.rotation.y;

    let targetExplode = currentObject.userData?.explode ?? 1;
    let currentExplode = targetExplode;
    let lastReportedExplode = -1;

    let animationId = null;
    let stream = null;
    let handLandmarker = null;
    let running = true;
    let lastVideoTime = -1;

    // -----------------------------
    // CAMERA ZOOM SETUP
    // -----------------------------

    const zoomTarget = orbitControls
        ? orbitControls.target
        : new THREE.Vector3(0, 1, 0);

    const zoomDirection = new THREE.Vector3();

    let targetZoom = THREE.MathUtils.clamp(
        camera.position.distanceTo(zoomTarget),
        minZoom,
        maxZoom
    );

    const originalOrbitState = orbitControls?.enabled;

    if (orbitControls) {
        orbitControls.enabled = false;
    }

    status.textContent = "● Loading hand tracking...";

    // -----------------------------
    // HELPER: NORMALIZED PINCH RATIO
    // -----------------------------

    function getPinchRatio(landmarks) {
        const wrist = landmarks[0];
        const middleMcp = landmarks[9];
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];

        const palmSize = Math.max(
            Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y),
            0.001
        );

        const pinchDistance = Math.hypot(
            indexTip.x - thumbTip.x,
            indexTip.y - thumbTip.y
        );

        return pinchDistance / palmSize;
    }

    function updatePinchExplode(landmarks) {
        const ratio = getPinchRatio(landmarks);
        const normalized = THREE.MathUtils.clamp(
            (ratio - pinchClosedRatio) / (pinchOpenRatio - pinchClosedRatio),
            0,
            1
        );

        if (Math.abs(normalized - targetExplode) > explodeDeadZone) {
            targetExplode = normalized;
        }
    }

    // -----------------------------
    // INITIALIZE MEDIAPIPE
    // -----------------------------

    try {
        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );

        const modelOptions = {
            baseOptions: {
                modelAssetPath:
                    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
                delegate: "GPU"
            },
            runningMode: "VIDEO",
            numHands: 2
        };

        try {
            handLandmarker = await HandLandmarker.createFromOptions(
                vision,
                modelOptions
            );
        } catch {
            modelOptions.baseOptions.delegate = "CPU";
            handLandmarker = await HandLandmarker.createFromOptions(
                vision,
                modelOptions
            );
        }

        stream = await navigator.mediaDevices.getUserMedia({
            video: true
        });

        video.srcObject = stream;
        await video.play();

        status.textContent = "● Camera active. Show your hands!";
    } catch (error) {
        running = false;
        stream?.getTracks().forEach(track => track.stop());
        handLandmarker?.close();

        if (orbitControls) {
            orbitControls.enabled = originalOrbitState;
        }

        throw error;
    }

    // -----------------------------
    // HAND DETECTION & SMOOTH LOOP
    // -----------------------------

    function detectHand() {
        if (!running) return;

        if (
            video.readyState >= 2 &&
            video.currentTime !== lastVideoTime
        ) {
            lastVideoTime = video.currentTime;

            const results = handLandmarker.detectForVideo(
                video,
                performance.now()
            );

            const hands = results.landmarks || [];

            // Reset relative deltas when hand count changes
            if (hands.length !== previousHandCount) {
                previousX = null;
                previousY = null;
                previousHandDistance = null;
                previousHandCount = hands.length;
            }

            // -----------------------------
            // ONE HAND: ROTATE + PINCH EXPLODE
            // -----------------------------

            if (hands.length === 1) {
                const hand = hands[0];
                const palmCenter = hand[9];

                if (previousX !== null && previousY !== null) {
                    const deltaX = palmCenter.x - previousX;
                    const deltaY = palmCenter.y - previousY;

                    if (Math.abs(deltaX) > rotationDeadZone) {
                        targetRotY -= deltaX * rotationSensitivity;
                    }

                    if (Math.abs(deltaY) > rotationDeadZone) {
                        targetRotX = THREE.MathUtils.clamp(
                            targetRotX + deltaY * rotationSensitivity,
                            -Math.PI / 2,
                            Math.PI / 2
                        );
                    }
                }

                previousX = palmCenter.x;
                previousY = palmCenter.y;

                updatePinchExplode(hand);

                const pct = Math.round(targetExplode * 100);
                status.textContent = `● 1 Hand: Rotate & Pinch Explode (${pct}%)`;
            }

            // -----------------------------
            // TWO HANDS: ROTATE + ZOOM + PINCH EXPLODE
            // -----------------------------

            else if (hands.length === 2) {
                const hand1 = hands[0];
                const hand2 = hands[1];

                const center1 = hand1[9];
                const center2 = hand2[9];

                const currentDistance = Math.hypot(
                    center1.x - center2.x,
                    center1.y - center2.y
                );

                if (previousHandDistance !== null) {
                    const difference = currentDistance - previousHandDistance;

                    if (Math.abs(difference) > zoomDeadZone) {
                        targetZoom = THREE.MathUtils.clamp(
                            targetZoom - difference * zoomSensitivity,
                            minZoom,
                            maxZoom
                        );
                    }
                }

                previousHandDistance = currentDistance;

                const middleX = (center1.x + center2.x) / 2;
                const middleY = (center1.y + center2.y) / 2;

                if (previousX !== null && previousY !== null) {
                    const deltaX = middleX - previousX;
                    const deltaY = middleY - previousY;

                    if (Math.abs(deltaX) > rotationDeadZone) {
                        targetRotY -= deltaX * rotationSensitivity;
                    }

                    if (Math.abs(deltaY) > rotationDeadZone) {
                        targetRotX = THREE.MathUtils.clamp(
                            targetRotX + deltaY * rotationSensitivity,
                            -Math.PI / 2,
                            Math.PI / 2
                        );
                    }
                }

                previousX = middleX;
                previousY = middleY;

                // Use first hand's pinch to control explode while both hands rotate/zoom
                updatePinchExplode(hand1);

                const pct = Math.round(targetExplode * 100);
                status.textContent = `● 2 Hands: Rotate, Zoom & Explode (${pct}%)`;
            }

            // -----------------------------
            // NO HANDS
            // -----------------------------

            else {
                previousX = null;
                previousY = null;
                previousHandDistance = null;
                status.textContent = "● Show your hands";
            }
        }

        // -----------------------------
        // APPLY SMOOTH ROTATION
        // -----------------------------

        currentObject.rotation.x = THREE.MathUtils.lerp(
            currentObject.rotation.x,
            targetRotX,
            rotationSmoothness
        );

        currentObject.rotation.y = THREE.MathUtils.lerp(
            currentObject.rotation.y,
            targetRotY,
            rotationSmoothness
        );

        // -----------------------------
        // APPLY SMOOTH EXPLODE
        // -----------------------------

        currentExplode = THREE.MathUtils.lerp(
            currentExplode,
            targetExplode,
            explodeSmoothness
        );

        if (typeof currentObject.userData?.setExplode === "function") {
            currentObject.userData.setExplode(currentExplode);
        }

        if (
            typeof onExplode === "function" &&
            Math.abs(currentExplode - lastReportedExplode) > 0.005
        ) {
            lastReportedExplode = currentExplode;
            onExplode(currentExplode);
        }

        // -----------------------------
        // APPLY SMOOTH CAMERA ZOOM
        // -----------------------------

        zoomDirection.copy(camera.position).sub(zoomTarget);

        if (zoomDirection.lengthSq() < 0.000001) {
            zoomDirection.set(0, 0, 1);
        } else {
            zoomDirection.normalize();
        }

        const currentZoom = camera.position.distanceTo(zoomTarget);
        const smoothZoom = THREE.MathUtils.lerp(
            currentZoom,
            targetZoom,
            zoomSmoothness
        );

        camera.position
            .copy(zoomTarget)
            .addScaledVector(zoomDirection, smoothZoom);

        camera.lookAt(zoomTarget);

        animationId = requestAnimationFrame(detectHand);
    }

    detectHand();

    // -----------------------------
    // CONTROLLER API
    // -----------------------------

    return {
        setObject(nextObject) {
            if (!nextObject) return;
            currentObject = nextObject;
            targetRotX = currentObject.rotation.x;
            targetRotY = currentObject.rotation.y;
            targetExplode = currentObject.userData?.explode ?? 1;
            currentExplode = targetExplode;
        },

        setExplode(value) {
            targetExplode = THREE.MathUtils.clamp(value, 0, 1);
        },

        stop() {
            running = false;

            if (animationId !== null) {
                cancelAnimationFrame(animationId);
            }

            stream?.getTracks().forEach(track => track.stop());
            handLandmarker?.close();

            video.srcObject = null;

            if (orbitControls) {
                orbitControls.enabled = originalOrbitState;
                orbitControls.update();
            }

            status.textContent = "● Camera stopped";
        }
    };
}