# 3D Lab · Interactive Hardware & OS Architecture Viewer

An interactive 3D web application built with **Three.js** to visualize computer hardware, microprocessor organization, operating system layers, and virtual memory paging/swapping in real time.

## Features

- **Multiple Architecture Models (`MODEL_REGISTRY`):**
  - Motherboard Architecture
  - CPU Architecture
  - 8086 Microprocessor Architecture
  - Operating System Architecture
  - Virtual Memory, Paging & Segmentation
  - Animated Paging & Page Swap (with live swap-in, page-fault/swap-out, and pause/resume actions)
- **Interactive Navigation & Controls:**
  - Mouse orbit, pan, and zoom (`OrbitControls`) plus smooth camera view presets (**Overview**, **Side Stack**, **Top-Down**)
  - Optional webcam-based hand tracking (`enableHandControls`) for rotation, zoom, and explode gestures
  - Explode slider (`0%–100%`) and 3D label toggle (**Tags: ON/OFF**)
  - Raycast hover highlighting and click-to-inspect layer study notes

## Project Structure

 
.
├── index.html
├── style.css
├── script.js
├── hand-controls.js
└── models/
    ├── motherboard-levels.js
    ├── cpu-levels.js
    ├── microprocessor-levels.js
    ├── os-levels.js
    ├── vm-paging-levels.js
    └── paging-swap-anim.js