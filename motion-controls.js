(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.p-garden, .p-rhino, .p-pet').forEach(card => {
    const video = card.querySelector('video');
    const button = card.querySelector('.motion-toggle, .scan-control');
    if (!video || !button) return;
    const iconOnly = button.classList.contains('scan-control');
    const project = card.querySelector('h3').textContent.trim();
    let manual = false, visible = false;

    function label() {
      const paused = video.paused;
      card.dataset.motionPaused = String(paused);
      if (iconOnly) {
        button.classList.toggle('playing', !paused);
        button.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} ${project} animation`);
      } else {
        button.textContent = paused ? 'Play motion' : 'Pause motion';
        button.setAttribute('aria-label', paused ? 'Play project animation' : 'Pause project animation');
        button.setAttribute('aria-pressed', String(paused));
      }
    }

    function sync() {
      button.hidden = reduce.matches;
      if (reduce.matches || document.hidden || !visible || manual) video.pause();
      else video.play().catch(label);
      label();
    }

    video.autoplay = !reduce.matches;
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    button.addEventListener('click', () => {
      manual = !video.paused;
      if (manual) video.pause();
      else video.play().catch(label);
    });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: .1 }).observe(video);
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', sync);
    sync();
  });
})();
