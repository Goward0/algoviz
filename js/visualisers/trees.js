/**
 * AlgoViz — Binary Search Tree Visualiser
 *
 * Implements: Insert, Delete, Search, In/Pre/Post-Order Traversal.
 * Renders the tree on a <canvas> element with animated highlights.
 */

class TreeVisualiser {
  constructor(controller) {
    this.ctrl = controller;
    this.canvas = document.getElementById('treeCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.actionSelect = document.getElementById('treeAction');
    this.valueInput = document.getElementById('treeValue');
    this.runBtn = document.getElementById('treeRun');
    this.clearBtn = document.getElementById('treeClear');

    this.elNodes = document.getElementById('treeNodes');
    this.elHeight = document.getElementById('treeHeight');
    this.elOp = document.getElementById('treeOp');

    this.root = null;
    this.highlightedNodes = new Set();
    this.visitedNodes = new Set();
    this.foundNode = null;

    this._bind();
    this._resize();

    // Insert some initial values
    [50, 30, 70, 20, 40, 60, 80].forEach(v => this._insertNode(v));
    this._draw();
    this._updateInfo();
  }

  _bind() {
    this.runBtn.addEventListener('click', () => this.run());
    this.clearBtn.addEventListener('click', () => this.clear());
    this.valueInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.run(); });
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
    this._draw();
  }

  // ---- BST Operations ----

  _insertNode(val, node = undefined, parent = null, side = null) {
    if (node === undefined) node = this.root;
    if (!node) {
      const newNode = { val, left: null, right: null, parent, side };
      if (!parent) this.root = newNode;
      else if (side === 'left') parent.left = newNode;
      else parent.right = newNode;
      return newNode;
    }
    if (val < node.val) return this._insertNode(val, node.left, node, 'left');
    if (val > node.val) return this._insertNode(val, node.right, node, 'right');
    return node; // duplicate, ignore
  }

  _deleteNode(val, node = undefined) {
    if (node === undefined) node = this.root;
    if (!node) return null;
    if (val < node.val) { node.left = this._deleteNode(val, node.left); return node; }
    if (val > node.val) { node.right = this._deleteNode(val, node.right); return node; }
    // Found node
    if (!node.left) return node.right;
    if (!node.right) return node.left;
    // Two children: find in-order successor
    let succ = node.right;
    while (succ.left) succ = succ.left;
    node.val = succ.val;
    node.right = this._deleteNode(succ.val, node.right);
    return node;
  }

  _searchNode(val, node = undefined) {
    if (node === undefined) node = this.root;
    if (!node || node.val === val) return node;
    return val < node.val ? this._searchNode(val, node.left) : this._searchNode(val, node.right);
  }

  _getHeight(node = undefined) {
    if (node === undefined) node = this.root;
    if (!node) return 0;
    return 1 + Math.max(this._getHeight(node.left), this._getHeight(node.right));
  }

  _countNodes(node = undefined) {
    if (node === undefined) node = this.root;
    if (!node) return 0;
    return 1 + this._countNodes(node.left) + this._countNodes(node.right);
  }

  // ---- Traversals (generate steps) ----

  _inOrder(node, steps) {
    if (!node) return;
    this._inOrder(node.left, steps);
    steps.push({ type: 'visit', val: node.val });
    this._inOrder(node.right, steps);
  }

  _preOrder(node, steps) {
    if (!node) return;
    steps.push({ type: 'visit', val: node.val });
    this._preOrder(node.left, steps);
    this._preOrder(node.right, steps);
  }

  _postOrder(node, steps) {
    if (!node) return;
    this._postOrder(node.left, steps);
    this._postOrder(node.right, steps);
    steps.push({ type: 'visit', val: node.val });
  }

  _searchSteps(val) {
    const steps = [];
    let node = this.root;
    while (node) {
      steps.push({ type: 'compare', val: node.val });
      if (val === node.val) { steps.push({ type: 'found', val: node.val }); return steps; }
      if (val < node.val) node = node.left;
      else node = node.right;
    }
    steps.push({ type: 'notfound' });
    return steps;
  }

  _insertSteps(val) {
    const steps = [];
    let node = this.root;
    while (node) {
      steps.push({ type: 'compare', val: node.val });
      if (val === node.val) return steps; // duplicate
      if (val < node.val) {
        if (!node.left) { steps.push({ type: 'insert', val }); break; }
        node = node.left;
      } else {
        if (!node.right) { steps.push({ type: 'insert', val }); break; }
        node = node.right;
      }
    }
    if (!this.root) steps.push({ type: 'insert', val });
    return steps;
  }

  // ---- Run action ----

  run() {
    const action = this.actionSelect.value;
    const val = parseInt(this.valueInput.value);

    this.highlightedNodes.clear();
    this.visitedNodes.clear();
    this.foundNode = null;

    let steps = [];

    if (['insert', 'delete', 'search'].includes(action)) {
      if (isNaN(val)) { this.valueInput.focus(); return; }
    }

    switch (action) {
      case 'insert':
        steps = this._insertSteps(val);
        break;
      case 'delete':
        steps = this._searchSteps(val); // Show search first
        break;
      case 'search':
        steps = this._searchSteps(val);
        break;
      case 'inorder':
        this._inOrder(this.root, steps);
        break;
      case 'preorder':
        this._preOrder(this.root, steps);
        break;
      case 'postorder':
        this._postOrder(this.root, steps);
        break;
    }

    this.elOp.textContent = action.charAt(0).toUpperCase() + action.slice(1);

    this.ctrl.load(steps, (step, idx) => {
      if (!step) {
        this.highlightedNodes.clear();
        this.visitedNodes.clear();
        this.foundNode = null;
        this._draw();
        return;
      }

      if (step.type === 'visit') {
        this.visitedNodes.add(step.val);
        this.highlightedNodes.clear();
        this.highlightedNodes.add(step.val);
      } else if (step.type === 'compare') {
        this.highlightedNodes.clear();
        this.highlightedNodes.add(step.val);
      } else if (step.type === 'found') {
        this.foundNode = step.val;
        this.highlightedNodes.clear();
      } else if (step.type === 'insert') {
        this._insertNode(step.val);
        this.highlightedNodes.clear();
        this.highlightedNodes.add(step.val);
        this._updateInfo();
      } else if (step.type === 'notfound') {
        this.highlightedNodes.clear();
      }

      this._draw();
    }, () => {
      // On complete
      if (action === 'delete' && !isNaN(val)) {
        this.root = this._deleteNode(val, this.root);
        this._updateInfo();
        this.highlightedNodes.clear();
        this._draw();
      }
    });
  }

  clear() {
    this.root = null;
    this.highlightedNodes.clear();
    this.visitedNodes.clear();
    this.foundNode = null;
    this.ctrl.load([], () => {});
    this._updateInfo();
    this._draw();
  }

  _updateInfo() {
    this.elNodes.textContent = this._countNodes();
    this.elHeight.textContent = this._getHeight();
  }

  // ---- Canvas Drawing ----

  _draw() {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (!this.root) {
      ctx.fillStyle = '#444d5a';
      ctx.font = '14px IBM Plex Mono';
      ctx.textAlign = 'center';
      ctx.fillText('Empty tree. Insert values to begin.', W / 2, H / 2);
      return;
    }

    const nodeRadius = 22;
    const yGap = 60;
    const positions = new Map();

    // Compute positions via in-order index
    let idx = 0;
    const assignPositions = (node, depth) => {
      if (!node) return;
      assignPositions(node.left, depth + 1);
      const xSpacing = Math.max(40, W / (this._countNodes() + 1));
      positions.set(node.val, {
        x: (idx + 1) * xSpacing,
        y: 50 + depth * yGap,
      });
      idx++;
      assignPositions(node.right, depth + 1);
    };
    assignPositions(this.root, 0);

    // Draw edges
    const drawEdges = (node) => {
      if (!node) return;
      const pos = positions.get(node.val);
      if (node.left) {
        const lp = positions.get(node.left.val);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(lp.x, lp.y);
        ctx.strokeStyle = '#2a3548';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawEdges(node.left);
      }
      if (node.right) {
        const rp = positions.get(node.right.val);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(rp.x, rp.y);
        ctx.strokeStyle = '#2a3548';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawEdges(node.right);
      }
    };
    drawEdges(this.root);

    // Draw nodes
    const drawNodes = (node) => {
      if (!node) return;
      const pos = positions.get(node.val);

      let fillColor = '#151a23';
      let strokeColor = '#2a3548';
      let textColor = '#c9d1d9';

      if (this.foundNode === node.val) {
        fillColor = '#0d2818';
        strokeColor = '#3fb950';
        textColor = '#3fb950';
      } else if (this.highlightedNodes.has(node.val)) {
        fillColor = 'rgba(240,136,62,0.15)';
        strokeColor = '#f0883e';
        textColor = '#f0883e';
      } else if (this.visitedNodes.has(node.val)) {
        fillColor = 'rgba(88,166,255,0.12)';
        strokeColor = '#58a6ff';
        textColor = '#58a6ff';
      }

      // Circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, nodeRadius, 0, Math.PI * 2);
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Value
      ctx.fillStyle = textColor;
      ctx.font = '600 14px IBM Plex Mono';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.val, pos.x, pos.y);

      drawNodes(node.left);
      drawNodes(node.right);
    };
    drawNodes(this.root);
  }
}
