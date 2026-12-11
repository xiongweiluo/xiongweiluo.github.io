(() => {
  const card = document.querySelector('.p-pet');
  if (card) {
    const button = card.querySelector('.pet-motion');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let paused = false;
    function updateMotion() {
      card.toggleAttribute('data-animate', !reduced.matches);
      card.toggleAttribute('data-still', paused || !visible || document.hidden);
      button.hidden = reduced.matches;
      button.textContent = paused ? 'Play' : 'Pause';
      button.setAttribute('aria-label', paused ? 'Play map animation' : 'Pause map animation');
      button.setAttribute('aria-pressed', String(paused));
    }
    button.addEventListener('click', () => {
      paused = !paused;
      updateMotion();
    });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateMotion();
    }).observe(card);
    reduced.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateMotion);
    updateMotion();
  }

  const slider = document.querySelector('#atlas-cut');
  if (slider) {
    const reveal = () => {
      const frame = slider.parentElement;
      frame.style.setProperty('--cut', slider.value + '%');
      frame.querySelector('.tag-left').hidden = slider.valueAsNumber < 28;
      frame.querySelector('.tag-right').hidden = slider.valueAsNumber > 72;
      slider.setAttribute('aria-valuetext', slider.value + '% aerial photograph');
    };
    slider.addEventListener('input', reveal);
    reveal();
  }

  for (const group of document.querySelectorAll('[data-switcher]')) {
    const options = Array.from(group.querySelectorAll('[data-choice]'));
    for (const option of options) {
      option.addEventListener('click', () => {
        for (const item of options) {
          const active = item === option;
          item.setAttribute('aria-pressed', String(active));
          document.getElementById(item.dataset.choice).hidden = !active;
        }
      });
    }
  }
})();
