(() => {
  const panel = document.getElementById('chain-directory')
  const rows = [...panel.querySelectorAll('tbody tr')]
  const buttons = [...panel.querySelectorAll('button[data-group]')]
  const search = panel.querySelector('input')
  const result = panel.querySelector('[role=status]')
  const clean = s => s.replace(/\s+/g,'').toLowerCase()
  let active = buttons[0]
  function render() {
    const term = clean(search.value)
    let count = 0
    for (const row of rows) {
      const inGroup = !active.value || (active.dataset.group === 'role'
        ? row.dataset.role === active.value
        : row.dataset.stage.split(' · ').includes(active.value))
      row.hidden = !inGroup || !clean(row.textContent).includes(term)
      if (!row.hidden) count++
    }
    buttons.forEach(b => b.setAttribute('aria-pressed',String(b===active)))
    panel.querySelector('#chain-question').textContent = active.dataset.question
    result.textContent = count ? (active.value || '전체')+' · '+count+'개 기업' : '일치하는 기업이 없습니다. 전체를 선택하거나 검색어를 바꿔 보세요.'
  }
  for (const button of buttons) button.onclick = () => {
    active = button
    search.value = ''
    render()
  }
  search.addEventListener('input',render)
  panel.querySelector('.chain-filters').hidden = false
  render()
})()
