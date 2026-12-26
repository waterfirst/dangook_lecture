(() => {
  const lab = document.getElementById('field-lab')
  if (!lab) return

  if (lab.dataset.lesson === '14-1') {
    // site/oled-patents.csv, unique (company, publication), categories split on ' | '.
    // Keep the aggregate in the lesson so the exercise works from file:// as well.
    const lookup = document.getElementById('ep-lookup')
    if (lookup && window.epSample) {
      const {docs, companies:names, cats} = window.epSample
      const record = document.getElementById('ep-record')
      const hint = record.textContent
      lookup.addEventListener('reset', () => { record.textContent = hint })
      lookup.addEventListener('submit', event => {
        event.preventDefault()
        const id = document.getElementById('ep-number').value.toUpperCase().replace(/[\s-]/g, '')
        const row = docs.find(d => d[0] === id)
        if (!row) {
          record.textContent = '839건 표본에 없는 번호다. 입력과 문헌 종류를 확인하자. 표본 밖 문헌도 있다.'
          return
        }
        const link = document.createElement('a')
        link.href = 'https://patents.google.com/patent/' + row[0] + '/en'
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        link.textContent = row[0] + ' 원문 ↗'
        const tags = row[3].map(k => cats[k])
        record.replaceChildren(link, ' · ' + names[row[1]] + ' · 공개번호 1건 / 분류 ' +
          tags.length + '개 (' + tags.join(', ') + '). 회사 전체에는 한 번, 각 분류에는 한 번씩 반영한다.')
      })
    }
    const companies = ['Samsung Display', 'LG Display', 'BOE', 'TCL CSOT', 'Visionox', 'Tianma', 'Apple']
    const totals = [345, 202, 235, 20, 9, 11, 17]
    const counts = {
      '소자·패널 구조': [177, 112, 65, 11, 1, 0, 4],
      '제조·패터닝': [77, 22, 84, 4, 0, 1, 1],
      '유기 재료': [12, 21, 0, 0, 1, 0, 0],
      '주사·데이터 구동': [31, 19, 30, 1, 0, 3, 2],
      '픽셀 회로·보상': [78, 39, 58, 0, 0, 4, 5],
      '화소 배치·배선': [132, 84, 40, 6, 3, 4, 4],
      '기타·일반': [43, 17, 50, 3, 4, 2, 5]
    }
    lab.innerHTML = `
      <div class="fl-tag">특허맵 실습 · 2분</div>
      <h3>삼성과 LG의 비교 결과는 분모에 따라 어떻게 달라질까?</h3>
      <p>소자·패널 구조 문헌의 건수를 먼저 보고, 회사별 비중으로 바꿔 보자. 제조·패터닝에서도 같은 현상이 나타날까?</p>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <label>기술 분류 <select style="font:inherit;color:inherit;background:white;padding:6px;border:1px solid #809ba4;border-radius:7px"></select></label>
        <div role="group" aria-label="집계 기준">
          <button type="button" aria-pressed="true">문헌 수</button>
          <button type="button" aria-pressed="false">회사별 비중</button>
        </div>
      </div>
      <div class="pat-bars" role="img" style="min-width:0;margin:12px 0"></div>
      <p class="fl-note" aria-live="polite"></p>
      <small>2021년 12월~2026년 11월 매월 첫 수요일 EP A1·A2 표본. 각 회사의 전체 표본을 분모로 썼다. 한 문헌에 여러 기술을 표시할 수 있다. 표본에 없는 기술도 실제로는 보유할 수 있다.</small>`
    const select = lab.querySelector('select')
    for (const category of Object.keys(counts)) select.add(new Option(category, category))
    const plot = lab.querySelector('.pat-bars')
    const buttons = lab.querySelectorAll('button')
    let share = false
    function draw() {
      const n = counts[select.value]
      const percent = n.map((v, i) => v * 100 / totals[i])
      const values = share ? percent : n
      const labels = values.map(v => share ? v.toFixed(1) + '%' : v + '건')
      const describe = i => companies[i] + ' ' + n[i] + '/' + totals[i] + '건 (' + percent[i].toFixed(1) + '%)'
      const text = select.value + ' · ' + companies.map((_, i) => describe(i)).join(', ')
      plot.setAttribute('aria-label', text)
      if (window.Plotly) {
        Plotly.react(plot, [{
          type: 'bar', orientation: 'h', x: values, y: companies,
          marker: { color: ['#116a65', '#2461ae', ...Array(5).fill('#72959f')] },
          text: labels, textposition: 'outside', cliponaxis: false,
          customdata: companies.map((_, i) => describe(i)),
          hovertemplate: '%{customdata}<extra></extra>'
        }], {
          height: 273, margin: { l: 113, r: 49, t: 4, b: 26 },
          xaxis: { range: [0, share ? 100 : Math.max(...n) * 1.05], nticks: 4, fixedrange: true, ticksuffix: share ? '%' : '' },
          yaxis: { autorange: 'reversed', fixedrange: true },
          font: { family: 'system-ui, sans-serif', size: 12, color: '#15374a' },
          paper_bgcolor: 'transparent', plot_bgcolor: 'transparent'
        }, { displayModeBar: false, responsive: true })
      } else plot.textContent = text
      lab.querySelector('.fl-note').textContent = describe(0) + ' · ' + describe(1) + ' — ' +
        (share ? '문헌 수를 각 회사의 전체 표본 수로 나눴다.' : '선택한 기술로 분류된 문헌을 회사별로 셌다.')
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => {
      share = i === 1
      buttons.forEach(b => b.setAttribute('aria-pressed', String(button === b)))
      draw()
    }))
    select.addEventListener('change', draw)
    draw()
  }

  if (lab.dataset.lesson === '14-2') {
    const cases = [
      {
        claim: '하프톤 스페이서를 적용한 뒤 펜 입력 손상이 50% 감소했다.',
        options: ['손상이 절반으로 줄었다.', 'PSPI가 Black PDL의 50%를 덮는다.'],
        answer: 1,
        why: 'SID 69-3 초록의 50%는 PSPI가 덮는 면적의 비율이다. 손상 감소율을 계산하려면 적용 전후의 손상 측정값이 필요하다.'
      },
      {
        claim: 'Fig. 10에 나온 하프톤 공정은 공개 청구항 1의 필수 조건이다.',
        options: ['[0152]에 PDL과 스페이서를 함께 만드는 공정 예가 있다.', '도면에 그린 공정은 모두 공개 청구항 1에 들어간다.'],
        answer: 0,
        why: 'EP 3964920 A1의 Fig. 10과 설명 [0152]는 구조와 공정의 예를 보여 준다. 공개 청구항 1에는 하프톤 공정이 적혀 있지 않다.'
      },
      {
        claim: '공개 청구항 1은 디지타이저의 일부가 접힘 영역과 겹친다고 명시한다.',
        options: ['항 1에서 접힘 영역과 겹치는 부재는 디지타이저뿐이다.', '항 1은 처짐 방지 부재와 접힘 영역의 겹침을 명시한다.'],
        answer: 1,
        why: 'EP 3964920 A1 공개 청구항 1은 패널 아래의 처짐 방지 부재와 접힘 영역의 관계를 적었다. 디지타이저 일부가 접힘 영역과 겹친다는 조건은 항 2에서 추가된다.'
      }
    ]
    lab.innerHTML = `
      <div class="fl-tag">논문·특허 근거 검증 · 3분</div>
      <h3>세 문장을 논문·도면·공개 청구항과 대조하자</h3>
      <p>오류를 넣은 수업용 요약이다. 원문으로 확인할 수 있는 문장을 하나씩 고른 뒤, 짝에게 바꾼 이유를 설명하자.</p>
      <div class="pat-cases"></div>
      <p class="fl-note" aria-live="polite"></p>`
    const solved = new Set()
    function progress() {
      lab.querySelector('.fl-note').textContent = solved.size === cases.length
        ? '세 문장 교정 완료. 이번에는 ‘보고했다’, ‘예시했다’, ‘기재했다’를 한 번씩 써서 직접 요약해 보자.'
        : '교정한 문장 ' + solved.size + ' / ' + cases.length
    }
    cases.forEach((item, index) => {
      const group = document.createElement('div')
      group.innerHTML = `
        <p id="pat-case-${index}"><strong>${index + 1}.</strong> “${item.claim}”</p>
        <div class="fl-grid" role="group" aria-labelledby="pat-case-${index}"></div>
        <p aria-live="polite"></p>`
      const feedback = group.lastElementChild
      const grid = group.querySelector('.fl-grid')
      item.options.forEach((option, i) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.textContent = option
        button.setAttribute('aria-pressed', 'false')
        button.addEventListener('click', () => {
          for (const b of grid.children) b.setAttribute('aria-pressed', String(b === button))
          const ok = i === item.answer
          if (ok) solved.add(index)
          else solved.delete(index)
          feedback.textContent = (ok ? '정답. ' : '다시 선택해 보자. ') + item.why
          progress()
        })
        grid.append(button)
      })
      lab.querySelector('.pat-cases').append(group)
    })
    progress()
  }
})()
