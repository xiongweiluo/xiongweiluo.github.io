(() => {
  const film = document.querySelector('#model-film');
  const choice = document.querySelector('#model-choice');
  const caption = document.querySelector('#model-caption');
  const play = document.querySelector('#model-play');
  const original = document.querySelector('#model-original');
  film.controls = false;
  play.hidden = false;
  const updatePlayLabel = () => { play.textContent = film.paused ? 'Play motion' : 'Pause motion'; };
  film.addEventListener('pause', updatePlayLabel);
  film.addEventListener('play', updatePlayLabel);
  film.addEventListener('loadedmetadata', updatePlayLabel);
  play.addEventListener('click', () => {
    autoStart = false;
    if (film.paused) film.play().catch(updatePlayLabel);
    else film.pause();
  });
  const variants = {
    'full-unet': {
      original: original.href,
      poster: 'assets/pet/997e8f8ce9b680fc9a7e.png',
      caption: caption.textContent
    },
    'rgb-unet': {
      original: 'assets/pet/09506bddeef647b1a5f2.gif',
      poster: 'assets/pet/72b137b6a6638e36b8bc.png',
      caption: 'This baseline feeds the aerial photograph alone through the U-Net encoder and decoder to estimate PET.'
    },
    'full-lora': {
      original: 'assets/pet/49ed496fb3805dd707bf.gif',
      poster: 'assets/pet/9f68a64c1edfd169f694.png',
      caption: 'Rank-8 LoRA adapters tune the image features of the frozen DINOv3 encoder. The readout combines these features with the geographic inputs to estimate PET.'
    }
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let autoStart = !reduced.matches;
  function startWhenVisible() {
    if (visible && autoStart && !document.hidden) {
      autoStart = false;
      film.play().catch(() => {});
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) startWhenVisible();
    else if (!film.paused) {
      autoStart = !reduced.matches;
      film.pause();
    }
  }, {threshold: 0.25}).observe(film);
  reduced.addEventListener('change', () => {
    autoStart = !reduced.matches;
    if (reduced.matches) film.pause();
    else startWhenVisible();
  });
  document.addEventListener('visibilitychange', startWhenVisible);
  choice.addEventListener('change', () => {
    const model = variants[choice.value];
    autoStart = !film.paused && !reduced.matches;
    original.href = model.original;
    film.poster = model.poster;
    film.src = 'assets/pet/' + choice.value + '.webm';
    updatePlayLabel();
    caption.textContent = model.caption;
    startWhenVisible();
  });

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
