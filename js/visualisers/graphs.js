/**
 * AlgoViz — Graph Visualiser
 *
 * Implements: BFS, DFS, Topological Sort on an adjacency list.
 * Renders nodes with a simple force-directed layout on <canvas>.
 */

class GraphVisualiser {
  constructor(controller) {
    this.ctrl = controller;
    this.canvas = document.getElementById('graphCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.algoSelect = document.getElementById('graphAlgo');
    this.presetSelect = document.getElementById('graphPreset');
    this.generateBtn = document.getElementById('graphGenerate');

    this.elVisited = document.getElementById('graphVisited');
    this.elOrder = document.getElementById('graphOrder');

    this.nodes = [];   // { id, x, y, label }
    this.edges = [];   // { from, to }
    this.directed = false;
    this.startNode = 0;
    this.visitedNodes = new Set();
    this.activeNode = null;
    this.visitOrder = [];

    this._bind();
    this._resize();
    this.generate();
  }

  _bind() {
    this.generateBtn.addEventListener('click', () => this.generate());
    this.presetSelect.addEventListener('change', () => this.generate());
    this.canvas.addEventListener('click', (e) => this._onClick(e));
    window.addEventListener('resize', () => { this._resize(); this._draw(); });
  }

  _resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  _onClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    for (const node of this.nodes) {
      const dx = mx - node.x, dy = my - node.y;
      if (dx * dx + dy * dy < 25 * 25) {
        this.startNode = node.id;
        this.visitedNodes.clear();
        this.activeNode = null;
        this.visitOrder = [];
        this._draw();
        this.ctrl.load([], () => {});
        this.elVisited.textContent = '0';
        this.elOrder.textContent = `Start: ${node.label}`;
        return;
      }
    }
  }

  generate() {
    const preset = this.presetSelect.value;
    this.visitedNodes.clear();
    this.activeNode = null;
    this.visitOrder = [];
    this.elVisited.textContent = '0';
    this.elOrder.textContent = '—';

    switch (preset) {
      case 'small':   this._smallGraph(); break;
      case 'medium':  this._mediumGraph(); break;
      case 'directed':this._dagGraph(); break;
    }

    this._layoutNodes();
    this._draw();
    this.ctrl.load([], () => {});
  }

  _smallGraph() {
    this.directed = false;
    this.nodes = 'ABCDEF'.split('').map((l, i) => ({ id: i, label: l, x: 0, y: 0 }));
    this.edges = [
      { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 },
      { from: 2, to: 4 }, { from: 3, to: 5 }, { from: 4, to: 5 },
      { from: 1, to: 2 },
    ];
    this.startNode = 0;
  }

  _mediumGraph() {
    this.directed = false;
    this.nodes = 'ABCDEFGHIJ'.split('').map((l, i) => ({ id: i, label: l, x: 0, y: 0 }));
    this.edges = [
      { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 1, to: 4 },
      { from: 2, to: 5 }, { from: 3, to: 6 }, { from: 4, to: 7 }, { from: 5, to: 8 },
      { from: 6, to: 9 }, { from: 7, to: 9 }, { from: 2, to: 4 }, { from: 5, to: 7 },
    ];
    this.startNode = 0;
  }

  _dagGraph() {
    this.directed = true;
    this.nodes = 'ABCDEFGH'.split('').map((l, i) => ({ id: i, label: l, x: 0, y: 0 }));
    this.edges = [
      { from: 0, to: 2 }, { from: 0, to: 3 }, { from: 1, to: 3 }, { from: 1, to: 4 },
      { from: 2, to: 5 }, { from: 3, to: 5 }, { from: 3, to: 6 }, { from: 4, to: 6 },
      { from: 5, to: 7 }, { from: 6, to: 7 },
    ];
    this.startNode = 0;
  }

