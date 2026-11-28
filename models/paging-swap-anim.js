import * as THREE from "three";

function addTag(parent, text, x, y, z, accent = "#38bdf8") {
    const canvas = document.createElement("canvas");
    canvas.width = 420;
    canvas.height = 84;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "rgba(10, 17, 30, 0.92)";
    ctx.fillRect(0, 0, 420, 84);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 416, 80);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 23px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 210, 42);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false
    });

    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.set(2.5, 0.5, 1);
    sprite.userData.isPartTag = true;

    parent.add(sprite);
    return sprite;
}

export function createPagingSwapAnimLevels() {
    const group = new THREE.Group();
    group.name = "Animated_Paging_Swap";

    const levels = [];
    const allTags = [];
    const activeTransfers = [];
    let paused = false;
    let tagsVisible = true;
    let processCounter = 1;

    function makeDeck(name, yAssembled, yExploded, colorHex, accentHex, note) {
        const deck = new THREE.Group();
        deck.name = name;
        deck.userData.levelName = name;
        deck.userData.assembledY = yAssembled;
        deck.userData.explodedY = yExploded;
        deck.userData.note = note;
        deck.position.y = yExploded;

        const slab = new THREE.Mesh(
            new THREE.BoxGeometry(8.5, 0.25, 5.2),
            new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 })
        );
        slab.castShadow = true;
        slab.receiveShadow = true;
        deck.add(slab);

        const tag = addTag(deck, name, 0, 0.72, 2.2, accentHex);
        allTags.push(tag);

        group.add(deck);
        levels.push(deck);
        return deck;
    }

    const swapDeck = makeDeck(
        "SWAP / DISK (P=0)",
        0.0,
        0.0,
        0x3b1d14,
        "#fbbf24",
        "Disk/Swap backing store holds pages not currently in physical RAM frames (Present bit P = 0)."
    );

    const ramDeck = makeDeck(
        "PHYSICAL RAM FRAMES",
        0.55,
        2.9,
        0x0f2942,
        "#22d3ee",
        "Physical memory divided into fixed-size frames where active pages (P = 1) live and get evicted when full."
    );

    const vmDeck = makeDeck(
        "VIRTUAL MEMORY PAGES",
        1.1,
        5.8,
        0x1e1b4b,
        "#818cf8",
        "Process virtual address space broken into fixed pages mapped to physical frames via the Page Table."
    );

    function spawnPacket(fromPos, toPos, colorHex = 0x38bdf8, duration = 1.4, loop = true) {
        const start = new THREE.Vector3(...fromPos);
        const end = new THREE.Vector3(...toPos);

        const packet = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 0.22, 0.45),
            new THREE.MeshStandardMaterial({
                color: colorHex,
                emissive: colorHex,
                emissiveIntensity: 0.55
            })
        );
        packet.position.copy(start);
        packet.castShadow = true;
        group.add(packet);

        const trailGeo = new THREE.BufferGeometry().setFromPoints([start.clone(), start.clone()]);
        const trailMat = new THREE.LineBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: 0.8
        });
        const trail = new THREE.Line(trailGeo, trailMat);
        group.add(trail);

        activeTransfers.push({ packet, trail, start, end, elapsed: 0, duration, loop });
    }

    function removeTransferAt(index) {
        const tr = activeTransfers[index];
        group.remove(tr.packet);
        group.remove(tr.trail);
        tr.packet.geometry?.dispose();
        tr.packet.material?.dispose();
        tr.trail.geometry?.dispose();
        tr.trail.material?.dispose();
        activeTransfers.splice(index, 1);
    }

    // Action 1: Spawn a process page load (Swap -> RAM -> VM)
    function spawnProcessSwap() {
        const pid = processCounter++;
        const xOffset = ((pid % 5) - 2) * 1.3;
        spawnPacket(
            [xOffset + 1.2, swapDeck.position.y + 0.2, 0.6],
            [xOffset, ramDeck.position.y + 0.2, 0.6],
            0xfbbf24,
            1.2,
            false
        );
        spawnPacket(
            [xOffset, ramDeck.position.y + 0.2, -0.6],
            [xOffset - 0.8, vmDeck.position.y + 0.2, -0.6],
            0x38bdf8,
            1.3,
            false
        );
        const tag = addTag(group, `P${pid} Page Loaded`, xOffset, ramDeck.position.y + 0.9, 0.6, "#4ade80");
        allTags.push(tag);
        updateTagDisplay(group.userData.explode ?? 1);
    }

    // Action 2: Trigger a Page Fault + Evict/Swap-Out (VM/RAM -> Swap)
    function triggerPageFault() {
        const lane = ((processCounter++) % 4) - 1.5;
        spawnPacket(
            [lane, ramDeck.position.y + 0.2, 1.2],
            [lane + 1.1, swapDeck.position.y + 0.2, 1.2],
            0xf87171,
            1.35,
            false
        );
        const tag = addTag(group, "Page Fault → Swap Out", lane + 0.6, 1.5, 1.2, "#f87171");
        allTags.push(tag);
        updateTagDisplay(group.userData.explode ?? 1);
    }

    function togglePause() {
        paused = !paused;
        return paused;
    }

    // Initial looping flow
    spawnPacket([2.2, 0.2, 0.5], [-1.5, 3.1, 0.5], 0xfbbf24, 1.8, true);
    spawnPacket([-1.5, 3.1, 0.5], [-2.5, 6.0, 0.5], 0x38bdf8, 1.6, true);

    function updateTagDisplay(explodeFactor) {
        const labelOpacity = THREE.MathUtils.clamp((explodeFactor - 0.1) / 0.35, 0, 1);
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
        group.userData.explode = t;
        for (const lvl of levels) {
            lvl.position.y = THREE.MathUtils.lerp(
                lvl.userData.assembledY,
                lvl.userData.explodedY,
                t
            );
        }
        updateTagDisplay(t);
    }

    function setTagsVisible(visible) {
        tagsVisible = Boolean(visible);
        group.userData.tagsVisible = tagsVisible;
        updateTagDisplay(group.userData.explode ?? 1);
    }

    function update(dt) {
        if (paused) return;

        for (let i = activeTransfers.length - 1; i >= 0; i--) {
            const tr = activeTransfers[i];
            tr.elapsed += dt;
            const rawT = Math.min(tr.elapsed / tr.duration, 1);
            const eased = rawT < 0.5
                ? 4 * rawT * rawT * rawT
                : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

            tr.packet.position.lerpVectors(tr.start, tr.end, eased);

            const posAttr = tr.trail.geometry.getAttribute("position");
            posAttr.setXYZ(0, tr.start.x, tr.start.y, tr.start.z);
            posAttr.setXYZ(1, tr.packet.position.x, tr.packet.position.y, tr.packet.position.z);
            posAttr.needsUpdate = true;

            if (rawT >= 1) {
                if (tr.loop) {
                    tr.elapsed = 0;
                } else {
                    removeTransferAt(i);
                }
            }
        }
    }

    group.userData.levels = levels;
    group.userData.title = "Animated Paging & Page Swap";
    group.userData.explode = 1;
    group.userData.tagsVisible = true;
    group.userData.setExplode = setExplode;
    group.userData.setTagsVisible = setTagsVisible;
    group.userData.update = update;
    group.userData.spawnProcessSwap = spawnProcessSwap;
    group.userData.triggerPageFault = triggerPageFault;
    group.userData.togglePause = togglePause;
    group.userData.actions = [
        { label: "Spawn Swap In", method: "spawnProcessSwap" },
        { label: "Page Fault / Swap Out", method: "triggerPageFault" },
        { label: "Pause / Resume", method: "togglePause" }
    ];

    group.userData.dispose = () => {
        for (let i = activeTransfers.length - 1; i >= 0; i--) {
            removeTransferAt(i);
        }
        for (const sprite of allTags) {
            sprite.material.map?.dispose();
            sprite.material.dispose();
        }
        group.traverse((child) => {
            if (child.isMesh) {
                child.geometry?.dispose();
            }
        });
    };

    group.position.set(0, -2.5, 0);
    return group;
}