import * as THREE from "three";

const materials = {
    substrate: new THREE.MeshStandardMaterial({ color: 0x0b4f3a, roughness: 0.6 }),
    die: new THREE.MeshStandardMaterial({ color: 0x1d3557, metalness: 0.6, roughness: 0.25 }),
    alu: new THREE.MeshStandardMaterial({ color: 0x2b9348, roughness: 0.4 }),
    cu: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 }),
    cache: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 }),
    ihs: new THREE.MeshStandardMaterial({ color: 0xb8c4d0, metalness: 0.85, roughness: 0.25 }),
    pins: new THREE.MeshStandardMaterial({ color: 0xd6a62e, metalness: 0.85, roughness: 0.25 })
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
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 506, 122);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 38px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: texture, transparent: true })
    );
    sprite.position.set(6.8, 0, 0);
    sprite.scale.set(3.6, 0.9, 1);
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

export function createCpuLevels() {
    const cpuGroup = new THREE.Group();
    cpuGroup.name = "Exploded_CPU";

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
        cpuGroup.add(group);
        levels.push(group);
        return group;
    }

    function tagPart(parent, text, x, y, z, accent) {
        const sprite = addPartTag(parent, text, x, y, z, accent);
        allTags.push(sprite);
        return sprite;
    }

    // Level 1: LGA/PGA Substrate & Contacts
    const l1 = createLevel("LEVEL 1 - SUBSTRATE & PINS", 0, 0);
    addBox(l1, 8, 0.35, 8, 0, 0, 0, materials.substrate);
    tagPart(l1, "Substrate PCB", -2.5, 0.75, -2.5, "#34d399");

    for (let gx = -3.2; gx <= 3.2; gx += 0.8) {
        for (let gz = -3.2; gz <= 3.2; gz += 0.8) {
            addBox(l1, 0.14, 0.12, 0.14, gx, -0.22, gz, materials.pins);
        }
    }
    tagPart(l1, "Pin / Contact Grid", 2.4, -0.75, 2.4, "#eab308");

    // Level 2: Execution Cores (ALU + Control Unit)
    const l2 = createLevel("LEVEL 2 - ALU & CONTROL UNIT", 0.35, 1.4);
    addBox(l2, 6.4, 0.25, 6.4, 0, 0, 0, materials.die);
    tagPart(l2, "Silicon Die", 0, 0.75, -2.6, "#60a5fa");

    for (let c = 0; c < 4; c++) {
        const cx = c % 2 === 0 ? -1.6 : 1.6;
        const cz = c < 2 ? -1.6 : 1.6;
        addBox(l2, 1.4, 0.28, 1.1, cx - 0.6, 0.24, cz, materials.alu);
        addBox(l2, 1.1, 0.28, 1.1, cx + 0.85, 0.24, cz, materials.cu);
    }
    tagPart(l2, "4x ALU Cores", -2.2, 0.95, 1.5, "#22c55e");
    tagPart(l2, "4x Control Units", 2.45, 0.95, -1.5, "#f59e0b");

    // Level 3: L1 / L2 / L3 Cache Hierarchy
    const l3 = createLevel("LEVEL 3 - CACHE (L1/L2/L3)", 0.72, 2.8);
    addBox(l3, 6.2, 0.24, 1.3, 0, 0, -2.1, materials.cache);
    addBox(l3, 6.2, 0.24, 1.3, 0, 0, 2.1, materials.cache);
    addBox(l3, 1.8, 0.24, 2.4, 0, 0, 0, materials.cache);
    tagPart(l3, "L1 / L2 Cache", -2.4, 0.85, -2.1, "#38bdf8");
    tagPart(l3, "Shared L3 Cache", 0, 0.9, 0.4, "#38bdf8");

    // Level 4: Bus Interface & Memory Controller
    const l4 = createLevel("LEVEL 4 - BUS & MEM CTRL", 1.02, 4.2);
    addBox(l4, 5.8, 0.22, 1.1, 0, 0, -2.2, materials.alu);
    addBox(l4, 5.8, 0.22, 1.1, 0, 0, 2.2, materials.cu);
    tagPart(l4, "System Bus IF", 0, 0.85, -2.2, "#22c55e");
    tagPart(l4, "Memory Controller", 0, 0.85, 2.2, "#f59e0b");

    // Level 5: Integrated Heat Spreader (IHS)
    const l5 = createLevel("LEVEL 5 - HEAT SPREADER (IHS)", 1.35, 5.6);
    addBox(l5, 7.6, 0.35, 7.6, 0, 0, 0, materials.ihs);
    addBox(l5, 6.2, 0.12, 6.2, 0, 0.22, 0, materials.ihs);
    tagPart(l5, "Heat Spreader (IHS)", 0, 0.95, 0, "#cbd5e1");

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
        cpuGroup.userData.explode = t;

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
        cpuGroup.userData.tagsVisible = tagsVisible;
        updateTagDisplay(cpuGroup.userData.explode ?? 1);
    }

    cpuGroup.userData.levels = levels;
    cpuGroup.userData.title = "CPU Architecture";
    cpuGroup.userData.description = "Five-layer CPU study model (Substrate, ALU/CU, Cache, Bus/MC, IHS)";
    cpuGroup.userData.explode = 1;
    cpuGroup.userData.tagsVisible = true;
    cpuGroup.userData.setExplode = setExplode;
    cpuGroup.userData.setTagsVisible = setTagsVisible;

    cpuGroup.userData.dispose = () => {
        for (const sprite of allTags) {
            sprite.material.map?.dispose();
            sprite.material.dispose();
        }
        cpuGroup.traverse(child => {
            if (child.isMesh) {
                child.geometry?.dispose();
            }
        });
    };

    cpuGroup.position.set(0, -2.2, 0);
    return cpuGroup;
}