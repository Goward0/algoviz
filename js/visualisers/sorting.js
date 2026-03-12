/**
 * AlgoViz — Sorting Visualiser
 *
 * Implements: Bubble, Selection, Insertion, Merge, Quick Sort.
 * Each algorithm generates an array of "step" snapshots that
 * the playback controller can walk through.
 */

class SortingVisualiser {
  constructor(controller) {
    this.ctrl = controller;
    this.canvas = document.getElementById('sortCanvas');
    this.algoSelect = document.getElementById('sortAlgo');
    this.sizeSlider = document.getElementById('sortSize');
    this.generateBtn = document.getElementById('sortGenerate');

    // Stats
    this.elComparisons = document.getElementById('sortComparisons');
    this.elSwaps = document.getElementById('sortSwaps');
    this.elComplexity = document.getElementById('sortComplexity');
    this.elSpace = document.getElementById('sortSpace');

    this.array = [];
    this.size = parseInt(this.sizeSlider.value);

    this._bind();
    this.generate();
  }

  _bind() {
    this.generateBtn.addEventListener('click', () => this.generate());
    this.sizeSlider.addEventListener('input', (e) => {
      this.size = parseInt(e.target.value);
      this.generate();
    });
    this.algoSelect.addEventListener('change', () => this.generate());
  }

  /** Generate a random array and render it. */
  generate() {
    this.array = Array.from({ length: this.size }, () => Math.random() * 0.95 + 0.05);
    this._renderBars(this.array, {});
    this._updateComplexityInfo();
    this.ctrl.load([], () => {});  // clear playback
    this.elComparisons.textContent = '0';
    this.elSwaps.textContent = '0';

    // Pre-compute steps
    const steps = this._computeSteps();
    this.ctrl.load(steps, (step, idx) => this._renderStep(step, idx), () => {
      // On complete, mark all sorted
      this._renderBars(this.array, {}, true);
    });
  }

  /** Compute all steps for the selected algorithm. */
  _computeSteps() {
    const arr = [...this.array];
    const algo = this.algoSelect.value;
    switch (algo) {
      case 'bubble':    return this._bubbleSort(arr);
      case 'selection': return this._selectionSort(arr);
      case 'insertion': return this._insertionSort(arr);
      case 'merge':     return this._mergeSort(arr);
      case 'quick':     return this._quickSort(arr);
      default:          return [];
    }
  }

  // ---- Algorithms ----

  _bubbleSort(arr) {
    const steps = [];
    const n = arr.length;
    let comps = 0, swaps = 0;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        comps++;
        steps.push({ arr: [...arr], comparing: [j, j + 1], comps, swaps });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          steps.push({ arr: [...arr], swapping: [j, j + 1], comps, swaps });
        }
      }
    }
    return steps;
  }

  _selectionSort(arr) {
    const steps = [];
    const n = arr.length;
    let comps = 0, swaps = 0;
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        comps++;
        steps.push({ arr: [...arr], comparing: [minIdx, j], active: i, comps, swaps });
        if (arr[j] < arr[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        swaps++;
        steps.push({ arr: [...arr], swapping: [i, minIdx], comps, swaps });
      }
    }
    return steps;
  }

  _insertionSort(arr) {
    const steps = [];
    const n = arr.length;
    let comps = 0, swaps = 0;
    for (let i = 1; i < n; i++) {
      let j = i;
      while (j > 0) {
        comps++;
        steps.push({ arr: [...arr], comparing: [j - 1, j], active: i, comps, swaps });
        if (arr[j - 1] > arr[j]) {
          [arr[j - 1], arr[j]] = [arr[j - 1], arr[j]];
          swaps++;
          steps.push({ arr: [...arr], swapping: [j - 1, j], comps, swaps });
          j--;
        } else break;
      }
    }
    return steps;
  }

  _mergeSort(arr) {
    const steps = [];
    let comps = 0, swaps = 0;

    const merge = (a, l, m, r) => {
      const left = a.slice(l, m + 1);
      const right = a.slice(m + 1, r + 1);
      let i = 0, j = 0, k = l;
      while (i < left.length && j < right.length) {
        comps++;
        steps.push({ arr: [...a], comparing: [l + i, m + 1 + j], comps, swaps });
        if (left[i] <= right[j]) { a[k++] = left[i++]; }
        else { a[k++] = right[j++]; swaps++; }
        steps.push({ arr: [...a], swapping: [k - 1], comps, swaps });
      }
      while (i < left.length) { a[k++] = left[i++]; steps.push({ arr: [...a], active: k - 1, comps, swaps }); }
      while (j < right.length) { a[k++] = right[j++]; steps.push({ arr: [...a], active: k - 1, comps, swaps }); }
    };

    const sort = (a, l, r) => {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      sort(a, l, m);
      sort(a, m + 1, r);
      merge(a, l, m, r);
    };

    sort(arr, 0, arr.length - 1);
    return steps;
  }

  _quickSort(arr) {
    const steps = [];
    let comps = 0, swaps = 0;

    const partition = (a, lo, hi) => {
      const pivot = a[hi];
      steps.push({ arr: [...a], pivot: hi, comps, swaps });
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comps++;
        steps.push({ arr: [...a], comparing: [j, hi], pivot: hi, comps, swaps });
        if (a[j] < pivot) {
          [a[i], a[j]] = [a[j], a[i]];
          swaps++;
          steps.push({ arr: [...a], swapping: [i, j], pivot: hi, comps, swaps });
          i++;
        }
      }
      [a[i], a[hi]] = [a[hi], a[i]];
      swaps++;
      steps.push({ arr: [...a], swapping: [i, hi], comps, swaps });
      return i;
    };

    const sort = (a, lo, hi) => {
      if (lo >= hi) return;
      const p = partition(a, lo, hi);
      sort(a, lo, p - 1);
      sort(a, p + 1, hi);
    };

    sort(arr, 0, arr.length - 1);
    return steps;
  }

  // ---- Rendering ----

  _renderStep(step, idx) {
    if (!step) { this._renderBars(this.array, {}); return; }
    const highlights = {};
    if (step.comparing) step.comparing.forEach(i => highlights[i] = 'comparing');
    if (step.swapping) step.swapping.forEach(i => highlights[i] = 'swapping');
    if (step.pivot != null) highlights[step.pivot] = 'pivot';
    if (step.active != null) highlights[step.active] = 'active';
    this._renderBars(step.arr, highlights);
    this.elComparisons.textContent = step.comps;
    this.elSwaps.textContent = step.swaps;
  }

  _renderBars(arr, highlights = {}, allSorted = false) {
    this.canvas.innerHTML = arr.map((val, i) => {
      let cls = 'bar';
      if (allSorted) cls += ' sorted';
      else if (highlights[i]) cls += ` ${highlights[i]}`;
      return `<div class="${cls}" style="height:${val * 100}%"></div>`;
    }).join('');
  }

  _updateComplexityInfo() {
    const info = {
      bubble:    { time: 'O(n²)', space: 'O(1)' },
      selection: { time: 'O(n²)', space: 'O(1)' },
      insertion: { time: 'O(n²)', space: 'O(1)' },
      merge:     { time: 'O(n log n)', space: 'O(n)' },
      quick:     { time: 'O(n log n) avg', space: 'O(log n)' },
    };
    const algo = this.algoSelect.value;
    this.elComplexity.textContent = info[algo]?.time || '—';
    this.elSpace.textContent = info[algo]?.space || '—';
  }
}
