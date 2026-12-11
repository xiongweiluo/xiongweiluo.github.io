// The film and cues come from ReLoop Scout's staff sign-in screen.
(() => {
  const scene = document.querySelector('.cover-reloop');
  const film = scene.querySelector('video');
  const control = document.querySelector('#project-reloop .scan-control');
  const caption = scene.querySelector('.scan-caption');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const phases = [
    [0, 'Furniture drop-off'],
    [4.65, 'Scan the furniture label'],
    [8.32, 'Match product'],
    [10.79, 'Check the shelf against the catalogue'],
    [12.42, 'Return the scanner'],
    [14.28, 'Ready for the next item'],
    [17.55, 'Furniture drop-off'],
  ];
  let visible = false;
  let pausedByUser = false;

  function syncScene() {
    const time = film.currentTime;
    const phase = phases.reduce((prev, next) => next[0] <= time ? next : prev);
    const still = reduced.matches || !!film.error;
    const match = !still && phase === phases[2];
    scene.classList.toggle('show-match', match);
    scene.classList.toggle('scan-still', still);
    const label = still ? 'Match product' : phase[1];
    if (caption.textContent !== label) caption.textContent = label;
  }

  function labelControl() {
    control.classList.toggle('playing', !film.paused);
    control.setAttribute('aria-label', film.paused ? 'Play scanning animation' : 'Pause scanning animation');
  }

  function syncPlayback() {
    syncScene();
    control.hidden = reduced.matches || !!film.error;
    if (control.hidden || !visible || document.hidden || pausedByUser) {
      film.pause();
    } else {
      if (!film.hasAttribute('src')) film.src = film.dataset.clip;
      film.muted = true;
      film.play().catch(labelControl);
    }
    labelControl();
  }

  control.addEventListener('click', () => {
    pausedByUser = !film.paused;
    syncPlayback();
  });
  film.addEventListener('play', labelControl);
  film.addEventListener('pause', labelControl);
  if (typeof VTTCue === 'function') {
    const cues = film.addTextTrack('metadata');
    cues.mode = 'hidden';
    phases.forEach(([start, label], index) => {
      cues.addCue(new VTTCue(start, phases[index + 1]?.[0] ?? 19.2, label));
    });
    cues.addEventListener('cuechange', syncScene);
  } else {
    film.addEventListener('timeupdate', syncScene);
  }
  film.addEventListener('seeked', syncScene);
  film.addEventListener('error', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  reduced.addEventListener('change', syncPlayback);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(scene);
  syncPlayback();
})();
