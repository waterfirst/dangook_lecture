(() => {
  const lab = document.getElementById('field-lab')
  const find = selector => lab.querySelector(selector)

  if (lab.dataset.lesson === '14-3') {
    lab.innerHTML = `<div class="fl-tag">13-3 연계 · 초안 작성 3분</div>
      <h3>“지그 고장이라고 단정할 수 있나요?”</h3>
      <p><a href="letuin-13-3.html#field-lab" target="_blank" rel="noopener">13-3 수율 실습 ↗</a>에서 다룬 가상 기록을 활용하자. 검사·품질 직무에서 직접 확인한 사실과 앞으로 할 시험을 나누어 말한다.</p>
      <div class="fl-grid">
        <div class="fl-card"><b>직접 비교할 수 있는 기록</b><p>두 로트의 수율은 92%였다. 지그별 불합격 수는 A가 4장씩, B가 각각 8장과 0장이었다. B 검사 전후 지그 1의 영점 편차는 +0.1°에서 +0.6°로 변했다.</p></div>
        <div class="fl-card"><b>아직 확인하지 못한 것</b><p>지그마다 검사한 패널이 다르다. 지그를 바꿨을 때 같은 패널의 판정도 바뀌는지 확인해야 한다.</p></div>
      </div>
      <p>본인이 실습한 범위만 남기고 첫 칸에는 직접 읽은 직무 자료와 업무를 채우자. 짝은 마지막 15초에 제안한 검사가 어떤 가설을 구분하는지 물어본다.</p>
      <div class="fl-controls"><button type="button">수율 사례로 빈칸 채우기</button><a class="fl-action" href="#rehearsal">90초 연습으로 이동 ↓</a></div>
      <small role="status">이미 작성한 칸은 그대로 둔다. 아래에서 수정하고 텍스트 파일로 저장할 수 있다.</small>`
    find('button').onclick = () => {
      const prompts = [
        '[직접 읽은 공개 직무 자료]에서 [검사·품질 담당자의 업무]를 확인했습니다. 검사 결과를 믿을 수 있는지 판단하는 과정에 관심을 가졌습니다.',
        '수업에서 두 로트의 가상 검사 기록을 비교했습니다. 각각 100장 중 92장이 합격했는데 같은 조치를 취해도 될지 궁금했습니다.',
        '저는 로트별 결과를 검사 지그별로 나누어 봤습니다. 각 지그가 50장씩 검사했는데 A에서는 각각 4장이 불합격했고, B에서는 8장 모두 지그 1에서 나왔습니다. 지그 1의 기준판 각도 기록도 달라져 측정 조건을 먼저 확인하자고 판단했습니다.',
        '지그마다 시료가 달라 고장으로 단정할 수 없습니다. 같은 패널을 두 지그에서 번갈아 측정해 판정이 무엇을 따라가는지 확인하겠습니다.'
      ]
      let filled = 0
      document.querySelectorAll('#rehearsal textarea').forEach((area,i) => {
        if (area.value.trim()) return
        area.value = prompts[i]
        area.dispatchEvent(new Event('input',{bubbles:true}))
        filled++
      })
      find('[role=status]').textContent = filled ? `빈칸 ${filled}개를 채웠다. 대괄호와 예시 문장을 본인이 확인한 사실과 경험으로 바꾸자.` : '네 칸에 작성한 내용을 유지했다.'
    }
    return
  }

  // One coordinate per rejected panel. Index runs from top left to bottom right.
  const batches = [
    {id:'A', rejects:[[0,2,6,8],[1,3,5,7]]},
    {id:'B', rejects:[[0,0,1,0,1,2,3,4],[]]}
  ]
  const rejected = batch => batch.rejects.flat()
  const cards = batches.map(b => {
    const pass = 100 - rejected(b).length
    return `<div class="fl-card"><b>${b.id} 로트</b><strong class="fl-stat">수율 ${pass}%</strong>100장 검사 · ${pass}장 합격</div>`
  }).join('')

  function panelMap(batch) {
    const points = rejected(batch)
    const rows = ['상단','중단','하단'].map((name,r) => {
      const cells = [0,1,2].map(c => {
        const count = points.filter(n => n === r * 3 + c).length
        return `<td class="${count > 1 ? 'fl-alert' : ''}">${count}</td>`
      })
      return `<tr><th scope="row">${name}</th>${cells.join('')}</tr>`
    })
    return `<table><caption>${batch.id} 로트 · 최대 누설 위치 (장)</caption><thead><tr><th>구역</th><th>왼쪽</th><th>중앙</th><th>오른쪽</th></tr></thead><tbody>${rows.join('')}</tbody></table>`
  }

  lab.innerHTML = `<div class="fl-tag">파일럿 검사 · 4분 · 가상 생산 기록</div>
    <h3>수율이 같으면 다음 검사도 같을까?</h3>
    <p>이번에는 서로 다른 패널을 100장씩 검사했다. 주행 모드에서 운전석 쪽 누설률이 한 번이라도 5.0%를 넘으면 불합격이다. 관측각은 −15°, 주변광은 1,000 lx로 설정했다.</p>
    <div class="fl-grid">${cards}</div>
    <button type="button" id="reveal-jigs" aria-expanded="false" aria-controls="jig-records">검사 지그별 기록 열기</button>
    <div id="jig-records" hidden>
      <h4>1. 어떤 검사에서 불합격이 몰렸나?</h4>
      <p>패널을 고정하는 검사 지그 두 대에 로트별로 50장씩 배정했다. 지그마다 서로 다른 패널을 검사했다.</p>
      <table><caption>지그별 불합격 수</caption><thead><tr><th>로트</th><th>지그 1</th><th>지그 2</th><th>합계</th></tr></thead>
      <tbody>${batches.map(b=>`<tr><th scope="row">${b.id}</th>${b.rejects.map(g=>'<td>'+g.length+'장</td>').join('')}<td>${rejected(b).length}장</td></tr>`).join('')}</tbody></table>
      <h4>2. 불합격 패널에서 빛이 가장 많이 샌 위치는?</h4>
      <p>패널을 아홉 구역으로 나눴다. 불합격 패널 한 장당 누설률이 가장 높은 구역에 한 번만 표시했다.</p>
      <div class="fl-grid">${batches.map(panelMap).join('')}</div>
      <h4>3. 검사 장비 기록에서 무엇이 바뀌었나?</h4>
      <table><caption>기준판으로 확인한 각도 영점 편차</caption>
      <thead><tr><th>시점</th><th>지그 1</th><th>지그 2</th></tr></thead>
      <tbody><tr><th>A 검사 전</th><td>0.0°</td><td>0.0°</td></tr>
      <tr><th>B 검사 전</th><td>+0.1°</td><td>0.0°</td></tr>
      <tr><th>B 검사 후</th><td class="fl-alert">+0.6°</td><td>+0.1°</td></tr></tbody></table>
      <p>실습에서는 영점 편차의 절댓값이 0.3°를 넘으면 점검한다. B의 불합격이 지그 1에 몰린 이유를 어떻게 확인할까?</p>
      <div class="fl-answers">
        <button type="button">지그 1을 원인으로 확정하고 8장을 합격 처리한다.</button>
        <button type="button">판정을 보류하고 영점 점검 후 같은 패널을 두 지그에서 교차 측정한다.</button>
        <button type="button">패널 상단의 필름 접착 불량으로 보고 합착 압력을 올린다.</button>
      </div>
      <div class="fl-note" role="status" hidden></div>
      <div id="followup" hidden>
        <div class="fl-grid">
          <div class="fl-card"><b>판정이 지그에 따라 바뀐다면</b><p>품질팀과 계측기 업체가 기준판을 이용해 정렬, 영점과 반복 오차를 다시 확인한다.</p></div>
          <div class="fl-card"><b>같은 패널에서 계속 실패한다면</b><p>분석팀과 재료·설비 업체가 상단의 필름 두께와 합착 위치를 정상 패널과 비교한다.</p></div>
        </div>
        <a class="fl-action" href="letuin-14-3.html#field-lab">이 판단을 90초 직무 답변으로 연결하기 →</a>
      </div>
    </div>`
  const reveal = find('#reveal-jigs')
  const answers = lab.querySelectorAll('.fl-answers button')
  const note = find('.fl-note')
  function clear() {
    answers.forEach(button => button.setAttribute('aria-pressed','false'))
    note.hidden = find('#followup').hidden = true
  }
  reveal.onclick = () => {
    const opening = find('#jig-records').hidden
    find('#jig-records').hidden = !opening
    reveal.setAttribute('aria-expanded',String(opening))
    reveal.textContent = opening ? '기록 닫고 처음부터' : '검사 지그별 기록 열기'
    clear()
  }
  answers.forEach((button,i) => button.onclick = () => {
    clear()
    button.setAttribute('aria-pressed','true')
    note.hidden = false
    note.textContent = [
      '검사 후 영점 편차가 점검선을 넘었다. 언제부터 얼마나 영향을 줬는지는 확인되지 않았다. 재검사 없이 합격 처리할 근거가 없다.',
      '원기록을 보존하고 마지막 정상 확인 이후의 영향 범위를 추적한다. 불합격 8장과 합격 대조군을 포함해 같은 패널을 두 지그에서 재검사한다. 순서는 번갈아 바꾸고 관측각과 조명은 고정한다.',
      '상단 집중은 원인 후보를 좁히는 단서다. 측정 조건이 달라졌을 가능성이 있어 공정 조건을 바꾸기 전에 검사부터 검증한다.'
    ][i]
    find('#followup').hidden = i !== 1
  })
})()
