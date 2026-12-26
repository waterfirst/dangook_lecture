// Open the instructor view separately so it stays outside the captured lecture window.
(() => {
  const slideButton = document.getElementById('slide-script')
  function currentSlide() {
    if (!slideButton) return
    const slide = document.querySelector('.slide.active')
    if (!slide) return
    const lesson = slide.dataset.lesson
    slideButton.href = 'instructor.html?lesson=' + lesson + '&part=' + slide.id.split('-').pop()
    slideButton.setAttribute('aria-label',lesson + ' 스크립트 새 창')
  }
  if (slideButton) {
    currentSlide()
    new MutationObserver(currentSlide).observe(document.getElementById('progress'),{childList:true})
  }
  for (const link of document.querySelectorAll('a.script-launch')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
      currentSlide()
      const width = Math.min(580,screen.availWidth)
      const height = Math.min(940,screen.availHeight)
      const x = window.screenX + Math.max(0,window.outerWidth-width)
      const popup = window.open(link.href,'_blank',
        'popup,width='+width+',height='+height+',left='+x+',top='+window.screenY)
      if (!popup) return
      event.preventDefault()
      if (link.dataset.openLesson) location.assign(link.dataset.openLesson)
    })
  }
})()
