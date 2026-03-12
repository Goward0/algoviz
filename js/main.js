/**
 * AlgoViz — Main Entry Point
 *
 * Initialises the playback controller and all visualisers,
 * handles tab navigation and connects playback to the active tab.
 */

(() => {
  'use strict';

  // ---- Controller ----
  const controller = new PlaybackController();

  // ---- Visualisers ----
  const sorting = new SortingVisualiser(controller);
  const pathfinding = new PathfindingVisualiser(controller);
  const trees = new TreeVisualiser(controller);
  const graphs = new GraphVisualiser(controller);

  // Map tab name → visualiser
  const visualisers = { sorting, pathfinding, trees, graphs };
  let activeTab = 'sorting';

  // ---- Tab navigation ----
  const tabs = document.querySelectorAll('.nav-tab');
  const panels = document.querySelectorAll('.tab-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      if (target === activeTab) return;

      // Pause current playback
      controller.pause();

      // Switch UI
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`panel-${target}`).classList.add('active');

      activeTab = target;

      // Resize canvases if needed
      if (target === 'trees') trees._resize();
      if (target === 'graphs') { graphs._resize(); graphs._draw(); }

      // Reset step counter display
      controller.load([], () => {});
    });
  });

  // ---- Connect play button to active visualiser ----
  // Override play to trigger algorithm run if steps are empty
  const origPlay = controller.play.bind(controller);
  controller.play = function () {
    if (this.steps.length === 0) {
      // Generate steps first
      switch (activeTab) {
        case 'sorting':
          sorting.generate();
          break;
        case 'pathfinding':
          pathfinding.run();
          break;
        case 'trees':
          trees.run();
          break;
        case 'graphs':
          graphs.run();
          break;
      }
    }
    // Small delay to let steps load, then play
    setTimeout(() => origPlay(), 50);
  };

  // ---- Keyboard shortcuts ----
  document.addEventListener('keydown', (e) => {
    // Don't trigger shortcuts when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        controller.togglePlay();
        break;
      case 'ArrowRight':
        e.preventDefault();
        controller.stepForward();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        controller.stepBack();
        break;
      case 'KeyR':
        e.preventDefault();
        controller.reset();
        break;
    }
  });
})();
