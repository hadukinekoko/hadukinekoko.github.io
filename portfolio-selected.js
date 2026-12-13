document.querySelectorAll('.pf-detail').forEach(detail => {
  const options = [...detail.querySelectorAll('[data-outfit]')];
  const images = [...detail.querySelectorAll('[data-face]')];
  options.forEach(button => button.addEventListener('click', () => {
    options.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    images.forEach(image => { image.src = 'images/portfolio-selected/' + button.dataset.outfit + '-' + image.dataset.face + '.jpg'; });
  }));
});
