document.getElementById('academic-mode').addEventListener('click', () => modeToggle.flipMode());

const viewer = document.getElementById('figure-viewer');
if (viewer.showModal) {
  const image = new Image();
  document.querySelectorAll('.paper-figure').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = link.href;
      if (!image.isConnected) viewer.append(image);
      image.alt = link.querySelector('img').alt;
      viewer.querySelector('#figure-caption').textContent = image.alt;
      viewer.querySelector('a').href = link.href;
      viewer.showModal();
    });
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}