  /** Simple force-directed layout (few iterations). */
  _layoutNodes() {
    const W = this.canvas.width;
    const H = this.canvas.height;
    const n = this.nodes.length;
    const padding = 60;

    // Initialize positions in a circle
    this.nodes.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      node.x = W / 2 + (W / 3 - padding) * Math.cos(angle);
      node.y = H / 2 + (H / 3 - padding) * Math.sin(angle);
    });

    // Simple force simulation
    for (let iter = 0; iter < 100; iter++) {
      // Repulsion between all nodes
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          let dx = this.nodes[j].x - this.nodes[i].x;
          let dy = this.nodes[j].y - this.nodes[i].y;
          let dist = Math.sqrt(dx * dx + dy * dy) || 1;
          let force = 8000 / (dist * dist);
          let fx = (dx / dist) * force;
          let fy = (dy / dist) * force;
          this.nodes[i].x -= fx;
          this.nodes[i].y -= fy;
          this.nodes[j].x += fx;
          this.nodes[j].y += fy;
        }
      }

      // Attraction along edges
      for (const edge of this.edges) {
        const a = this.nodes[edge.from];
        const b = this.nodes[edge.to];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.sqrt(dx * dx + dy * dy) || 1;
        let force = (dist - 120) * 0.05;
        let fx = (dx / dist) * force;
        let fy = (dy / dist) * force;
        a.x += fx; a.y += fy;
        b.x -= fx; b.y -= fy;
      }

      // Center gravity
      this.nodes.forEach(node => {
        node.x += (W / 2 - node.x) * 0.01;
        node.y += (H / 2 - node.y) * 0.01;
        // Clamp
        node.x = Math.max(padding, Math.min(W - padding, node.x));
        node.y = Math.max(padding, Math.min(H - padding, node.y));
      });
    }
  }

  // ---- Algorithm execution ----

  run() {
    this.visitedNodes.clear();
    this.activeNode = null;
    this.visitOrder = [];
    this.elVisited.textContent = '0';

    const algo = this.algoSelect.value;
    let steps;

    switch (algo) {
      case 'bfs': steps = this._bfs(); break;
      case 'dfs': steps = this._dfs(); break;
      case 'topological': steps = this._topologicalSort(); break;
      default: return;
    }

    this.ctrl.load(steps, (step, idx) => {
      if (!step) {
        this.visitedNodes.clear();
        this.activeNode = null;
        this.visitOrder = [];
        this._draw();
        return;
      }

      this.activeNode = step.nodeId;
      this.visitedNodes.add(step.nodeId);
      this.visitOrder.push(this.nodes[step.nodeId].label);
      this.elVisited.textContent = this.visitedNodes.size;
      this.elOrder.textContent = this.visitOrder.join(' → ');
      this._draw();
    });
  }

  // ---- BFS ----
  _bfs() {
    const steps = [];
    const visited = new Set();
    const queue = [this.startNode];
    visited.add(this.startNode);

    while (queue.length > 0) {
      const id = queue.shift();
      steps.push({ nodeId: id });
      for (const edge of this.edges) {
        let neighbor = null;
        if (edge.from === id && !visited.has(edge.to)) neighbor = edge.to;
        if (!this.directed && edge.to === id && !visited.has(edge.from)) neighbor = edge.from;
        if (neighbor !== null) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
    return steps;
  }

  // ---- DFS ----
  _dfs() {
    const steps = [];
    const visited = new Set();

    const dfs = (id) => {
      if (visited.has(id)) return;
      visited.add(id);
      steps.push({ nodeId: id });
      for (const edge of this.edges) {
        if (edge.from === id && !visited.has(edge.to)) dfs(edge.to);
        if (!this.directed && edge.to === id && !visited.has(edge.from)) dfs(edge.from);
      }
    };

    dfs(this.startNode);
    return steps;
  }

  // ---- Topological Sort (Kahn's algorithm) ----
  _topologicalSort() {
    if (!this.directed) {
      this.elOrder.textContent = 'Requires a directed graph (DAG)';
      return [];
    }

    const n = this.nodes.length;
    const inDegree = Array(n).fill(0);
    const adj = Array.from({ length: n }, () => []);

    for (const edge of this.edges) {
      adj[edge.from].push(edge.to);
      inDegree[edge.to]++;
    }

    const queue = [];
    for (let i = 0; i < n; i++) {
      if (inDegree[i] === 0) queue.push(i);
    }

    const steps = [];
    while (queue.length > 0) {
      const id = queue.shift();
      steps.push({ nodeId: id });
      for (const neighbor of adj[id]) {
        inDegree[neighbor]--;
        if (inDegree[neighbor] === 0) queue.push(neighbor);
      }
    }

    return steps;
  }

  // ---- Canvas Drawing ----

  _draw() {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.clearRect(0, 0, W, H);

    const nodeRadius = 24;

    // Draw edges
    for (const edge of this.edges) {
      const a = this.nodes[edge.from];
      const b = this.nodes[edge.to];

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = '#1e2636';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Arrow for directed graphs
      if (this.directed) {
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        const tipX = b.x - nodeRadius * Math.cos(angle);
        const tipY = b.y - nodeRadius * Math.sin(angle);
        const arrowLen = 10;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - arrowLen * Math.cos(angle - 0.35), tipY - arrowLen * Math.sin(angle - 0.35));
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - arrowLen * Math.cos(angle + 0.35), tipY - arrowLen * Math.sin(angle + 0.35));
        ctx.strokeStyle = '#2a3548';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Draw nodes
    for (const node of this.nodes) {
      let fillColor = '#151a23';
      let strokeColor = '#2a3548';
      let textColor = '#c9d1d9';

      if (node.id === this.startNode && this.visitedNodes.size === 0) {
        strokeColor = '#f0883e';
        textColor = '#f0883e';
      }

      if (this.activeNode === node.id) {
        fillColor = 'rgba(240,136,62,0.2)';
        strokeColor = '#f0883e';
        textColor = '#f0883e';
      } else if (this.visitedNodes.has(node.id)) {
        fillColor = 'rgba(88,166,255,0.12)';
        strokeColor = '#58a6ff';
        textColor = '#58a6ff';
      }

      ctx.beginPath();
      ctx.arc(node.x, node.y, nodeRadius, 0, Math.PI * 2);
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = textColor;
      ctx.font = '600 15px IBM Plex Mono';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.label, node.x, node.y);
    }
  }
}
