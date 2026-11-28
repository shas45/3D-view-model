# 🚀 3D Lab – Interactive Hardware & OS Architecture Viewer

An interactive 3D web application built with **Three.js** that helps users explore computer hardware, microprocessor architecture, operating system concepts, and virtual memory through 3D visualization and animation.

3D Lab makes complex computer science concepts easier to understand by allowing users to interact with, rotate, and explore 3D models.

## ✨ Features

### 🖥️ 3D Architecture Models

Explore different computer science concepts through interactive 3D models:

- **Motherboard Architecture** – Explore motherboard components and their arrangement.
- **CPU Architecture** – Understand the internal structure of a CPU.
- **8086 Microprocessor Architecture** – Visualize the organization of the 8086 microprocessor.
- **Operating System Architecture** – Explore the different layers of an operating system.
- **Virtual Memory, Paging & Segmentation** – Understand memory management concepts.
- **Animated Paging & Page Swapping** – Visualize page faults, swap-in, and swap-out operations using animated 3D elements.

### 🎮 Interactive Controls

- Rotate, pan, and zoom models using mouse controls.
- Switch between different architecture models.
- Use camera presets:
  - Overview
  - Side Stack
  - Top-Down
- Adjust the exploded view using the explode slider.
- Toggle 3D labels to identify model components.
- Hover over components to highlight them.
- Click on components to view study notes.

### ✋ Hand Gesture Controls

Integrated **MediaPipe Hand Landmarker** to control 3D models using a webcam.

- **One-Hand Movement:** Rotate the 3D model.
- **Two-Hand Movement:** Zoom and rotate the model.
- **Pinch Gesture:** Trigger the exploded view to explore internal components.

Hand tracking provides an additional way to interact with the 3D environment without relying entirely on mouse controls.

## 📸 Screenshots

### Motherboard Architecture

![Motherboard Architecture](screenshots/motherboard-view.png)

*Interactive motherboard model with component labels, exploded view controls, and hand tracking.*

<!-- Add more screenshots here as they become available. -->

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and layout |
| JavaScript (ES Modules) | Application logic |
| Three.js | 3D rendering and visualization |
| MediaPipe Tasks Vision | Real-time hand tracking |
| Node.js | JavaScript runtime |
| Express.js | Local development server |

## 📂 Project Structure

```text
3D-view-model/
│
├── index.html
├── style.css
├── script.js
├── server.js
├── hand-controls.js
│
├── screenshots/
│   └── motherboard-view.png
│
└── models/
    ├── motherboard-levels.js
    ├── cpu-levels.js
    ├── microprocessor-levels.js
    ├── os-levels.js
    ├── vm-paging-levels.js
    └── paging-swap-anim.js
```

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the repository

```bash
git clone https://github.com/shas45/3D-view-model.git
```

### 2. Navigate to the project directory

```bash
cd 3D-view-model
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the Express server

```bash
npm start
```

### 5. Open the application

Visit:

```text
http://localhost:5173
```

Allow webcam access when using hand gesture controls.

**Requirements:**
- Node.js and npm
- A modern web browser
- Webcam for hand tracking

## 🎯 Project Objective

The main objective of 3D Lab is to make computer science learning more interactive and visual.

Instead of relying only on static diagrams and theoretical explanations, users can explore hardware architecture, operating system layers, and memory management through interactive 3D models.

## 🔮 Future Improvements

- Add more computer hardware models.
- Expand interactive architecture visualizations.
- Improve gesture-based interactions.
- Add more educational explanations and study notes.

## 👨‍💻 Author

**Shashi Ranjan Gupta**

- GitHub: [@shas45](https://github.com/shas45)

---

⭐ If you find this project interesting, consider giving the repository a star!