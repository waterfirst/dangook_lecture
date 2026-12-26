(() => {
  // Keep this exercise usable offline. Source: docs/week03/lesson08-synthetic-dualview.csv
  // sample, angle, repeat number, illuminance, white luminance, leakage luminance
  const measures = [
    ["reference",-25,1,1000,250,4],
    ["reference",-25,2,1000,251,5],
    ["reference",-25,3,1000,249,4],
    ["candidate",-25,1,1000,250,6],
    ["candidate",-25,2,1000,250,8],
    ["candidate",-25,3,1000,250,7],
    ["reference",-15,1,1000,250,6],
    ["reference",-15,2,1000,250,7],
    ["reference",-15,3,1000,250,6],
    ["candidate",-15,1,1000,250,10],
    ["candidate",-15,2,1000,250,14],
    ["candidate",-15,3,1000,250,13]
  ]
  const byId = id => document.getElementById(id)
  const panel = byId('pa-panel')
  const angle = byId('pa-angle')
  const limit = byId('pa-limit')

  function report() {
    const selected = measures.filter(row => row[0] === panel.value && row[1] === Number(angle.value))
    const cap = Number(limit.value)
    byId('pa-limit-value').textContent = cap.toFixed(1) + '%'
    const table = byId('pa-readings')
    table.replaceChildren()
    const percentages = []
    for (const [, , index, , white, leak] of selected) {
      const ratio = leak * 100 / white
      percentages.push(ratio)
      const row = table.insertRow()
      const th = document.createElement('th')
      th.scope = 'row'
      th.textContent = index
      row.append(th)
      for (const item of [white, leak, ratio.toFixed(2) + '%', ratio > cap ? '초과' : '통과']) {
        row.insertCell().textContent = item
      }
      row.classList.toggle('over', ratio > cap)
    }
    const average = percentages.reduce((sum, v) => sum + v, 0) / percentages.length
    const worst = Math.max(...percentages)
    const count = percentages.filter(v => v > cap).length
    const avg = byId('pa-avg')
    const all = byId('pa-all')
    avg.textContent = average.toFixed(2) + '% · ' + (average > cap ? '보류' : '통과')
    all.textContent = '최대 ' + worst.toFixed(2) + '% · ' + (count ? '보류' : '통과')
    avg.classList.toggle('over', average > cap)
    all.classList.toggle('over', count > 0)
    const finding = !count ? '두 기준을 모두 통과했다. 다른 관측각에서도 같은 결론인지 확인하자.'
      : average <= cap ? '평균은 통과하지만 매회 기준으로는 보류한다. 초과한 행을 따로 표시해 동료에게 설명하자.'
      : '두 기준 모두 보류한다. 같은 관측각에서 기준 시료와 후보 시료를 비교해 보자.'
    byId('pa-finding').textContent = '한 시료에서 ' + percentages.length + '회 중 ' + count + '회 초과. ' + finding
  }
  for (const input of [panel, angle, limit]) input.addEventListener('input', report)
  byId('pa-reset').addEventListener('click', () => {
    panel.value = 'candidate'
    angle.value = '-15'
    limit.value = '5'
    report()
  })
  report()

  const parts = [...document.querySelectorAll('.mi-segment')]
  const start = byId('mi-start')
  const status = byId('mi-current')
  const duration = 90000
  let remaining = duration
  let end = 0
  let interval = null
  let last = -1

  function pause() {
    clearInterval(interval)
    interval = null
  }
  function paint() {
    if (interval !== null) remaining = Math.max(0, end - performance.now())
    const seconds = Math.ceil(remaining / 1000)
    const str = n => String(n).padStart(2, '0')
    byId('mi-time').textContent = str(Math.floor(seconds / 60)) + ':' + str(seconds % 60)
    const index = [20,40,75,90].findIndex(stop => duration - remaining < stop * 1000)
    if (last !== index) {
      parts.forEach((part, i) => part.classList.toggle('active', i === index))
      status.textContent = index < 0 ? '90초 종료 · 짝에게 피드백을 받아 보자.' : parts[index].querySelector('span').textContent
      last = index
    }
    if (!remaining) {
      pause()
      start.textContent = '다시 연습'
    }
  }
  start.addEventListener('click', () => {
    if (interval !== null) {
      paint()
      pause()
      if (remaining) start.textContent = '이어 하기'
    } else {
      if (!remaining) remaining = duration
      end = performance.now() + remaining
      start.textContent = '일시 정지'
      interval = setInterval(paint, 100)
      paint()
    }
  })
  const ready = status.textContent
  byId('mi-reset').addEventListener('click', () => {
    pause()
    remaining = duration
    byId('mi-time').textContent = '01:30'
    start.textContent = '연습 시작'
    status.textContent = ready
    last = -1
    parts.forEach(part => part.classList.remove('active'))
  })
  byId('mi-save').addEventListener('click', () => {
    const values = parts.map(part => part.querySelector('textarea').value.trim())
    if (!values.some(Boolean)) {
      byId('mi-saved').textContent = '저장할 문장을 먼저 적어 주세요.'
      parts[0].querySelector('textarea').focus()
      return
    }
    const text = parts.map((part, i) => part.querySelector('span').textContent + '\r\n' + values[i]).join('\r\n\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\uFEFF', text], {type:'text/plain;charset=utf-8'}))
    a.download = '14-3_90초_직무답변.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10000)
    byId('mi-saved').textContent = '초안 파일 다운로드를 시작했습니다.'
  })
})()
