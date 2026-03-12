# ⚡ AlgoViz — Algorithm Visualiser

An interactive, step-through visualiser for sorting algorithms, pathfinding, binary search trees, and graph traversals. Built with vanilla JavaScript and HTML5 Canvas — no frameworks, no dependencies, no build step.

> Built as a DSA portfolio project — demonstrates algorithm implementation, data structure design, and interactive UI development.

![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?style=flat&logo=javascript&logoColor=000)
![HTML5 Canvas](https://img.shields.io/badge/Canvas-HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

🔗 **[Live Demo →](https://goward0.github.io/algoviz)**

---

## Features

### Sorting Algorithms
- **Bubble Sort**, **Selection Sort**, **Insertion Sort**, **Merge Sort**, **Quick Sort**
- Animated bar chart with colour-coded comparisons, swaps, and pivots
- Live stats: comparison count, swap count, time/space complexity

### Pathfinding
- **BFS**, **DFS**, **Dijkstra's Algorithm**, **A\* Search**
- Interactive grid: click to draw walls, drag start/end nodes
- Recursive maze generation (backtracker algorithm)
- Visual distinction between visited cells and final path

### Binary Search Trees
- **Insert**, **Delete**, **Search** with step-by-step animation
- **In-Order**, **Pre-Order**, **Post-Order** traversals
- Canvas-rendered tree with dynamic layout
- Node/height counter

### Graph Algorithms
- **BFS**, **DFS**, **Topological Sort** (Kahn's algorithm)
- Force-directed node layout on canvas
- Directed and undirected graph presets
- Click any node to set it as the start vertex
- Visit order displayed in real-time

### Shared Controls
- ▶️ **Play** / ⏸ **Pause** — auto-animate through steps
- ⏩ **Step Forward** / ⏪ **Step Back** — manual step-through
- 🔄 **Reset** — return to initial state
- **Speed slider** — control animation speed (10ms–800ms)
- **Keyboard shortcuts** — Space (play/pause), ←→ (step), R (reset)

## Getting Started

No build step, no dependencies. Just open it:

```bash
git clone https://github.com/Goward0/algoviz.git
cd algoviz
open index.html
```

Or use any static server:

```bash
npx serve .
```

### Deploy to GitHub Pages

1. Push to GitHub
2. Go to Settings → Pages → Source: **main branch**, folder: **/ (root)**
3. Your visualiser is now live at `https://goward0.github.io/algoviz`

## Project Structure

```
algoviz/
├── index.html                  # App shell — sidebar, tabs, controls
├── css/
│   └── style.css               # All styles — CSS variables, responsive, dark theme
├── js/
│   ├── core/
│   │   └── controller.js       # Shared playback engine (play, pause, step, reset)
│   ├── visualisers/
│   │   ├── sorting.js          # 5 sorting algorithms + bar chart renderer
│   │   ├── pathfinding.js      # 4 pathfinding algorithms + grid interaction
│   │   ├── trees.js            # BST operations + canvas tree renderer
│   │   └── graphs.js           # Graph traversals + force-directed layout
│   └── main.js                 # App init, tab switching, keyboard shortcuts
├── LICENSE
└── README.md
```

## Architecture

| Decision | Rationale |
|---|---|
| Step-based animation model | Each algorithm pre-computes an array of "steps" (snapshots). The shared PlaybackController walks through them — enabling play, pause, step-forward, step-back, and speed control with zero algorithm-specific playback code. |
| Algorithms implemented from scratch | No library calls — every sort, search, and traversal is hand-written to demonstrate understanding. |
| Canvas for trees & graphs | DOM-based rendering (like the sorting bars) doesn't scale well for node-edge layouts. Canvas gives pixel-level control for positioning, edges, and arrows. |
| Force-directed graph layout | Nodes auto-arrange via repulsion + edge attraction, avoiding manual coordinate placement. |
| No build tools | Keeps the project immediately runnable and reviewable — no `npm install` required. |
| CSS custom properties | Single source of truth for the entire colour system; easy to re-theme. |

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause |
| `→` | Step Forward |
| `←` | Step Back |
| `R` | Reset |

## Complexity Reference

| Algorithm | Time | Space |
|---|---|---|
| Bubble Sort | O(n²) | O(1) |
| Selection Sort | O(n²) | O(1) |
| Insertion Sort | O(n²) | O(1) |
| Merge Sort | O(n log n) | O(n) |
| Quick Sort | O(n log n) avg | O(log n) |
| BFS | O(V + E) | O(V) |
| DFS | O(V + E) | O(V) |
| Dijkstra | O(V²) / O(V log V) | O(V) |
| A* | O(E log V) | O(V) |
| Topological Sort | O(V + E) | O(V) |

## License

[MIT](LICENSE)
