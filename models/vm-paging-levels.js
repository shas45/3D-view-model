import * as THREE from "three";

// ==========================================
// MATERIALS
// ==========================================

const materials = {
    baseDark: new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.55
    }),

    frameNeutral: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.4
    }),

    frameMappedA: new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 0.25,
        roughness: 0.3
    }),

    frameMappedB: new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.25,
        roughness: 0.3
    }),

    frameMappedC: new THREE.MeshStandardMaterial({
        color: 0x0d9488,
        emissive: 0x0f766e,
        emissiveIntensity: 0.25,
        roughness: 0.3
    }),

    swapAmber: new THREE.MeshStandardMaterial({
        color: 0xb45309,
        roughness: 0.4
    }),

    pteRow: new THREE.MeshStandardMaterial({
        color: 0x312e81,
        roughness: 0.35
    }),

    ptePresent: new THREE.MeshStandardMaterial({
        color: 0x15803d,
        roughness: 0.35
    }),

    pteSwapped: new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        roughness: 0.35
    }),

    mmuViolet: new THREE.MeshStandardMaterial({
        color: 0x6d28d9,
        roughness: 0.35
    }),

    tlbHitGreen: new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 0.35,
        roughness: 0.3
    }),

    tlbMissAmber: new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.3,
        roughness: 0.3
    }),

    cacheHitCyan: new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.3,
        roughness: 0.3
    }),

    cacheMissRose: new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.25,
        roughness: 0.35
    }),

    pageBlue: new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        roughness: 0.35
    }),

    offsetYellow: new THREE.MeshStandardMaterial({
        color: 0xeab308,
        roughness: 0.3
    }),

    segCode: new THREE.MeshStandardMaterial({
        color: 0x059669,
        roughness: 0.35
    }),

    segData: new THREE.MeshStandardMaterial({
        color: 0x4f46e5,
        roughness: 0.35
    }),

    segHeap: new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.35
    }),

    segStack: new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        roughness: 0.35
    }),

    vaSlate: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.4
    }),

    linkA: new THREE.MeshStandardMaterial({
        color: 0x4ade80,
        emissive: 0x22c55e,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.85
    }),

    linkB: new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.85
    }),

    linkC: new THREE.MeshStandardMaterial({
        color: 0x2dd4bf,
        emissive: 0x0d9488,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.85
    }),

    linkSwap: new THREE.MeshStandardMaterial({
        color: 0xf87171,
        emissive: 0xef4444,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.8
    }),

    offsetBeam: new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xeab308,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.82
    })
};

// ==========================================
// HELPERS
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
        new THREE.CylinderGeometry(rTop, rBottom, h, 20),
        mat
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
}

function createConnectorBetween(parent, p1, p2, radius, mat) {
    const start = new THREE.Vector3(...p1);
    const end = new THREE.Vector3(...p2);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = Math.max(0.05, dir.length());

    const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, len, 12),
        mat
    );
    mesh.position.copy(start).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.clone().normalize()
    );
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
}

function updateConnectorBetween(mesh, p1, p2, radius = 0.055) {
    const start = new THREE.Vector3(...p1);
    const end = new THREE.Vector3(...p2);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = Math.max(0.05, dir.length());

    mesh.geometry.dispose();
    mesh.geometry = new THREE.CylinderGeometry(radius, radius, len, 12);
    mesh.position.copy(start).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.clone().normalize()
    );
}

function addLayerLabel(parent, text) {
    const canvas = document.createElement("canvas");
    canvas.width = 580;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#101827";
    ctx.fillRect(0, 0, 580, 128);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 574, 122);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 31px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 290, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: texture, transparent: true })
    );
    sprite.position.set(7.9, 0, 0);
    sprite.scale.set(4.2, 0.9, 1);
    parent.add(sprite);
    return sprite;
}

function addPartTag(parent, text, x, y, z, accent = "#38bdf8") {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 80;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "rgba(10, 17, 30, 0.92)";
    ctx.fillRect(0, 0, 400, 80);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 396, 76);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 21px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 200, 40);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false
    });

    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.set(2.2, 0.44, 1);
    sprite.userData.isPartTag = true;

    parent.add(sprite);
    return sprite;
}

