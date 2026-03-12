/**
 * AlgoViz — Pathfinding Visualiser
 *
 * Implements: BFS, DFS, Dijkstra, A* on a 2D grid.
 * Users can draw walls, drag start/end, and generate mazes.
 */

class PathfindingVisualiser {
  constructor(controller) {
    this.ctrl = controller;
    this.canvas = document.getElementById('pathCanvas');
    this.algoSelect = document.getElementById('pathAlgo');
    this.clearBtn = document.getElementById('pathClear');
    this.mazeBtn = document.getElementById('pathMaze');

    this.elVisited = document.getElementById('pathVisited');
    this.elLength = document.getElementById('pathLength');
    this.elComplexity = document.getElementById('pathComplexity');

    this.cols = 35;
    this.rows = 20;
    this.grid = [];
    this.start = { r: 10, c: 3 };
    this.end = { r: 10, c: 31 };

    this.isDrawing = false;
    this.drawMode = null; // 'wall', 'erase', 'start', 'end'

    this._bind();
    this._initGrid();
  }

  _bind() {
    this.clearBtn.addEventListener('click', () => this._clearWalls());
    this.mazeBtn.addEventListener('click', () => this._generateMaze());
    this.algoSelect.addEventListener('change', () => this._clearVisualization());

    // Mouse events for wall drawing
    this.canvas.addEventListener('mousedown', (e) => this._onMouseDown(e));
    document.addEventListener('mousemove', (e) => this._onMouseMove(e));
    document.addEventListener('mouseup', () => this._onMouseUp());

    // Prevent context menu on grid
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _initGrid() {
    this.grid = Array.from({ length: this.rows }, () =>
      Array.from({ length: this.cols }, () => 0) // 0=empty, 1=wall
    );
    this._render();
  }

  _render() {
    this.canvas.style.gridTemplateColumns = `repeat(${this.cols}, 1fr)`;
    this.canvas.style.gridTemplateRows = `repeat(${this.rows}, 1fr)`;

    this.canvas.innerHTML = '';
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.r = r;
        cell.dataset.c = c;
        if (this.grid[r][c] === 1) cell.classList.add('wall');
        if (r === this.start.r && c === this.start.c) cell.classList.add('start');
        if (r === this.end.r && c === this.end.c) cell.classList.add('end');
        this.canvas.appendChild(cell);
      }
    }
  }

  _getCell(r, c) {
    return this.canvas.querySelector(`[data-r="${r}"][data-c="${c}"]`);
  }

  _clearWalls() {
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    this._render();
    this.ctrl.load([], () => {});
    this.elVisited.textContent = '0';
    this.elLength.textContent = '0';
  }

  _clearVisualization() {
    // Only clear visited/path classes, keep walls
    this.canvas.querySelectorAll('.visited, .visiting, .path').forEach(el => {
      el.classList.remove('visited', 'visiting', 'path');
    });
    this.ctrl.load([], () => {});
    this.elVisited.textContent = '0';
    this.elLength.textContent = '0';
  }

  // ---- Mouse interaction ----

  _onMouseDown(e) {
    const cell = e.target.closest('.cell');
    if (!cell) return;
    const r = parseInt(cell.dataset.r);
    const c = parseInt(cell.dataset.c);

    if (r === this.start.r && c === this.start.c) {
      this.drawMode = 'start';
    } else if (r === this.end.r && c === this.end.c) {
      this.drawMode = 'end';
    } else {
      this.drawMode = this.grid[r][c] === 1 ? 'erase' : 'wall';
      this.grid[r][c] = this.drawMode === 'wall' ? 1 : 0;
      cell.classList.toggle('wall', this.drawMode === 'wall');
    }
    this.isDrawing = true;
  }

  _onMouseMove(e) {
    if (!this.isDrawing) return;
    const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('.cell');
    if (!cell) return;
    const r = parseInt(cell.dataset.r);
    const c = parseInt(cell.dataset.c);

    if (this.drawMode === 'start') {
      if (this.grid[r][c] !== 1 && !(r === this.end.r && c === this.end.c)) {
        this._getCell(this.start.r, this.start.c)?.classList.remove('start');
        this.start = { r, c };
        cell.classList.add('start');
      }
    } else if (this.drawMode === 'end') {
      if (this.grid[r][c] !== 1 && !(r === this.start.r && c === this.start.c)) {
        this._getCell(this.end.r, this.end.c)?.classList.remove('end');
        this.end = { r, c };
        cell.classList.add('end');
      }
    } else if (this.drawMode === 'wall' || this.drawMode === 'erase') {
      if (!(r === this.start.r && c === this.start.c) && !(r === this.end.r && c === this.end.c)) {
        this.grid[r][c] = this.drawMode === 'wall' ? 1 : 0;
        cell.classList.toggle('wall', this.drawMode === 'wall');
      }
    }
  }

  _onMouseUp() {
    this.isDrawing = false;
    this.drawMode = null;
  }

  // ---- Maze generation (recursive backtracker) ----

  _generateMaze() {
    // Fill everything with walls, then carve passages
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(1));

    const visited = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    const stack = [];

    // Start carving from (1,1)
    const sr = 1, sc = 1;
    this.grid[sr][sc] = 0;
    visited[sr][sc] = true;
    stack.push([sr, sc]);

    const dirs = [[0, 2], [2, 0], [0, -2], [-2, 0]];

    while (stack.length > 0) {
      const [cr, cc] = stack[stack.length - 1];
      const neighbors = dirs
        .map(([dr, dc]) => [cr + dr, cc + dc])
        .filter(([nr, nc]) => nr > 0 && nr < this.rows - 1 && nc > 0 && nc < this.cols - 1 && !visited[nr][nc]);

      if (neighbors.length === 0) {
        stack.pop();
        continue;
      }

      const [nr, nc] = neighbors[Math.floor(Math.random() * neighbors.length)];
      // Carve wall between
      this.grid[(cr + nr) / 2][(cc + nc) / 2] = 0;
      this.grid[nr][nc] = 0;
      visited[nr][nc] = true;
      stack.push([nr, nc]);
    }

    // Ensure start and end are open
    this.start = { r: 1, c: 1 };
    this.end = { r: this.rows - 2, c: this.cols - 2 };
    this.grid[this.start.r][this.start.c] = 0;
    this.grid[this.end.r][this.end.c] = 0;

    this._render();
    this.ctrl.load([], () => {});
  }

  // ---- Algorithm execution ----

  run() {
    this._clearVisualization();
    const algo = this.algoSelect.value;
    let result;

    switch (algo) {
      case 'bfs':      result = this._bfs(); break;
      case 'dfs':      result = this._dfs(); break;
      case 'dijkstra': result = this._dijkstra(); break;
      case 'astar':    result = this._astar(); break;
      default: return;
    }

    const complexity = {
      bfs: 'O(V + E)', dfs: 'O(V + E)',
      dijkstra: 'O(V² / V·log V)', astar: 'O(E·log V)',
    };
    this.elComplexity.textContent = complexity[algo] || '—';

    const { steps, pathSteps } = result;
    const allSteps = [...steps, ...pathSteps];

    this.ctrl.load(allSteps, (step, idx) => {
      if (!step) { this._render(); return; }
      const cell = this._getCell(step.r, step.c);
      if (!cell) return;
      // Remove previous visiting state
      if (step.type === 'visit') {
        cell.classList.add('visited');
        this.elVisited.textContent = parseInt(this.elVisited.textContent) + 1;
      } else if (step.type === 'path') {
        cell.classList.add('path');
        cell.classList.remove('visited');
        this.elLength.textContent = parseInt(this.elLength.textContent) + 1;
      }
    });
  }

  // ---- BFS ----
  _bfs() {
    const steps = [], pathSteps = [];
    const visited = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    const parent = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    const queue = [this.start];
    visited[this.start.r][this.start.c] = true;
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    let found = false;

    while (queue.length > 0) {
      const { r, c } = queue.shift();
      if (r === this.end.r && c === this.end.c) { found = true; break; }
      steps.push({ r, c, type: 'visit' });

      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && !visited[nr][nc] && this.grid[nr][nc] === 0) {
          visited[nr][nc] = true;
          parent[nr][nc] = { r, c };
          queue.push({ r: nr, c: nc });
        }
      }
    }

    if (found) this._tracePath(parent, pathSteps);
    return { steps, pathSteps };
  }

  // ---- DFS ----
  _dfs() {
    const steps = [], pathSteps = [];
    const visited = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    const parent = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    const stack = [this.start];
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    let found = false;

    while (stack.length > 0) {
      const { r, c } = stack.pop();
      if (visited[r][c]) continue;
      visited[r][c] = true;
      if (r === this.end.r && c === this.end.c) { found = true; break; }
      steps.push({ r, c, type: 'visit' });

      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && !visited[nr][nc] && this.grid[nr][nc] === 0) {
          parent[nr][nc] = parent[nr][nc] || { r, c };
          stack.push({ r: nr, c: nc });
        }
      }
    }

    if (found) this._tracePath(parent, pathSteps);
    return { steps, pathSteps };
  }

  // ---- Dijkstra ----
  _dijkstra() {
    const steps = [], pathSteps = [];
    const dist = Array.from({ length: this.rows }, () => Array(this.cols).fill(Infinity));
    const visited = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    const parent = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];

    dist[this.start.r][this.start.c] = 0;
    // Simple priority queue (array scan — fine for grid sizes)
    const pq = [{ r: this.start.r, c: this.start.c, d: 0 }];
    let found = false;

    while (pq.length > 0) {
      pq.sort((a, b) => a.d - b.d);
      const { r, c, d } = pq.shift();
      if (visited[r][c]) continue;
      visited[r][c] = true;
      if (r === this.end.r && c === this.end.c) { found = true; break; }
      steps.push({ r, c, type: 'visit' });

      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && !visited[nr][nc] && this.grid[nr][nc] === 0) {
          const nd = d + 1;
          if (nd < dist[nr][nc]) {
            dist[nr][nc] = nd;
            parent[nr][nc] = { r, c };
            pq.push({ r: nr, c: nc, d: nd });
          }
        }
      }
    }

    if (found) this._tracePath(parent, pathSteps);
    return { steps, pathSteps };
  }

  // ---- A* ----
  _astar() {
    const steps = [], pathSteps = [];
    const gScore = Array.from({ length: this.rows }, () => Array(this.cols).fill(Infinity));
    const visited = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    const parent = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];

    const h = (r, c) => Math.abs(r - this.end.r) + Math.abs(c - this.end.c); // Manhattan

    gScore[this.start.r][this.start.c] = 0;
    const open = [{ r: this.start.r, c: this.start.c, f: h(this.start.r, this.start.c) }];
    let found = false;

    while (open.length > 0) {
      open.sort((a, b) => a.f - b.f);
      const { r, c } = open.shift();
      if (visited[r][c]) continue;
      visited[r][c] = true;
      if (r === this.end.r && c === this.end.c) { found = true; break; }
      steps.push({ r, c, type: 'visit' });

      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && !visited[nr][nc] && this.grid[nr][nc] === 0) {
          const ng = gScore[r][c] + 1;
          if (ng < gScore[nr][nc]) {
            gScore[nr][nc] = ng;
            parent[nr][nc] = { r, c };
            open.push({ r: nr, c: nc, f: ng + h(nr, nc) });
          }
        }
      }
    }

    if (found) this._tracePath(parent, pathSteps);
    return { steps, pathSteps };
  }

  _tracePath(parent, pathSteps) {
    const path = [];
    let cur = this.end;
    while (cur && !(cur.r === this.start.r && cur.c === this.start.c)) {
      path.push(cur);
      cur = parent[cur.r][cur.c];
    }
    path.reverse();
    path.forEach(p => pathSteps.push({ r: p.r, c: p.c, type: 'path' }));
  }
}
