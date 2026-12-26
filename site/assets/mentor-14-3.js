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

  // The role exercise uses the same measurements and live settings as the single-panel view.
  const role = byId('aj-role'), unit = byId('aj-unit'), rule = byId('aj-rule')
  function jobReport() {
    const cap = Number(limit.value), deg = Number(angle.value), key = panel.value
    const label = key === 'candidate' ? '후보' : '기준'
    const each = rule.value === 'each', known = unit.value === 'repeat'
    const task = [
      ['합격 기준은 평균인가요, 매회인가요? 경계값과 같은 측정은 어떻게 처리하나요?',
       '검사 사양에서 상한 적용 단위와 등호를 먼저 확인한다. 전체 평균을 내면 특정 각도의 초과를 놓칠 수 있다.',
       '초과한 반복 번호를 표시하고 평균과 매회 판정을 비교해 줘.'],
      ['각도의 부호는 어느 좌석 기준인가요? 두 각도에서 조도와 기준 백색은 같나요?',
       '운전석 관측각과 1,000 lx 조건을 고정해 시료끼리 비교한다. 백색 휘도는 각 행의 값을 쓴다.',
       '같은 각도의 후보와 기준 차이, 후보의 각도별 평균 변화를 %p로 계산해 줘.'],
      ['같은 패널을 다시 장착했나요? 지그 번호와 영점 기록이 있나요?',
       '이 표에는 지그 ID와 재장착 이력이 없다. 반복 산포와 설비 간 차이를 구분하려면 같은 패널을 양쪽 지그에 교차 장착해야 한다.',
       '조건별 표본 표준편차를 비교하고, 설비 원인을 검증하기 위해 추가할 열과 교차 측정 계획을 제시해 줘.']
    ][role.selectedIndex]
    byId('aj-question').textContent = task[0]
    byId('aj-domain').textContent = task[1]
    byId('aj-status').textContent = ''
    byId('aj-prompt').textContent = '첨부한 수업용 듀얼뷰 CSV를 읽고 열 이름·단위·결측·반복 번호 중복부터 점검해 줘. 분석 전에 내게 반복 측정 단위와 분모, 각도 기준, 판정 규칙을 묻고 답을 기다려. ' +
      (known ? '확인한 조건은 같은 시료 3회 반복, 행별 누설 ÷ 백색 × 100, '+(each?'매회':'평균')+' '+cap.toFixed(1)+'% 이하야. 백색이 0 이하면 중단해. Python으로 시료·각도·조도별로 묶고 반올림 전 값으로 판정해. '+task[2]+' '+label+' '+deg+'°의 한 행을 손계산과 대조할 수 있게 보여 줘. 재실행할 코드와 요약 CSV, 추가 확인할 조건을 남겨 줘. 양산 수율 추정은 제외해.' : '패널 ID가 없으니 집계와 판정을 보류하고 검사 담당자에게 요청할 열만 정리해 줘.')
    const out = byId('aj-report')
    if (!known) {
      out.innerHTML = '<p><b>분석 보류</b> · 시료명만으로는 같은 패널인지 알 수 없다. 패널 ID와 반복 번호의 관계부터 확인한다. 패널 세 장과 한 장의 측정 세 번은 독립 시료 수가 다르다.</p>'
      return
    }
    function stats(k, a) {
      const data = measures.filter(r=>r[0]===k && r[1]===a && r[3]===1000)
      const v = data.map(r=>100*r[5]/r[4])
      const avg = v.reduce((s,n)=>s+n,0)/v.length, max = Math.max(...v)
      const sd = Math.sqrt(v.reduce((s,n)=>s+(n-avg)**2,0)/(v.length-1))
      return {k,a,avg,max,sd,over:data.filter((r,i)=>v[i]>cap).map(r=>r[2]),hold:(each?max:avg)>cap}
    }
    const list = [-25,-15].flatMap(a=>['reference','candidate'].map(k=>stats(k,a)))
    const cur = stats(key,deg), pct = n=>n.toFixed(2)+'%', diff = n=>(n>0?'+':'')+n.toFixed(2)+'%p'
    const detail = [
      '초과한 반복 번호는 '+(cur.over.join('·')||'없음')+'. 평균 기준은 '+(cur.avg>cap?'보류':'통과')+', 매회 기준은 '+(cur.max>cap?'보류':'통과')+'다. 초과 행과 기준서를 함께 제출한다.',
      '같은 각도에서 후보 − 기준은 '+diff(stats('candidate',deg).avg-stats('reference',deg).avg)+'. 후보의 −25° → −15° 변화는 '+diff(list[3].avg-list[1].avg)+'다. 중간 각도를 더 측정해 누설이 커지는 구간을 찾는다.',
      '후보의 반복 표준편차는 −25°에서 '+list[1].sd.toFixed(2)+'%p, −15°에서 '+list[3].sd.toFixed(2)+'%p다. 각 3회이므로 설비 불량 판정은 보류하고 지그·패널 ID와 영점 기록을 요청한다.'
    ][role.selectedIndex]
    out.innerHTML = '<p><b>'+label+' '+deg+'° · '+(each?'매회':'평균')+' '+cap.toFixed(1)+'% 이하 → '+(cur.hold?'보류':'통과')+'</b><br>'+detail+'</p><div class="aj-table"><table><thead><tr><th>시료·각도</th><th>평균</th><th>최대</th><th>표준편차</th><th>초과</th><th>판정</th></tr></thead><tbody>'+
      list.map(r=>'<tr class="'+(r.k===key&&r.a===deg?'aj-current':'')+'"><th>'+(r.k==='candidate'?'후보':'기준')+' '+r.a+'°</th><td>'+pct(r.avg)+'</td><td>'+pct(r.max)+'</td><td>'+r.sd.toFixed(2)+'%p</td><td>'+r.over.length+'/3</td><td>'+(r.hold?'보류':'통과')+'</td></tr>').join('')+'</tbody></table></div><small>표준편차는 반복 3회의 표본 표준편차다. %p는 두 백분율의 차이를 나타낸다.</small>'
  }
  for (const el of [role,unit,rule,panel,angle,limit]) el.addEventListener('input', jobReport)
  byId('pa-reset').addEventListener('click',()=>{role.selectedIndex=unit.selectedIndex=rule.selectedIndex=0;jobReport()})
  byId('aj-copy').addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(byId('aj-prompt').textContent)
      byId('aj-status').textContent=' 복사했어요.'
    } catch { byId('aj-status').textContent=' 위 문단을 선택해 복사하세요.' }
  })
  jobReport()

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