// ==========================================
// MAIN VIRTUAL MEMORY, PAGING & SEGMENTATION MODEL
// ==========================================

export function createVmPagingLevels() {
    const vmGroup = new THREE.Group();
    vmGroup.name = "Virtual_Memory_Paging_Segmentation";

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
        vmGroup.add(group);
        levels.push(group);
        return group;
    }

    function tagPart(parent, text, x, y, z, accent) {
        const sprite = addPartTag(parent, text, x, y, z, accent);
        allTags.push(sprite);
        return sprite;
    }

    // ======================================
    // LEVEL 1: PHYSICAL RAM FRAMES, CACHE & SWAP
    // ======================================
    const l1 = createLevel(
        "LEVEL 1 - RAM FRAMES, CACHE & SWAP",
        0,
        0,
        "Physical RAM holds fixed Frames (0..4). CPU Cache (L1/L2/L3) serves hot data fast (Cache Hit); a Cache Miss fetches from RAM Frames, while P=0 pages load from Swap/Disk."
    );
    addBox(l1, 10.2, 0.34, 6.6, 0, 0, 0, materials.baseDark);

    // X positions for Frames 0..4
    const frameX = [-3.8, -2.05, -0.3, 1.45, 3.2];
    const frameMats = [
        materials.frameNeutral, // Frame 0
        materials.frameMappedB, // Frame 1 <- Page 1
        materials.frameNeutral, // Frame 2
        materials.frameMappedA, // Frame 3 <- Page 0
        materials.frameMappedC  // Frame 4 <- Page 2
    ];
    const frameLabels = [
        "Frame 0 (Free)",
        "Frame 1 (←P1)",
        "Frame 2 (Free)",
        "Frame 3 (←P0)",
        "Frame 4 (←P2)"
    ];

    for (let i = 0; i < 5; i++) {
        addBox(l1, 1.45, 0.34, 2.0, frameX[i], 0.3, -1.1, frameMats[i]);
        tagPart(l1, frameLabels[i], frameX[i], 0.92, -1.1, "#38bdf8");
    }

    // Cache Hit vs Cache Miss blocks + Swap
    addBox(l1, 2.5, 0.32, 1.3, -2.7, 0.28, 1.8, materials.cacheHitCyan);
    tagPart(l1, "Cache HIT (Fast L1/L2)", -2.7, 0.88, 1.8, "#22d3ee");

    addBox(l1, 2.5, 0.32, 1.3, 0.0, 0.28, 1.8, materials.cacheMissRose);
    tagPart(l1, "Cache MISS → RAM Frame", 0.0, 0.88, 1.8, "#fb7185");

    addBox(l1, 2.6, 0.32, 1.3, 2.8, 0.28, 1.8, materials.swapAmber);
    tagPart(l1, "Swap / Disk (Page Fault)", 2.8, 0.88, 1.8, "#fbbf24");

    // ======================================
    // LEVEL 2: PAGE TABLE (PTEs)
    // ======================================
    const l2 = createLevel(
        "LEVEL 2 - PAGE TABLE (PTEs)",
        0.4,
        1.7,
        "Indexed by Virtual Page Number (VPN). Each PTE stores Physical Frame Number (PFN), Present bit (P=1 in RAM, P=0 on Disk), and R/W/X permissions."
    );
    addBox(l2, 9.8, 0.28, 6.2, 0, 0, 0, materials.pteRow);

    const pteX = [-3.3, -1.1, 1.1, 3.3];
    addBox(l2, 1.95, 0.32, 1.9, pteX[0], 0.25, -0.7, materials.ptePresent);
    tagPart(l2, "PTE 0 → Frame 3 (P=1)", pteX[0], 0.88, -0.7, "#4ade80");

    addBox(l2, 1.95, 0.32, 1.9, pteX[1], 0.25, -0.7, materials.ptePresent);
    tagPart(l2, "PTE 1 → Frame 1 (P=1)", pteX[1], 0.88, -0.7, "#38bdf8");

    addBox(l2, 1.95, 0.32, 1.9, pteX[2], 0.25, -0.7, materials.ptePresent);
    tagPart(l2, "PTE 2 → Frame 4 (P=1)", pteX[2], 0.88, -0.7, "#2dd4bf");

    addBox(l2, 1.95, 0.32, 1.9, pteX[3], 0.25, -0.7, materials.pteSwapped);
    tagPart(l2, "PTE 3 → Swap (P=0)", pteX[3], 0.88, -0.7, "#f87171");

    // ======================================
    // LEVEL 3: MMU & TLB (HIT VS MISS)
    // ======================================
    const l3 = createLevel(
        "LEVEL 3 - MMU & TLB (HIT / MISS)",
        0.8,
        3.4,
        "TLB HIT: VPN found in TLB -> direct Frame lookup (~1 cycle). TLB MISS: VPN not in TLB -> walk Page Table in memory, update TLB, then access Frame."
    );
    addBox(l3, 9.4, 0.28, 5.8, 0, 0, 0, materials.mmuViolet);

    addBox(l3, 3.0, 0.34, 2.0, -3.0, 0.26, -0.3, materials.mmuViolet);
    tagPart(l3, "MMU (VPN | Offset)", -3.0, 0.9, -0.3, "#c084fc");

    addBox(l3, 3.0, 0.34, 2.0, 0.1, 0.26, -0.3, materials.tlbHitGreen);
    tagPart(l3, "TLB HIT (Direct Frame)", 0.1, 0.9, -0.3, "#4ade80");

    addBox(l3, 3.0, 0.34, 2.0, 3.2, 0.26, -0.3, materials.tlbMissAmber);
    tagPart(l3, "TLB MISS → Page Table", 3.2, 0.9, -0.3, "#fbbf24");

    // ======================================
    // LEVEL 4: PAGING (FIXED PAGES + OFFSET)
    // ======================================
    const l4 = createLevel(
        "LEVEL 4 - PAGING (FIXED PAGES)",
        1.2,
        5.1,
        "Virtual memory is split into fixed-size Pages (e.g., 4 KB). VPN selects the Page Table row; Page Offset passes straight through to index the byte inside the Frame."
    );
    addBox(l4, 9.0, 0.26, 5.4, 0, 0, 0, materials.baseDark);

    const pageX = [-3.3, -1.1, 1.1, 3.3];
    addBox(l4, 1.85, 0.3, 1.9, pageX[0], 0.24, -0.6, materials.pageBlue);
    tagPart(l4, "Page 0 (VPN 0)", pageX[0], 0.86, -0.6, "#4ade80");

    addBox(l4, 1.85, 0.3, 1.9, pageX[1], 0.24, -0.6, materials.pageBlue);
    tagPart(l4, "Page 1 (VPN 1)", pageX[1], 0.86, -0.6, "#38bdf8");

    addBox(l4, 1.85, 0.3, 1.9, pageX[2], 0.24, -0.6, materials.pageBlue);
    tagPart(l4, "Page 2 (VPN 2)", pageX[2], 0.86, -0.6, "#2dd4bf");

    addBox(l4, 1.85, 0.3, 1.9, pageX[3], 0.24, -0.6, materials.offsetYellow);
    tagPart(l4, "Page 3 (VPN 3)", pageX[3], 0.86, -0.6, "#f87171");

    addBox(l4, 7.6, 0.22, 1.2, 0, 0.22, 1.5, materials.offsetYellow);
    tagPart(l4, "Page Offset Bits (Unchanged)", 0, 0.82, 1.5, "#facc15");

    // ======================================
    // LEVEL 5: SEGMENTATION (LOGICAL BLOCKS)
    // ======================================
    const l5 = createLevel(
        "LEVEL 5 - SEGMENTATION (LOGICAL)",
        1.58,
        6.8,
        "Logical program segments—Code, Data, Heap, Stack—with Base & Limit bounds checking before mapping onto pages/frames."
    );
    addBox(l5, 8.6, 0.26, 5.0, 0, 0, 0, materials.baseDark);

    addBox(l5, 1.85, 0.32, 2.0, -3.1, 0.25, 0, materials.segCode);
    tagPart(l5, "Code Segment", -3.1, 0.88, 0, "#34d399");

    addBox(l5, 1.85, 0.32, 2.0, -1.05, 0.25, 0, materials.segData);
    tagPart(l5, "Data Segment", -1.05, 0.88, 0, "#818cf8");

    addBox(l5, 1.85, 0.32, 2.0, 1.0, 0.25, 0, materials.segHeap);
    tagPart(l5, "Heap Segment", 1.0, 0.88, 0, "#fbbf24");

    addBox(l5, 1.85, 0.32, 2.0, 3.05, 0.25, 0, materials.segStack);
    tagPart(l5, "Stack (Base/Limit)", 3.05, 0.88, 0, "#fb7185");

    // ======================================
    // LEVEL 6: PROCESS VIRTUAL ADDRESS SPACE
    // ======================================
    const l6 = createLevel(
        "LEVEL 6 - VIRTUAL ADDRESS SPACE",
        1.95,
        8.5,
        "Process sees a contiguous Virtual Address (VA). MMU splits VA into [VPN | Offset], checks TLB, walks Page Table on miss, and accesses Cache/RAM."
    );
    addBox(l6, 8.0, 0.26, 4.4, 0, 0, 0, materials.vaSlate);
    addBox(l6, 6.8, 0.28, 1.8, 0, 0.24, 0, materials.pageBlue);
    tagPart(l6, "Virtual Address (VA) → [VPN | Offset]", 0, 0.9, 0, "#38bdf8");

    // ======================================
    // MAPPING CONNECTORS (PAGE -> PTE -> FRAME)
    // ======================================
    // Page 0 -> PTE 0 (Level 4 to Level 2)
    const connP0ToPte0 = createConnectorBetween(
        vmGroup, [pageX[0], 5.1, -0.6], [pteX[0], 1.7, -0.7], 0.055, materials.linkA
    );
    // PTE 0 -> Frame 3 (Level 2 to Level 1)
    const connPte0ToF3 = createConnectorBetween(
        vmGroup, [pteX[0], 1.7, -0.7], [frameX[3], 0.0, -1.1], 0.055, materials.linkA
    );

    // Page 1 -> PTE 1 -> Frame 1
    const connP1ToPte1 = createConnectorBetween(
        vmGroup, [pageX[1], 5.1, -0.6], [pteX[1], 1.7, -0.7], 0.055, materials.linkB
    );
    const connPte1ToF1 = createConnectorBetween(
        vmGroup, [pteX[1], 1.7, -0.7], [frameX[1], 0.0, -1.1], 0.055, materials.linkB
    );

    // Page 2 -> PTE 2 -> Frame 4
    const connP2ToPte2 = createConnectorBetween(
        vmGroup, [pageX[2], 5.1, -0.6], [pteX[2], 1.7, -0.7], 0.055, materials.linkC
    );
    const connPte2ToF4 = createConnectorBetween(
        vmGroup, [pteX[2], 1.7, -0.7], [frameX[4], 0.0, -1.1], 0.055, materials.linkC
    );

    // Page 3 -> PTE 3 -> Swap/Disk
    const connP3ToPte3 = createConnectorBetween(
        vmGroup, [pageX[3], 5.1, -0.6], [pteX[3], 1.7, -0.7], 0.05, materials.linkSwap
    );
    const connPte3ToSwap = createConnectorBetween(
        vmGroup, [pteX[3], 1.7, -0.7], [2.8, 0.0, 1.8], 0.05, materials.linkSwap
    );

    // Offset pass-through beam (front-left)
    const offsetBeam = addCylinder(
        vmGroup, 0.08, 0.08, 5.1,
        -4.4, 2.55, 1.5,
        materials.offsetBeam
    );
    const offsetTag = addPartTag(
        vmGroup, "Offset → Frame Byte", -4.4, 2.8, 1.5, "#facc15"
    );
    allTags.push(offsetTag);

    const mapSummaryTag = addPartTag(
        vmGroup, "Non-Contiguous Page→Frame Map", 0.0, 2.55, -2.2, "#4ade80"
    );
    allTags.push(mapSummaryTag);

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
        vmGroup.userData.explode = t;

        for (const level of levels) {
            level.position.y = THREE.MathUtils.lerp(
                level.userData.assembledY,
                level.userData.explodedY,
                t
            );
        }

        const yL1 = l1.position.y;
        const yL2 = l2.position.y;
        const yL4 = l4.position.y;

        updateConnectorBetween(connP0ToPte0, [pageX[0], yL4 + 0.15, -0.6], [pteX[0], yL2 + 0.15, -0.7]);
        updateConnectorBetween(connPte0ToF3, [pteX[0], yL2 - 0.1, -0.7], [frameX[3], yL1 + 0.35, -1.1]);

        updateConnectorBetween(connP1ToPte1, [pageX[1], yL4 + 0.15, -0.6], [pteX[1], yL2 + 0.15, -0.7]);
        updateConnectorBetween(connPte1ToF1, [pteX[1], yL2 - 0.1, -0.7], [frameX[1], yL1 + 0.35, -1.1]);

        updateConnectorBetween(connP2ToPte2, [pageX[2], yL4 + 0.15, -0.6], [pteX[2], yL2 + 0.15, -0.7]);
        updateConnectorBetween(connPte2ToF4, [pteX[2], yL2 - 0.1, -0.7], [frameX[4], yL1 + 0.35, -1.1]);

        updateConnectorBetween(connP3ToPte3, [pageX[3], yL4 + 0.15, -0.6], [pteX[3], yL2 + 0.15, -0.7], 0.045);
        updateConnectorBetween(connPte3ToSwap, [pteX[3], yL2 - 0.1, -0.7], [2.8, yL1 + 0.3, 1.8], 0.045);

        const bottomY = yL1 + 0.2;
        const topY = yL4 + 0.15;
        const span = Math.max(0.3, topY - bottomY);
        const midY = bottomY + span * 0.5;

        offsetBeam.position.y = midY;
        offsetBeam.scale.y = span / 5.1;
        offsetTag.position.y = midY;

        mapSummaryTag.position.y = THREE.MathUtils.lerp(yL1 + 0.4, yL2 + 0.85, t);

        const linkOpacity = THREE.MathUtils.clamp(t * 1.2, 0.15, 0.88);
        materials.linkA.opacity = linkOpacity;
        materials.linkB.opacity = linkOpacity;
        materials.linkC.opacity = linkOpacity;
        materials.linkSwap.opacity = linkOpacity;
        materials.offsetBeam.opacity = linkOpacity;

        updateTagDisplay(t);
    }

    function setTagsVisible(visible) {
        tagsVisible = Boolean(visible);
        vmGroup.userData.tagsVisible = tagsVisible;
        updateTagDisplay(vmGroup.userData.explode ?? 1);
    }

    vmGroup.userData.levels = levels;
    vmGroup.userData.title = "Virtual Memory, Paging & Segmentation";
    vmGroup.userData.description = "Page-to-PTE-to-Frame mapping, TLB Hit/Miss, Cache Hit/Miss, and Swap/Segmentation";
    vmGroup.userData.explode = 1;
    vmGroup.userData.tagsVisible = true;
    vmGroup.userData.setExplode = setExplode;
    vmGroup.userData.setTagsVisible = setTagsVisible;

    vmGroup.userData.dispose = () => {
        for (const sprite of allTags) {
            sprite.material.map?.dispose();
            sprite.material.dispose();
        }
        vmGroup.traverse(child => {
            if (child.isMesh) {
                child.geometry?.dispose();
            }
        });
    };

    vmGroup.position.set(0, -3.2, 0);
    return vmGroup;
}