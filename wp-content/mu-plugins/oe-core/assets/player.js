// Плеер по нажатию: до клика на странице только картинка.
// YouTube — iframe youtube-nocookie; файл с хостинга — <video> с выбором качества.

(() => {
  const httpUrl = (value) => {
    try {
      const url = new URL(value, location.href);
      return /^https?:$/.test(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  };

  const qualityButtons = (player) =>
    player.closest('.oe-video')?.querySelectorAll('.oe-player__quality button') ?? [];

  const currentQuality = (player) =>
    [...qualityButtons(player)].find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.quality || 'hd';

  const sourceFor = (player, quality) =>
    httpUrl((quality === 'sd' && player.dataset.videoSd) || player.dataset.videoHd || '');

  const setQuality = (player, quality) => {
    for (const b of qualityButtons(player)) {
      b.setAttribute('aria-pressed', String(b.dataset.quality === quality));
    }
  };

  // Лёгкая версия по умолчанию на узком экране и при экономии трафика.
  const preferLight =
    matchMedia('(max-width: 899px)').matches || Boolean(navigator.connection?.saveData);
  if (preferLight) {
    for (const player of document.querySelectorAll('.oe-player[data-video-sd]')) {
      if (player.dataset.videoSd) setQuality(player, 'sd');
    }
  }

  function playYouTube(player) {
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
  }

  function playFile(player) {
    const src = sourceFor(player, currentQuality(player));
    if (!src) return;

    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'auto';
    const poster = player.querySelector('.oe-player__poster');
    if (poster) video.poster = poster.currentSrc || poster.src;
    if (player.dataset.title) video.setAttribute('aria-label', player.dataset.title);
    video.src = src;

    player.replaceChildren(video);
    player.classList.add('is-playing');
    video.focus();
    video.play().catch(() => {}); // браузер мог запретить автозапуск — остаются кнопки плеера
  }

  // Смена качества во время просмотра: та же секунда, то же состояние паузы.
  function switchQuality(player, quality) {
    if (quality === currentQuality(player)) return;
    setQuality(player, quality);

    const video = player.querySelector('video');
    const src = sourceFor(player, quality);
    if (!video || !src) return;

    const time = video.currentTime;
    const paused = video.paused;
    video.addEventListener(
      'loadedmetadata',
      () => {
        video.currentTime = time;
        if (!paused) video.play().catch(() => {});
      },
      { once: true }
    );
    video.src = src;
  }

  document.addEventListener('click', (event) => {
    const quality = event.target.closest('.oe-player__quality button');
    if (quality) {
      const player = quality.closest('.oe-video')?.querySelector('.oe-player');
      if (player) switchQuality(player, quality.dataset.quality);
      return;
    }

    const button = event.target.closest('.oe-player__button');
    if (!button) return;
    const player = button.closest('.oe-player');
    if (player.dataset.videoHd) playFile(player);
    else playYouTube(player);
  });
})();
