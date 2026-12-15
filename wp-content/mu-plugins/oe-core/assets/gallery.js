// Просмотр фото галереи во весь экран: стрелки, Esc, клик по фону закрывает.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-oe-lightbox]');
  if (!link) return;
  event.preventDefault();

  const gallery = link.closest('.oe-gallery');
  const items = [...gallery.querySelectorAll('a[data-oe-lightbox]')];
  let index = items.indexOf(link);

  const dialog = document.createElement('dialog');
  dialog.className = 'oe-lightbox';
  const img = document.createElement('img');
  img.alt = '';
  const button = (cls, label, text) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-label', label);
    b.textContent = text;
    return b;
  };
  const close = button('oe-lightbox__close', gallery.dataset.close, '×');
  const prev = button('oe-lightbox__prev', gallery.dataset.prev, '‹');
  const next = button('oe-lightbox__next', gallery.dataset.next, '›');
  dialog.append(img, close, prev, next);

  const show = (i) => {
    index = (i + items.length) % items.length;
    img.src = items[index].href;
    img.alt = items[index].querySelector('img')?.alt || '';
  };
  const single = items.length < 2;
  prev.hidden = single;
  next.hidden = single;

  close.addEventListener('click', () => dialog.close());
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  dialog.addEventListener('close', () => { dialog.remove(); link.focus(); });

  document.body.append(dialog);
  show(index);
  dialog.showModal();
  close.focus();
});
