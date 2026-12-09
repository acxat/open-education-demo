// Плеер YouTube по нажатию: до клика на странице только картинка.
document.addEventListener('click', (event) => {
  const button = event.target.closest('.oe-player__button');
  if (!button) return;

  const player = button.closest('.oe-player');
  const id = player.dataset.youtubeId;
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;

  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
  iframe.title = player.dataset.title || 'YouTube';
  iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = 'strict-origin-when-cross-origin';

  player.replaceChildren(iframe);
  player.classList.add('is-playing');
  iframe.focus();
});
