(() => {
  function stop(figure) {
    const image = figure.querySelector('img')
    const button = figure.querySelector('button')
    if (button.getAttribute('aria-pressed') !== 'true') return
    image.src = image.dataset.poster
    button.setAttribute('aria-pressed', 'false')
    button.textContent = 'GIF 재생'
  }
  for (const figure of document.querySelectorAll('.movie12')) {
    const image = figure.querySelector('img')
    const button = figure.querySelector('button')
    image.dataset.poster = image.getAttribute('src')
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return stop(figure)
      image.src = image.dataset.gif
      button.setAttribute('aria-pressed','true')
      button.textContent = '정지 · 대표 화면'
    })
    const slide = figure.closest('.slide')
    if (slide) new MutationObserver(() => {
      if (!slide.classList.contains('active')) stop(figure)
    }).observe(slide, { attributes: true, attributeFilter: ['class'] })
  }
  if (typeof fitPresentation === 'function') {
    document.querySelectorAll('.w12 img').forEach(i => i.addEventListener('load', fitPresentation))
    document.querySelectorAll('.w12 details,.extras12').forEach(d => d.addEventListener('toggle', fitPresentation))
    if (/^#1[234]-[123]$/.test(location.hash)) {
      const filter = document.getElementById('filter')
      filter.value = location.hash.slice(1)
      filter.dispatchEvent(new Event('change'))
    }
  }
})()
