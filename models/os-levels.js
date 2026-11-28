import * as THREE from "three";

// ==========================================
// MATERIALS
// ==========================================

const materials = {
    hardwareBase: new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.55
    }),

    cpuGold: new THREE.MeshStandardMaterial({
        color: 0xd97706,
        metalness: 0.75,
        roughness: 0.3
    }),

    ramBlue: new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        roughness: 0.4
    }),

    ioTeal: new THREE.MeshStandardMaterial({
        color: 0x0d9488,
        roughness: 0.4
    }),

    driverSlate: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.45
    }),

    halCyan: new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.35
    }),

    irqAmber: new THREE.MeshStandardMaterial({
        color: 0xeab308,
        roughness: 0.35
    }),

    kernelCore: new THREE.MeshStandardMaterial({
        color: 0x4c1d95,
        roughness: 0.45
    }),

    schedulerEmerald: new THREE.MeshStandardMaterial({
        color: 0x059669,
        roughness: 0.35
    }),

    vmmIndigo: new THREE.MeshStandardMaterial({
        color: 0x4f46e5,
        roughness: 0.35
    }),

    vfsRose: new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        roughness: 0.35
    }),

    syscallGate: new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        roughness: 0.35
    }),

    shellSky: new THREE.MeshStandardMaterial({
        color: 0x0369a1,
        roughness: 0.4
    }),

    userCard: new THREE.MeshStandardMaterial({
        color: 0x164e63,
        roughness: 0.35
    }),

    userAvatar: new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        roughness: 0.3
    }),

    requestBeam: new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.85
    }),

    responseBeam: new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.85
    })
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function addBox(parent, w, h, d, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

function addCylinder(parent, rTop, rBottom, h, x, y, z, mat) {
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBottom, h, 24),
        mat
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
}

function addSphere(parent, r, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
}

function addLayerLabel(parent, text) {
    const canvas = document.createElement("canvas");
    canvas.width = 560;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#101827";
    ctx.fillRect(0, 0, 560, 128);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 554, 122);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 280, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: texture, transparent: true })
    );
    sprite.position.set(7.4, 0, 0);
    sprite.scale.set(3.9, 0.9, 1);
    parent.add(sprite);
    return sprite;
}

function addPartTag(parent, text, x, y, z, accent = "#38bdf8") {
    const canvas = document.createElement("canvas");
    canvas.width = 380;
    canvas.height = 80;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "rgba(10, 17, 30, 0.92)";
    ctx.fillRect(0, 0, 380, 80);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 376, 76);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 23px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 190, 40);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false
    });

    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.set(2.2, 0.46, 1);
    sprite.userData.isPartTag = true;

    parent.add(sprite);
    return sprite;
}

// ==========================================
// MAIN OS ARCHITECTURE MODEL
// ==========================================

