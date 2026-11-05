const search = document.querySelector('#post-search');
if (search) {
  const rows = [...document.querySelectorAll('#post-list .post-row')];
  search.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase();
    rows.forEach((row) => {
      row.hidden = !row.dataset.search.toLocaleLowerCase().includes(query);
    });
    document.querySelector('#search-empty').hidden = rows.some(
      (row) => !row.hidden,
    );
  });
}
const toc = document.querySelector('#toc-links');
if (toc) {
  document.querySelectorAll('.prose h2, .prose h3').forEach((heading, i) => {
    heading.id ||= `section-${i}`;
    const link = document.createElement('a');
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent;
    link.className = heading.tagName === 'H3' ? 'toc-subsection' : '';
    toc.append(link);
  });
  if (!toc.childElementCount) document.querySelector('.toc').hidden = true;
}
// Remove the old Chirpy worker on this origin so it cannot serve stale pages.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      registrations.forEach((registration) => {
        const worker =
          registration.active ||
          registration.waiting ||
          registration.installing;
        if (worker && new URL(worker.scriptURL).pathname.endsWith('/sw.js'))
          registration.unregister();
      });
    })
    .catch(() => {});
}
