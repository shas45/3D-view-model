import * as THREE from "three";

const materials = {
    packageBase: new THREE.MeshStandardMaterial({
        color: 0x171c25,
        roughness: 0.45
    }),

    pins: new THREE.MeshStandardMaterial({
        color: 0xd6a62e,
        metalness: 0.85,
        roughness: 0.25
    }),

    euBlock: new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        roughness: 0.4
    }),

    aluBlock: new THREE.MeshStandardMaterial({
        color: 0x0d9488,
        roughness: 0.4
    }),

    biuBlock: new THREE.MeshStandardMaterial({
        color: 0x7c3aed,
        roughness: 0.4
    }),

    queueBlock: new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.4
    }),

    capPlate: new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.75,
        roughness: 0.3
    })
};

function addBox(parent, w, h, d, x, y, z, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

function addLabel(parent, text) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#101827";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = "#a78bfa";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 506, 122);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: texture, transparent: true })
    );
    sprite.position.set(7.2, 0, 0);
    sprite.scale.set(3.8, 0.95, 1);
    parent.add(sprite);
    return sprite;
}

function addPartTag(parent, text, x, y, z, accent = "#a78bfa") {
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

export function createMicroprocessorLevels() {
    const mpGroup = new THREE.Group();
    mpGroup.name = "Exploded_8086_Microprocessor";

    const levels = [];
    const allTags = [];

    function createLevel(name, assembledY, explodedY) {
        const group = new THREE.Group();
        group.name = name;
        group.position.y = explodedY;
        group.userData.levelName = name;
        group.userData.assembledY = assembledY;
        group.userData.explodedY = explodedY;

        allTags.push(addLabel(group, name));
        mpGroup.add(group);
        levels.push(group);
        return group;
    }

    function tagPart(parent, text, x, y, z, accent) {
        const sprite = addPartTag(parent, text, x, y, z, accent);
        allTags.push(sprite);
        return sprite;
    }

    // Level 1: DIP-40 Package Base & Dual Pin Rows
    const l1 = createLevel("LEVEL 1 - DIP-40 PACKAGE & PINS", 0, 0);
    addBox(l1, 9.6, 0.4, 3.2, 0, 0, 0, materials.packageBase);
    tagPart(l1, "DIP-40 Base", 0, 0.75, 0, "#94a3b8");

    for (let i = 0; i < 20; i++) {
        const px = -4.275 + i * 0.45;
        addBox(l1, 0.12, 0.35, 0.2, px, -0.25, -1.7, materials.pins);
        addBox(l1, 0.12, 0.35, 0.2, px, -0.25, 1.7, materials.pins);
    }
    tagPart(l1, "40-Pin Leads", -2.8, -0.85, 1.7, "#eab308");

    // Level 2: Execution Unit (AX, BX, CX, DX, SP, BP, SI, DI, Flags)
    const l2 = createLevel("LEVEL 2 - REGISTERS & FLAGS (EU)", 0.35, 1.4);
    addBox(l2, 8.8, 0.25, 2.8, 0, 0, 0, materials.packageBase);

    for (let r = 0; r < 4; r++) {
        addBox(l2, 1.7, 0.35, 0.95, -3.15 + r * 2.1, 0.25, -0.65, materials.euBlock);
    }
    tagPart(l2, "AX, BX, CX, DX", -2.1, 0.95, -0.65, "#60a5fa");

    for (let p = 0; p < 4; p++) {
        addBox(l2, 1.7, 0.35, 0.95, -3.15 + p * 2.1, 0.25, 0.65, materials.euBlock);
    }
    tagPart(l2, "SP, BP, SI, DI, Flags", 2.1, 0.95, 0.65, "#60a5fa");

    // Level 3: Arithmetic & Logic Unit (16-bit ALU + Operands)
    const l3 = createLevel("LEVEL 3 - 16-BIT ALU & OPERANDS", 0.72, 2.8);
    addBox(l3, 8.4, 0.22, 2.6, 0, 0, 0, materials.packageBase);
    addBox(l3, 3.2, 0.4, 1.6, -2.0, 0.25, 0, materials.aluBlock);
    addBox(l3, 1.8, 0.4, 1.6, 1.1, 0.25, 0, materials.aluBlock);
    addBox(l3, 1.8, 0.4, 1.6, 3.1, 0.25, 0, materials.aluBlock);
    tagPart(l3, "16-Bit ALU", -2.0, 0.95, 0, "#2dd4bf");
    tagPart(l3, "Operand Regs", 2.1, 0.95, 0, "#2dd4bf");

    // Level 4: Bus Interface Unit (CS, DS, SS, ES, IP, 6-Byte Queue)
    const l4 = createLevel("LEVEL 4 - BIU & 6-BYTE QUEUE", 1.08, 4.2);
    addBox(l4, 8.4, 0.22, 2.6, 0, 0, 0, materials.packageBase);
    for (let s = 0; s < 4; s++) {
        addBox(l4, 1.1, 0.35, 1.5, -3.2 + s * 1.25, 0.25, -0.35, materials.biuBlock);
    }
    tagPart(l4, "CS, DS, SS, ES, IP", -1.4, 0.95, -0.35, "#a78bfa");

    for (let q = 0; q < 6; q++) {
        addBox(l4, 0.42, 0.35, 1.5, 1.9 + q * 0.48, 0.25, 0.35, materials.queueBlock);
    }
    tagPart(l4, "6-Byte Queue", 3.1, 0.95, 0.35, "#f59e0b");

    // Level 5: Top Ceramic/Metallic Shield & Timing Bus
    const l5 = createLevel("LEVEL 5 - TOP SHIELD & CLK BUS", 1.42, 5.6);
    addBox(l5, 9.0, 0.3, 2.9, 0, 0, 0, materials.capPlate);
    addBox(l5, 6.4, 0.14, 0.45, 0, 0.2, 0, materials.pins);
    tagPart(l5, "Top Shield & CLK", 0, 0.95, 0, "#cbd5e1");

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
        mpGroup.userData.explode = t;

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
        mpGroup.userData.tagsVisible = tagsVisible;
        updateTagDisplay(mpGroup.userData.explode ?? 1);
    }

    mpGroup.userData.levels = levels;
    mpGroup.userData.title = "8086 Microprocessor Architecture";
    mpGroup.userData.description = "Five-layer 8086 microprocessor model (DIP-40 Pins, EU Registers, ALU, BIU & Instruction Queue, Shield)";
    mpGroup.userData.explode = 1;
    mpGroup.userData.tagsVisible = true;
    mpGroup.userData.setExplode = setExplode;
    mpGroup.userData.setTagsVisible = setTagsVisible;

    mpGroup.userData.dispose = () => {
        for (const sprite of allTags) {
            sprite.material.map?.dispose();
            sprite.material.dispose();
        }
        mpGroup.traverse(child => {
            if (child.isMesh) {
                child.geometry?.dispose();
            }
        });
    };

    mpGroup.position.set(0, -2.2, 0);
    return mpGroup;
}