export function createOsLevels() {
    const osGroup = new THREE.Group();
    osGroup.name = "Exploded_OS_Architecture";

    const levels = [];
    const allTags = [];

    function createLevel(name, assembledY, explodedY, note = "") {
        const group = new THREE.Group();
        group.name = name;
        group.position.y = explodedY;
        group.userData.levelName = name;
        group.userData.assembledY = assembledY;
        group.userData.explodedY = explodedY;
        group.userData.note = note;

        allTags.push(addLayerLabel(group, name));
        osGroup.add(group);
        levels.push(group);
        return group;
    }

    function tagPart(parent, text, x, y, z, accent) {
        const sprite = addPartTag(parent, text, x, y, z, accent);
        allTags.push(sprite);
        return sprite;
    }

    // ======================================
    // LEVEL 1: PHYSICAL HARDWARE
    // ======================================
    const l1 = createLevel(
        "LEVEL 1 - PHYSICAL HARDWARE",
        0,
        0,
        "Executes instructions (CPU), holds active code/data (RAM), and transfers blocks/streams across the system bus and I/O controllers."
    );
    addBox(l1, 9.6, 0.35, 6.4, 0, 0, 0, materials.hardwareBase);

    // CPU, RAM, Storage / I/O blocks
    addBox(l1, 2.4, 0.35, 2.2, -2.8, 0.3, -1.2, materials.cpuGold);
    tagPart(l1, "CPU Cores", -2.8, 0.95, -1.2, "#f59e0b");

    addBox(l1, 2.6, 0.35, 2.2, 0.2, 0.3, -1.2, materials.ramBlue);
    tagPart(l1, "Physical RAM", 0.2, 0.95, -1.2, "#60a5fa");

    addBox(l1, 2.4, 0.35, 2.2, 3.1, 0.3, -1.2, materials.ioTeal);
    tagPart(l1, "Disk & I/O Devices", 3.1, 0.95, -1.2, "#2dd4bf");

    // System Bus bar across front
    addBox(l1, 8.4, 0.18, 0.8, 0, 0.24, 1.8, materials.cpuGold);
    tagPart(l1, "Hardware System Bus", 0, 0.8, 1.8, "#eab308");

    // ======================================
    // LEVEL 2: HAL & DEVICE DRIVERS
    // ======================================
    const l2 = createLevel(
        "LEVEL 2 - HAL & DEVICE DRIVERS",
        0.42,
        1.6,
        "Standardizes hardware access via HAL, routes hardware signals through Interrupts & DMA, and translates OS requests into device-specific commands."
    );
    addBox(l2, 9.2, 0.28, 6.0, 0, 0, 0, materials.driverSlate);

    addBox(l2, 2.6, 0.3, 2.0, -2.7, 0.24, 0, materials.halCyan);
    tagPart(l2, "HAL Abstraction", -2.7, 0.88, 0, "#38bdf8");

    addBox(l2, 2.6, 0.3, 2.0, 0.2, 0.24, 0, materials.irqAmber);
    tagPart(l2, "Interrupts & DMA", 0.2, 0.88, 0, "#eab308");

    addBox(l2, 2.4, 0.3, 2.0, 3.0, 0.24, 0, materials.ioTeal);
    tagPart(l2, "Device Drivers", 3.0, 0.88, 0, "#2dd4bf");

    // ======================================
    // LEVEL 3: CORE KERNEL SUBSYSTEMS
    // ======================================
    const l3 = createLevel(
        "LEVEL 3 - KERNEL CORE",
        0.82,
        3.2,
        "Manages CPU time-slicing (Scheduler), address translation & paging (Virtual Memory), unified file/directory APIs (VFS), and inter-process communication."
    );
    addBox(l3, 9.0, 0.3, 5.8, 0, 0, 0, materials.kernelCore);

    addBox(l3, 2.4, 0.34, 2.0, -2.8, 0.28, -1.1, materials.schedulerEmerald);
    tagPart(l3, "Process Scheduler", -2.8, 0.95, -1.1, "#34d399");

    addBox(l3, 2.5, 0.34, 2.0, 0.0, 0.28, -1.1, materials.vmmIndigo);
    tagPart(l3, "Virtual Memory / Paging", 0.0, 0.95, -1.1, "#818cf8");

    addBox(l3, 2.4, 0.34, 2.0, 2.8, 0.28, -1.1, materials.vfsRose);
    tagPart(l3, "File System (VFS)", 2.8, 0.95, -1.1, "#fb7185");

    addBox(l3, 7.6, 0.22, 1.3, 0, 0.22, 1.5, materials.halCyan);
    tagPart(l3, "IPC & Sync Primitives", 0, 0.82, 1.5, "#38bdf8");

    // ======================================
    // LEVEL 4: SYSTEM CALL INTERFACE
    // ======================================
    const l4 = createLevel(
        "LEVEL 4 - SYSTEM CALL GATE",
        1.2,
        4.8,
        "Controlled mode transition between unprivileged User Space (Ring 3) and privileged Kernel Space (Ring 0) via system calls like read, write, and fork."
    );
    addBox(l4, 8.6, 0.24, 5.2, 0, 0, 0, materials.driverSlate);

    // Ring 0 / Ring 3 boundary gate bar
    addBox(l4, 7.8, 0.32, 1.8, 0, 0.24, 0, materials.syscallGate);
    tagPart(l4, "Syscall Gate (read/write/fork)", 0, 0.92, 0, "#f87171");

    // ======================================
    // LEVEL 5: SHELL & SYSTEM LIBRARIES
    // ======================================
    const l5 = createLevel(
        "LEVEL 5 - SHELL & SYSTEM APIs",
        1.55,
        6.4,
        "Provides user-facing command/graphical interfaces (Shell/GUI) and standard runtime wrappers (libc/POSIX) that invoke kernel system calls."
    );
    addBox(l5, 8.2, 0.26, 4.8, 0, 0, 0, materials.driverSlate);

    addBox(l5, 3.2, 0.3, 2.0, -2.0, 0.24, 0, materials.shellSky);
    tagPart(l5, "CLI Shell & GUI", -2.0, 0.88, 0, "#38bdf8");

    addBox(l5, 3.2, 0.3, 2.0, 2.0, 0.24, 0, materials.vmmIndigo);
    tagPart(l5, "POSIX / C Runtime APIs", 2.0, 0.88, 0, "#818cf8");

    // ======================================
    // LEVEL 6: USER & APPLICATIONS
    // ======================================
    const l6 = createLevel(
        "LEVEL 6 - USER & APPLICATIONS",
        1.92,
        8.0,
        "Where end users interact with applications and background processes, sending requests downward and receiving results back up."
    );
    addBox(l6, 7.6, 0.26, 4.4, 0, 0, 0, materials.userCard);

    // Application blocks
    addBox(l6, 1.8, 0.3, 1.5, -2.2, 0.24, 0.4, materials.ramBlue);
    tagPart(l6, "User Apps", -2.2, 0.88, 0.4, "#60a5fa");

    addBox(l6, 1.8, 0.3, 1.5, 2.2, 0.24, 0.4, materials.schedulerEmerald);
    tagPart(l6, "Background Services", 2.2, 0.88, 0.4, "#34d399");

    // Stylized 3D User figure at top center
    addCylinder(l6, 0.35, 0.45, 0.75, 0, 0.5, -0.4, materials.userAvatar);
    addSphere(l6, 0.3, 0, 1.08, -0.4, materials.userAvatar);
    tagPart(l6, "End User", 0, 1.72, -0.4, "#38bdf8");

    // ======================================
    // VERTICAL DATA-FLOW PILLARS (USER <-> HARDWARE)
    // ======================================
    const requestPillar = addCylinder(
        osGroup, 0.1, 0.1, 8.0,
        -4.1, 4.0, 2.2,
        materials.requestBeam
    );
    const requestArrow = addCylinder(
        osGroup, 0.26, 0.02, 0.45,
        -4.1, 0.35, 2.2,
        materials.requestBeam
    );
    const requestTag = addPartTag(
        osGroup, "User Request ↓", -4.1, 4.4, 2.2, "#fb923c"
    );
    allTags.push(requestTag);

    const responsePillar = addCylinder(
        osGroup, 0.1, 0.1, 8.0,
        4.1, 4.0, 2.2,
        materials.responseBeam
    );
    const responseArrow = addCylinder(
        osGroup, 0.02, 0.26, 0.45,
        4.1, 7.65, 2.2,
        materials.responseBeam
    );
    const responseTag = addPartTag(
        osGroup, "Hardware Response ↑", 4.1, 4.4, 2.2, "#4ade80"
    );
    allTags.push(responseTag);

    // ======================================
    // EXPLODE, TAGS & CLEANUP HELPERS
    // ======================================
    let tagsVisible = true;

    function updateTagDisplay(explodeFactor) {
        const labelOpacity = THREE.MathUtils.clamp((explodeFactor - 0.15) / 0.35, 0, 1);

        for (const sprite of allTags) {
            if (!tagsVisible) {
                sprite.visible = false;
            } else {
                sprite.visible = labelOpacity > 0.01;
                sprite.material.opacity = labelOpacity;
            }
        }
    }

    function setExplode(factor) {
        const t = THREE.MathUtils.clamp(factor, 0, 1);
        osGroup.userData.explode = t;

        for (const level of levels) {
            level.position.y = THREE.MathUtils.lerp(
                level.userData.assembledY,
                level.userData.explodedY,
                t
            );
        }

        // Scale the vertical Request/Response pillars dynamically with explode height
        const bottomY = l1.position.y + 0.2;
        const topY = l6.position.y;
        const span = Math.max(0.4, topY - bottomY);
        const midY = bottomY + span * 0.5;

        requestPillar.position.y = midY;
        requestPillar.scale.y = span / 8.0;
        requestArrow.position.y = bottomY + 0.22;
        requestTag.position.y = midY + 0.35;

        responsePillar.position.y = midY;
        responsePillar.scale.y = span / 8.0;
        responseArrow.position.y = topY - 0.22;
        responseTag.position.y = midY + 0.35;

        const beamOpacity = THREE.MathUtils.clamp(t * 1.15, 0.15, 0.85);
        materials.requestBeam.opacity = beamOpacity;
        materials.responseBeam.opacity = beamOpacity;

        updateTagDisplay(t);
    }

    function setTagsVisible(visible) {
        tagsVisible = Boolean(visible);
        osGroup.userData.tagsVisible = tagsVisible;
        updateTagDisplay(osGroup.userData.explode ?? 1);
    }

    osGroup.userData.levels = levels;
    osGroup.userData.title = "Operating System Architecture";
    osGroup.userData.description = "Six-layer OS stack connecting User & Apps through Syscalls, Kernel, and Drivers to Physical Hardware";
    osGroup.userData.explode = 1;
    osGroup.userData.tagsVisible = true;
    osGroup.userData.setExplode = setExplode;
    osGroup.userData.setTagsVisible = setTagsVisible;

    osGroup.userData.dispose = () => {
        for (const sprite of allTags) {
            sprite.material.map?.dispose();
            sprite.material.dispose();
        }
        osGroup.traverse(child => {
            if (child.isMesh) {
                child.geometry?.dispose();
            }
        });
    };

    osGroup.position.set(0, -3.2, 0);
    return osGroup;
}