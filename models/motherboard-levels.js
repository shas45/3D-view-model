import * as THREE from "three";

// ==========================================
// MATERIALS
// ==========================================

const materials = {
    pcb: new THREE.MeshStandardMaterial({
        color: 0x075b43,
        roughness: 0.65
    }),

    black: new THREE.MeshStandardMaterial({
        color: 0x171c25,
        roughness: 0.4
    }),

    silver: new THREE.MeshStandardMaterial({
        color: 0x9ba6b2,
        metalness: 0.8,
        roughness: 0.3
    }),

    gold: new THREE.MeshStandardMaterial({
        color: 0xd6a62e,
        metalness: 0.8,
        roughness: 0.25
    }),

    blue: new THREE.MeshStandardMaterial({
        color: 0x1765bd,
        roughness: 0.4
    }),

    red: new THREE.MeshStandardMaterial({
        color: 0xb52b36,
        roughness: 0.4
    }),

    green: new THREE.MeshStandardMaterial({
        color: 0x16a36b,
        roughness: 0.5
    }),

    audioGreen: new THREE.MeshStandardMaterial({
        color: 0x16a36a,
        roughness: 0.4
    }),

    audioBlue: new THREE.MeshStandardMaterial({
        color: 0x2878ca,
        roughness: 0.4
    }),

    audioRed: new THREE.MeshStandardMaterial({
        color: 0xb52b36,
        roughness: 0.4
    })
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function addBox(parent, width, height, depth, x, y, z, material) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);
    return mesh;
}

function addCylinder(parent, radius, height, x, y, z, material) {
    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, height, 20),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;

    parent.add(mesh);
    return mesh;
}

function addLayerLabel(parent, text) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#101827";
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = "#36c5a0";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 506, 122);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true
    });

    const sprite = new THREE.Sprite(material);
    sprite.position.set(7.3, 0, 0);
    sprite.scale.set(3.5, 0.875, 1);

    parent.add(sprite);
    return sprite;
}

function addPartTag(parent, text, x, y, z, accent = "#38bdf8") {
    const canvas = document.createElement("canvas");
    canvas.width = 360;
    canvas.height = 80;

    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "rgba(10, 17, 30, 0.92)";
    ctx.fillRect(0, 0, 360, 80);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 356, 76);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 180, 40);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false
    });

    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.set(2.1, 0.46, 1);
    sprite.userData.isPartTag = true;

    parent.add(sprite);
    return sprite;
}

// ==========================================
// MAIN MOTHERBOARD MODEL
// ==========================================

