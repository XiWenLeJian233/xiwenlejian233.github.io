(() => {
  const root = document.documentElement;
  const stage = document.getElementById('intro-stage');
  if (!stage) return;

  let exitTimer;
  let finishTimer;
  const finish = () => {
    clearTimeout(exitTimer);
    clearTimeout(finishTimer);
    stage.remove();
    root.classList.add('intro-done');
  };

  stage.querySelector('.intro-skip').addEventListener('click', finish);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash) {
    finish();
    return;
  }

  const figures = [stage.querySelector('.intro-back'), stage.querySelector('.intro-front')];
  Promise.all(figures.map(img => img.decode ? img.decode().catch(() => {}) : Promise.resolve())).then(() => {
    if (!stage.isConnected) return;
    stage.classList.add('is-ready');
    exitTimer = setTimeout(() => stage.classList.add('is-leaving'), 2450);
    finishTimer = setTimeout(finish, 3350);
  });
})();
