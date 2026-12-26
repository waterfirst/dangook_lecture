(() => {
  const lab = document.getElementById('field-lab')
  const find = selector => lab.querySelector(selector)

  // Each group has one active choice. The result is also readable without colour.
  function choices(target, labels, update, selected = 0) {
    const group = find(target)
    const buttons = labels.map((label, i) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = label
      button.onclick = () => choose(i)
      group.append(button)
      return button
    })
    function choose(i) {
      buttons.forEach((b,j) => b.setAttribute('aria-pressed', String(i === j)))
      update(i)
    }
    if (selected >= 0) choose(selected)
  }

  function exhibition() {
    lab.innerHTML = `<div class="fl-tag">전시 문구 검증 · 2분 · 가상 시료</div>
      <h3>“최대 3,000 니트”라면 A가 항상 더 밝을까?</h3>
      <p>같은 흰색 패턴으로 A와 B를 측정했다. 면적을 고정하고 시간만 바꾼 뒤, 시점을 고정하고 면적만 바꿔 보자.</p>
      <div class="fl-controls" id="area-choice" role="group" aria-label="흰 창 면적"></div>
      <div class="fl-controls" id="time-choice" role="group" aria-label="표시 후 측정 시점"></div>
      <div class="fl-grid"><div class="fl-card">시료 A<strong class="fl-stat"></strong></div><div class="fl-card">시료 B<strong class="fl-stat"></strong></div></div>
      <div class="fl-note" role="status"></div>
      <p><b>짝 토론</b>　상대가 “A가 더 밝다”고 말하면 그 결론이 뒤집히는 조건을 한 가지 제시하자. 두 시점 사이의 휘도도 알 수 있을까?</p>`
    const measurements = [[[3000,2300],[1600,1900]],[[850,1050],[650,900]]]
    let area = 0, time = 0
    function show() {
      const values = measurements[area][time]
      lab.querySelectorAll('.fl-stat').forEach((node,i) => node.textContent = values[i].toLocaleString('ko-KR') + ' cd/m²')
      find('[role=status]').textContent = `흰 창 ${area ? 100 : 10}%, ${time ? 30 : 1}초 후에는 ${values[0] > values[1] ? 'A' : 'B'}가 ${Math.abs(values[0]-values[1])} cd/m² 더 밝다. 이 결론은 선택한 조건에서만 확인했다.`
    }
    choices('#area-choice',['흰 창 10%','전체 화면 100%'], i => { area = i; show() })
    choices('#time-choice',['1초 후','30초 후'], i => { time = i; show() })
  }

  function process() {
    lab.innerHTML = `<div class="fl-tag">양산 수율 판단 · 3분 · 가상 파일럿 라인</div>
      <h3>마스크를 없애면 불량도 사라질까?</h3>
      <p>두 방식 모두 가상 패널을 200장씩 검사했다. 한 장에 대표 불량 한 개만 기록했다. 각 공정에서 먼저 확인할 항목을 고르자.</p>
      <div class="fl-controls" role="group" aria-label="화소 형성 방식"></div>
      <div id="process-data"></div>
      <h4>가장 많은 불량을 줄이려면 어떤 기록부터 볼까?</h4>
      <div class="fl-answers"></div><div class="fl-note" role="status" hidden></div>
      <p><small>Visionox와 TCL CSOT의 기술 개념을 빌린 연습이다. 실제 기업의 수율이나 불량 내역, 비용 순위를 나타내지 않는다.</small></p>`
    const cases = [
      { names:['패턴 어긋남','경계부 잔사','기타'], counts:[9,4,3],
        advice:'패턴이 어긋난 좌표와 노광 전후 정렬 마크를 겹쳐 본다. 위치 편차가 반복되는지 확인한 뒤 같은 기판 조건에서 정렬 보정 효과를 검증한다.' },
      { names:['미토출','건조 얼룩','기타'], counts:[3,10,3],
        advice:'정상 화소와 얼룩 화소의 토출 직후 부피를 비교한 뒤 건조 전후의 같은 좌표를 대조한다. 부피가 비슷하면 건조 조건을 하나씩 바꾸며 막 두께와 휘도 편차를 확인한다.' }
    ]
    choices('.fl-controls',['Visionox · FMM-less','TCL CSOT · 잉크젯'], i => {
      const {names,counts,advice} = cases[i]
      const total = counts.reduce((a,b)=>a+b,0)
      const main = counts.indexOf(Math.max(...counts))
      find('#process-data').innerHTML = `<table><thead><tr>${names.map(n=>'<th>'+n+'</th>').join('')}<th>수율</th></tr></thead>
        <tbody><tr>${counts.map(n=>'<td>'+n+'장</td>').join('')}<td>${(200-total)/2}%</td></tr></tbody></table>`
      const note = find('.fl-note')
      note.hidden = true
      find('.fl-answers').replaceChildren()
      choices('.fl-answers',['기판 위치별 패턴 정렬 오차','액적 부피와 건조 후 막 두께','두 방식의 총수율만 비교'], j => {
        note.hidden = false
        note.textContent = j === i ? `${names[main]}이 불합격 ${total}장 중 ${counts[main]}장이다. ${advice}` :
          j === 2 ? '두 방식은 모두 184장 합격이다. 같은 수율에서도 가장 많이 발생한 불량은 다르다.' :
          '이 기록은 다른 공정의 원인 분석에 더 적합하다. 가장 많이 발생한 불량이 어느 단계에서 생겼을지 떠올려 보자.'
      }, -1)
    })
  }

  function applications() {
    lab.innerHTML = `<div class="fl-tag">설계 조건 비교 · 2분 · 수업용 가정</div>
      <h3>한 가지 조건을 바꿨을 때 무엇을 얻고 잃을까?</h3>
      <div class="fl-controls" role="group" aria-label="응용처 선택"></div>
      <div id="tradeoff"></div><div class="fl-note" role="status"></div>`
    const cases = [
      ['스마트폰','휘도를 맞춘 비교와 같은 설정값 비교 중 어느 쪽이 전력 절감의 근거일까?', ['같은 휘도','같은 밝기 설정'],
        [['A　300 cd/m²','1.20 W','B　300 cd/m²','1.02 W','B의 전력이 15% 낮다. 같은 화면 패턴과 온도에서 밝기를 맞췄으므로 이 조건의 모듈 전력을 비교할 수 있다.'],
         ['A　320 cd/m²','1.26 W','B　365 cd/m²','1.29 W','B가 더 밝고 전력도 더 쓴다. 출력 휘도가 달라 같은 밝기에서의 절감률은 구할 수 없다.']]],
      ['XR','한쪽 눈에 수평 2,400화소가 보인다. 시야를 넓히면 글자 윤곽은 어떻게 달라질까?', ['수평 80°','수평 100°'],
        [80,100].map(deg=>['수평 시야각',deg+'°','평균 각해상도',(2400/deg)+' PPD','2,400화소 ÷ '+deg+'° = '+2400/deg+' PPD. 같은 화소를 더 넓게 펼칠수록 1도당 화소 수는 줄어든다. 실제 선명도는 렌즈와 위치별 해상도도 확인한다.'])],
      ['자동차','같은 조명과 영상에서 조수석 화면을 두 좌석에서 관찰한다. 어떤 좌석의 요구가 바뀔까?', ['주행 · 협시야각','정차 · 광시야각'],
        [['조수석 목표','영상 가독성 유지','운전석 목표','영상 노출 억제','운전석 쪽 누설 휘도와 조수석 정면 휘도를 함께 기록한다. 화면 전체를 어둡게 만들면 조수석까지 읽기 어려워진다.'],
         ['조수석 목표','영상 가독성 유지','운전석 목표','영상 가독성 확보','정차 모드로 전환한 뒤 같은 두 위치에서 자막과 휘도를 다시 확인한다. 주행 중의 누설 상한을 그대로 적용하면 안 된다.']]]
    ]
    choices('.fl-controls',cases.map(c=>c[0]),i=>{
      const [name,question,labels,results] = cases[i]
      find('#tradeoff').innerHTML = `<p>${question}</p><div id="settings" class="fl-controls" role="group" aria-label="${name} 조건"></div><div class="fl-grid"></div>`
      choices('#settings',labels,j=>{
        const [a,b,c,d,note] = results[j]
        find('.fl-grid').innerHTML = `<div class="fl-card">${a}<strong class="fl-stat">${b}</strong></div><div class="fl-card">${c}<strong class="fl-stat">${d}</strong></div>`
        find('.fl-note').textContent = note
      })
    })
  }

  function repeatability() {
    lab.innerHTML = `<div class="fl-tag">측정 기록 검토 · 2분 · 가상 데이터</div>
      <h3>5.6%가 가장 높다. 이 값을 빼도 될까?</h3>
      <p>후보 한 장을 −15°, 1,000 lx에서 세 번 측정했다. 의도 영상 휘도는 250 cd/m²로 고정했다. 모든 반복에서 누설률이 5.0% 이하여야 한다.</p>
      <div class="fl-controls" role="group" aria-label="측정 기록 처리"></div>
      <div class="fl-record"></div><div class="fl-note" role="status"></div>
      <p><small>재측정은 별도 가상 상황이다. 원기록과 제외 사유를 남기고, 다른 작업자와 장비에서도 같은 결과가 나오는지 확인하자.</small></p>
      <a href="letuin-13-3.html#field-lab">13-3에서 여러 패널의 수율 비교하기 →</a>`
    choices('.fl-controls',['원기록 유지','최고값 임의 제외','영점 오류 확인 후 재시험'],i=>{
      const data = [[10,14,13],[10,13],[11,12,11.5]][i].map(x=>100*x/250)
      const avg = data.reduce((a,b)=>a+b,0)/data.length
      const max = Math.max(...data)
      find('.fl-record').innerHTML = `${data.map(n=>n.toFixed(1)+'%').join(' · ')}<br><b>평균 ${avg.toFixed(2)}%　최대 ${max.toFixed(1)}%</b>`
      find('.fl-note').textContent = [
        '보류. 평균은 상한 이하지만 두 값이 기준을 넘었다. 세 번 중 가장 높다는 이유로 이상치라고 할 수 없다.',
        '제외 근거가 없어 무효다. 5.6%를 빼도 5.2%가 남는다. 고정구, 측정 순서와 각도 영점 기록을 먼저 확인하자.',
        '가정상 세 번 모두 영점 오류의 영향을 받았다. 원기록을 보존하고 교정 후 세 번을 새로 측정했다. 새 시험은 이 조건에서 통과했다. 다른 패널의 수율은 알 수 없다.'
      ][i]
    })
  }
  const cases = {'12-1':exhibition,'12-3':process,'13-1':applications,'13-2':repeatability}
  cases[lab.dataset.lesson]()
})()