export function createMotherboardLevels() {
    const motherboard = new THREE.Group();

    motherboard.name = "Exploded_Motherboard";

    const levels = [];
    const allTags = [];

    function createLevel(name, assembledY, explodedY) {
        const group = new THREE.Group();

        group.name = name;
        group.position.y = explodedY;
        group.userData.levelName = name;
        group.userData.assembledY = assembledY;
        group.userData.explodedY = explodedY;

        const sprite = addLayerLabel(group, name);
        allTags.push(sprite);

        motherboard.add(group);
        levels.push(group);

        return group;
    }

    function tagPart(parent, text, x, y, z, accent) {
        const sprite = addPartTag(parent, text, x, y, z, accent);
        allTags.push(sprite);
        return sprite;
    }

    // ======================================
    // LEVEL 1: PCB BASE
    // ======================================

    const pcb = createLevel("LEVEL 1 - PCB BASE", 0, 0);

    addBox(
        pcb, 12, 0.5, 8.5,
        0, 0, 0,
        materials.pcb
    );
    tagPart(pcb, "PCB Substrate", 0, 0.75, 2.6, "#36c5a0");

    const traceMaterial = new THREE.LineBasicMaterial({
        color: 0xd6b34a
    });

    const tracePaths = [
        [[-5, 0.27, -2], [-3, 0.27, -2], [-2, 0.27, -1]],
        [[-5, 0.27, 1], [-3, 0.27, 1], [-2, 0.27, 0]],
        [[1, 0.27, -2], [3, 0.27, -2], [4, 0.27, -3]],
        [[1, 0.27, 2], [3, 0.27, 2], [5, 0.27, 3]],
        [[-4, 0.27, 3], [-2, 0.27, 3], [0, 0.27, 2]]
    ];

    tracePaths.forEach(points => {
        const geometry = new THREE.BufferGeometry().setFromPoints(
            points.map(p => new THREE.Vector3(...p))
        );

        pcb.add(new THREE.Line(geometry, traceMaterial));
    });
    tagPart(pcb, "Copper Traces", -3.2, 0.75, -1.6, "#eab308");

    [
        [-5.5, -3.8],
        [5.5, -3.8],
        [-5.5, 3.8],
        [5.5, 3.8]
    ].forEach(([x, z]) => {
        addCylinder(
            pcb, 0.18, 0.12,
            x, 0.32, z,
            materials.gold
        );
    });
    tagPart(pcb, "Mounting Holes", -5.5, 0.8, -3.8, "#eab308");

    // ======================================
    // LEVEL 2: CPU AND CHIPSET
    // ======================================

    const cpu = createLevel("LEVEL 2 - CPU AND CHIPSET", 0.32, 1.5);

    addBox(
        cpu, 3, 0.35, 3,
        -1.3, 0, 0,
        materials.black
    );
    tagPart(cpu, "CPU Socket", -1.3, 0.75, -1.7, "#38bdf8");

    addBox(
        cpu, 2.1, 0.3, 2.1,
        -1.3, 0.32, 0,
        materials.silver
    );

    addBox(
        cpu, 1.7, 0.08, 1.7,
        -1.3, 0.52, 0,
        materials.black
    );
    tagPart(cpu, "CPU Die / IHS", -1.3, 1.15, 0.3, "#38bdf8");

    addBox(
        cpu, 1.5, 0.4, 1.5,
        2.5, 0.2, 1.4,
        materials.black
    );

    addBox(
        cpu, 1.2, 0.12, 1.2,
        2.5, 0.46, 1.4,
        materials.silver
    );
    tagPart(cpu, "PCH Chipset", 2.5, 1.05, 1.4, "#38bdf8");

    // ======================================
    // LEVEL 3: RAM AND PCIe
    // ======================================

    const memory = createLevel("LEVEL 3 - RAM AND PCIe", 0.35, 3);

    for (let i = 0; i < 4; i++) {
        const x = 3.5 + (i * 0.65);

        addBox(
            memory, 0.42, 0.25, 3.4,
            x, 0, -1.1,
            materials.black
        );

        addBox(
            memory, 0.3, 0.12, 2.9,
            x, 0.18, -1.1,
            i % 2 === 0 ? materials.green : materials.blue
        );
    }
    tagPart(memory, "4x DDR RAM Slots", 4.5, 0.9, -1.1, "#22c55e");

    [-0.4, 0.8, 2].forEach(z => {
        addBox(
            memory, 6, 0.3, 0.35,
            0.2, 0, z,
            materials.black
        );

        addBox(
            memory, 5.5, 0.1, 0.1,
            0.2, 0.2, z,
            materials.silver
        );
    });
    tagPart(memory, "PCIe Slots", 0.2, 0.85, 0.8, "#60a5fa");

    // ======================================
    // LEVEL 4: POWER DELIVERY AND VRM
    // ======================================

    const power = createLevel("LEVEL 4 - POWER AND VRM", 0.42, 4.5);

    for (let i = 0; i < 6; i++) {
        addBox(
            power, 0.55, 0.7, 0.55,
            -4.6 + (i % 3) * 0.7,
            0,
            -1.2 + Math.floor(i / 3) * 0.8,
            materials.black
        );
    }
    tagPart(power, "VRM Mosfets", -3.9, 1.15, -0.8, "#f59e0b");

    for (let i = 0; i < 8; i++) {
        addCylinder(
            power,
            0.22,
            0.65,
            -4.7 + (i % 4) * 0.7,
            0.3,
            1.1 + Math.floor(i / 4) * 0.7,
            materials.silver
        );
    }
    tagPart(power, "Capacitors", -3.7, 1.15, 1.5, "#f59e0b");

    addBox(
        power, 0.9, 0.9, 1.1,
        5, 0, -3.1,
        materials.black
    );
    tagPart(power, "24-Pin ATX", 5.0, 1.25, -3.1, "#ef4444");

    addBox(
        power, 0.9, 0.8, 0.9,
        -4.8, 0, -3.1,
        materials.black
    );
    tagPart(power, "8-Pin CPU PWR", -4.8, 1.2, -3.1, "#ef4444");

    // ======================================
    // LEVEL 5: COOLING SYSTEM
    // ======================================

    const cooling = createLevel("LEVEL 5 - COOLING SYSTEM", 1.15, 6);

    addBox(
        cooling, 3.2, 0.3, 3.2,
        -1.3, 0, 0,
        materials.silver
    );

    for (let i = 0; i < 10; i++) {
        addBox(
            cooling, 0.16, 1.2, 2.8,
            -2.65 + i * 0.3,
            0.7,
            0,
            materials.silver
        );
    }
    tagPart(cooling, "CPU Heatsink", -1.3, 1.85, 0, "#94a3b8");

    addBox(
        cooling, 2.5, 0.35, 1.4,
        -4.2, 0, -0.2,
        materials.silver
    );

    for (let i = 0; i < 6; i++) {
        addBox(
            cooling, 0.16, 0.9, 1.3,
            -5.2 + i * 0.4,
            0.55,
            -0.2,
            materials.silver
        );
    }
    tagPart(cooling, "VRM Heatsink", -4.2, 1.55, -0.2, "#94a3b8");

    // ======================================
    // LEVEL 6: REAR I/O PORTS
    // ======================================

    const io = createLevel("LEVEL 6 - REAR I/O PORTS", 0.95, 7.5);

    addBox(
        io, 9, 1.6, 0.45,
        0, 0, -3.8,
        materials.silver
    );
    tagPart(io, "I/O Shield", 0, 1.25, -3.8, "#cbd5e1");

    for (let i = 0; i < 4; i++) {
        addBox(
            io, 0.65, 0.35, 0.55,
            -3.3 + i * 0.85,
            0,
            -3.5,
            materials.black
        );
    }
    tagPart(io, "USB Ports", -2.0, 0.75, -3.5, "#a78bfa");

    addBox(
        io, 0.9, 0.7, 0.65,
        1, 0, -3.5,
        materials.black
    );
    tagPart(io, "Ethernet", 1.0, 0.85, -3.5, "#a78bfa");

    [materials.audioGreen, materials.audioBlue, materials.audioRed].forEach((material, i) => {
        addCylinder(
            io,
            0.22,
            0.5,
            2.5 + i * 0.65,
            0,
            -3.5,
            material
        );
    });
    tagPart(io, "Audio Jacks", 3.15, 0.8, -3.5, "#a78bfa");

    addBox(
        io, 1.1, 0.7, 0.6,
        -4.8, 0, -3.5,
        materials.black
    );
    tagPart(io, "Display Port", -4.8, 0.85, -3.5, "#a78bfa");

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
        motherboard.userData.explode = t;

        for (const level of levels) {
            level.position.y = THREE.MathUtils.lerp(
                level.userData.assembledY,
                level.userData.explodedY,
                t
            );
        }

        updateTagDisplay(t);
    }

    function setTagsVisible(visible) {
        tagsVisible = Boolean(visible);
        motherboard.userData.tagsVisible = tagsVisible;
        updateTagDisplay(motherboard.userData.explode ?? 1);
    }

    motherboard.userData.levels = levels;
    motherboard.userData.title = "Motherboard Architecture";
    motherboard.userData.description = "Six-level educational motherboard model (PCB, CPU, RAM/PCIe, VRM, Cooling, Rear I/O)";
    motherboard.userData.explode = 1;
    motherboard.userData.tagsVisible = true;
    motherboard.userData.setExplode = setExplode;
    motherboard.userData.setTagsVisible = setTagsVisible;

    motherboard.userData.dispose = () => {
        traceMaterial.dispose();
        for (const sprite of allTags) {
            sprite.material.map?.dispose();
            sprite.material.dispose();
        }
        motherboard.traverse(child => {
            if (child.isMesh || child.isLine) {
                child.geometry?.dispose();
            }
        });
    };

    motherboard.position.set(0, -3, 0);

    return motherboard;
}