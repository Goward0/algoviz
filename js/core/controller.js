/**
 * AlgoViz — Playback Controller
 *
 * Shared engine for all visualisers. Manages a step history
 * and provides play, pause, step-forward, step-back, and reset.
 */

class PlaybackController {
  constructor() {
    this.steps = [];
    this.currentStep = -1;
    this.isPlaying = false;
    this.timer = null;
    this.speed = 50;           // 1–100 from slider
    this.renderFn = null;      // called with (step, index) on each frame
    this.onComplete = null;    // called when animation finishes
    this.onStepChange = null;  // called with (index, total) on step change

    // DOM
    this.btnPlay = document.getElementById('btnPlayPause');
    this.btnStepFwd = document.getElementById('btnStepForward');
    this.btnStepBack = document.getElementById('btnStepBack');
    this.btnReset = document.getElementById('btnReset');
    this.speedSlider = document.getElementById('speedSlider');
    this.stepCounter = document.getElementById('stepCounter');
    this.iconPlay = this.btnPlay.querySelector('.icon-play');
    this.iconPause = this.btnPlay.querySelector('.icon-pause');

    this._bind();
  }

  _bind() {
    this.btnPlay.addEventListener('click', () => this.togglePlay());
    this.btnStepFwd.addEventListener('click', () => this.stepForward());
    this.btnStepBack.addEventListener('click', () => this.stepBack());
    this.btnReset.addEventListener('click', () => this.reset());
    this.speedSlider.addEventListener('input', (e) => {
      this.speed = parseInt(e.target.value);
    });
  }

  /** Load a new set of steps and reset playback. */
  load(steps, renderFn, onComplete = null) {
    this.pause();
    this.steps = steps;
    this.currentStep = -1;
    this.renderFn = renderFn;
    this.onComplete = onComplete;
    this._updateUI();
  }

  /** Get delay in ms from speed slider (1=slow, 100=fast). */
  _getDelay() {
    // Map 1–100 → 800ms–10ms (exponential feel)
    return Math.max(10, 800 - (this.speed / 100) * 790);
  }

  togglePlay() {
    this.isPlaying ? this.pause() : this.play();
  }

  play() {
    if (this.currentStep >= this.steps.length - 1) return;
    this.isPlaying = true;
    this._showPauseIcon();
    this._tick();
  }

  pause() {
    this.isPlaying = false;
    clearTimeout(this.timer);
    this._showPlayIcon();
  }

  stepForward() {
    if (this.currentStep >= this.steps.length - 1) return;
    this.pause();
    this.currentStep++;
    this._render();
  }

  stepBack() {
    if (this.currentStep < 0) return;
    this.pause();
    this.currentStep--;
    this._render();
  }

  reset() {
    this.pause();
    this.currentStep = -1;
    this._updateUI();
    if (this.renderFn && this.steps.length > 0) {
      // Render the initial state (step -1 triggers a reset render)
      this.renderFn(null, -1);
    }
  }

  _tick() {
    if (!this.isPlaying) return;
    if (this.currentStep >= this.steps.length - 1) {
      this.pause();
      if (this.onComplete) this.onComplete();
      return;
    }
    this.currentStep++;
    this._render();
    this.timer = setTimeout(() => this._tick(), this._getDelay());
  }

  _render() {
    if (this.renderFn && this.currentStep >= 0 && this.currentStep < this.steps.length) {
      this.renderFn(this.steps[this.currentStep], this.currentStep);
    }
    this._updateUI();
  }

  _updateUI() {
    const total = this.steps.length;
    const current = this.currentStep + 1;
    this.stepCounter.textContent = `Step ${Math.max(0, current)} / ${total}`;
    if (this.onStepChange) this.onStepChange(this.currentStep, total);
  }

  _showPlayIcon() {
    this.iconPlay.classList.remove('hidden');
    this.iconPause.classList.add('hidden');
  }

  _showPauseIcon() {
    this.iconPlay.classList.add('hidden');
    this.iconPause.classList.remove('hidden');
  }
}
