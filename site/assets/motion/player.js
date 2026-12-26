// Ordinary GIF links remain usable without a dialog or JavaScript.
(() => {
  const viewer = document.createElement('dialog')
  if (!viewer.showModal) return
  viewer.id = 'motion-viewer'
  viewer.setAttribute('aria-labelledby', 'mv-name')
  viewer.setAttribute('aria-describedby', 'mv-info')
  viewer.innerHTML = `
    <div class="mv-top"><strong class="mv-title" id="mv-name"></strong>
      <button type="button" class="mv-close" autofocus>닫기 ×</button></div>
    <div class="mv-frame">
      <canvas width="960" height="540" aria-hidden="true"></canvas>
      <img hidden alt="">
    </div>
    <div class="mv-controls" hidden>
      <button type="button" class="mv-play">일시정지</button>
      <button type="button" class="mv-start">처음부터</button>
      <input aria-label="GIF 프레임" type="range" min="0" max="47" value="0">
      <span class="mv-count"></span>
      <select aria-label="재생 속도">
        <option value="0.25">0.25배</option><option value="0.5">0.5배</option><option selected value="1">1배</option>
      </select>
    </div>
    <div class="mv-cues" role="group" aria-label="장면별 해설" hidden></div>
    <p class="mv-explain" role="status" hidden></p>
    <p class="mv-note" id="mv-info"></p>
    <a class="mv-source" target="_blank" rel="noopener">GIF 파일 열기 ↗</a>`
  document.body.append(viewer)
  const get = selector => viewer.querySelector(selector)
  const frame = get('canvas')
  const ctx = frame.getContext('2d')
  const image = get('img')
  const play = get('.mv-play')
  const scrub = get('input')
  const speed = get('select')
  let session
  // Normalized frame positions for the local animations. Selecting a cue pauses the GIF.
  const cues = {
    'coe': [
      [.12,'외광 유입','화면이 꺼졌을 때도 주변 조명이 보이는 이유를 왼쪽 입사광과 전극 반사로 설명한다.'],
      [.52,'광손실','OLED가 만든 빛도 편광판을 통과한다. 같은 정면 휘도를 내기 위해 필요한 전류가 어떻게 달라질까?'],
      [.85,'색필터와 반사','오른쪽의 색필터는 특정 파장만 통과시킨다. 편광판을 빼면 검은 화면의 반사율을 왜 다시 측정해야 할까?']
    ],
    'fmm-less': [
      [.1,'마스크 간격','왼쪽 금속판과 기판 사이 간격이 달라지면 재료가 도달하는 위치와 경계 폭이 달라진다.'],
      [.48,'광패터닝','오른쪽은 빛으로 남길 영역을 정하는 개념도다. 가느다란 경계에서 앞서 만든 유기층을 어떻게 보호할까?'],
      [.84,'공정 비교','같은 해상도에서 경계 폭, 발광 면적과 결함률을 따로 비교한다. 개구율만으로 양산 수율을 알 수 없다.']
    ],
    'fold-neutral': [
      [.09,'중립면 찾기','길이가 거의 변하지 않는 위치를 찾는다. 같은 반경이라도 그 면에서 멀리 떨어진 층일수록 더 많이 늘어나거나 줄어든다.'],
      [.34,'반경 3 mm','중립면에서 5 μm와 10 μm 떨어진 두 층의 변형률을 읽는다. 거리가 두 배가 되면 단순 굽힘 모형의 변형률도 두 배가 된다.'],
      [.5,'안쪽과 바깥쪽','굽힘이 커지면 바깥쪽 인장과 안쪽 압축도 커진다. 이 그림은 펜 하중에 의한 국부 손상이나 특허의 필수 구성을 증명하지 않는다.']
    ],
    'inkjet': [
      [.1,'토출 위치','헤드에서 떨어진 액적이 지정한 화소 중심에 도달하는지 본다. 옆 화소로 넘어간 잉크는 어떤 색 오류를 만들까?'],
      [.45,'액적 부피','같은 색 화소를 골라 액적의 부피와 빈 화소를 확인한다. 특정 노즐에서만 반복되면 노즐별 토출 기록을 먼저 본다.'],
      [.88,'건조 후 확인','인쇄 위치가 맞아도 마른 막의 두께가 다를 수 있다. 같은 좌표의 건조 전 부피와 건조 후 두께, 점등 휘도를 연결해 보자.']
    ],
    'microlens': [
      [.12,'갇힌 빛','평평한 경계에서 내부로 돌아가는 광선을 짚는다. 발광층의 효율과 화면 밖으로 빠져나오는 비율을 구분한다.'],
      [.46,'곡면에서 굴절','곡면에서는 위치마다 표면의 수직 방향이 달라진다. 같은 방향으로 출발한 빛도 경계면에 도달하는 각도가 달라진다.'],
      [.8,'정면과 측면','정면 밝기가 높아졌다면 화면 전체 광량이 늘어난 것인지 각도별 분포가 바뀐 것인지 어떻게 분리할까?']
    ],
    'mobile-fmp': [
      [.16,'프라이버시 OFF','넓은 방향으로 나가는 빛과 정면으로 나가는 빛을 짚는다. 일반 모드의 40%는 GIF 설명용 예시다.'],
      [.72,'프라이버시 ON','정면 방향의 표시를 유지하면서 비스듬히 나가는 빛을 줄인다. 실제 RGB 화소 배치는 이 개념도만으로 확정할 수 없다.'],
      [.86,'수치 읽기','UL 검증 기준은 정면 휘도 대비 45°에서 3.5% 미만, 60°에서 0.9% 미만이다. 두 값은 화면 내용을 읽은 사람의 비율이 아니다.']
    ],
    'patent-map': [
      [.12,'출원과 공개','출원 번호와 공개 번호가 가리키는 대상을 나눈다. 문서를 공개했다는 사실만으로 등록까지 판단할 수 있을까?'],
      [.52,'같은 출원 찾기','유럽 공개공보 A1과 등록공보 B1이 같은 출원에서 나왔는지 출원 번호를 대조한다. 문헌 수와 출원 수가 달라질 수 있다.'],
      [.85,'묶는 기준','같은 발명을 여러 곳에 출원했는지 우선권 정보를 확인한다. 패밀리 정의에 따라 집계가 달라지므로 기준을 함께 남긴다.']
    ],
    'privacy-seats': [
      [.16,'주행 · 협시야각','조수석에서 자막을 읽을 수 있어야 하고 운전석 쪽 영상은 억제해야 한다. 화면 전체를 어둡게 하면 둘 중 어떤 요구가 깨질까?'],
      [.8,'정차 · 광시야각','같은 영상을 두 자리에서 볼 수 있도록 전환한다. 두 각도에서 휘도와 자막 가독성을 함께 확인한다.'],
      [.88,'검증 범위','이 그림은 하나의 영상이 보이는 범위를 바꾼다. 좌우에 서로 다른 영상을 보내는 듀얼뷰는 별도 패턴으로 시험한다.']
    ],
    'sensor-oled': [
      [.13,'발광','녹색 화소가 광원이다. 센서 자체가 빛을 낸다고 해석하지 않도록 발광 영역과 수광 영역을 구분한다.'],
      [.46,'반사','손가락의 접촉 상태에 따라 돌아오는 빛이 달라진다. 누르는 힘과 외부 조명을 어떻게 고정할까?'],
      [.85,'검출','유기 포토다이오드가 빛을 전기 신호로 바꾼다. 손가락 없이 화면 패턴만 바꿔 보면 배경 신호를 확인할 수 있다.']
    ],
    'tandem-light': [
      [.1,'단일 유닛','왼쪽에서 전극 사이의 발광 유닛을 찾는다. 전류와 전압을 따로 기록해야 전력을 구할 수 있다.'],
      [.46,'전하 생성층','오른쪽 전하 생성층은 인접한 유닛에 전하를 공급한다. 발광층이 늘어난 것과 개별 화소의 면적이 늘어난 것은 다르다.'],
      [.85,'같은 밝기 비교','목표 휘도를 고정하면 전류 밀도를 낮출 여지가 생긴다. 구동 전압까지 확인해야 모듈 전력 절감량을 설명할 수 있다.']
    ],
    'view-angle': [
      [0,'정면 기준','기준점과 거리, 표시 패턴을 고정한다. 각도를 바꿔도 측정 영역이 같은지 먼저 확인한다.'],
      [.25,'한쪽 측면','같은 화면의 정면 휘도와 비교한다. 측정기의 시야에 이웃 영역이 들어오면 어떤 오차가 생길까?'],
      [.75,'반대쪽 측면','반대 방향에서도 같은 각도로 반복한다. 양쪽 값이 다르면 광학 구조의 비대칭과 장비 영점 오차를 나누어 살핀다.']
    ],
    'oled-process': [
      [.08,'기판','화소에 전류를 보내는 회로를 만든다. 특정 행 전체가 어두울 때 먼저 확인할 전기 특성은 무엇일까?'],
      [.24,'증착','재료 로트와 증착 위치를 기록해 두면 나중에 생긴 색 편차를 공정 이력과 연결할 수 있다.'],
      [.41,'봉지','수분과 산소의 침투를 막는다. 환경 시험 전후의 암점 위치를 같은 좌표로 겹쳐 본다.'],
      [.58,'모듈','구동부와 필름을 결합한다. 합착 전후 밝기 변화를 같은 조건에서 비교한다.'],
      [.74,'점등','이상점 좌표와 시료 번호를 남긴다. 검은 점이 보였다는 사실만으로 원인을 확정할 수 있을까?'],
      [.92,'재검증','시료를 옮겨도 같은 화소에 이상이 남는지 확인한다. 측정기 좌표에 남는다면 광학계와 검사기부터 점검한다.']
    ]
  }
  function explain(s) {
    const bar = get('.mv-cues')
    const note = get('.mv-explain')
    const list = cues[new URL(s.url).pathname.split('/').pop().replace(/\.gif$/,'')] || []
    bar.replaceChildren()
    bar.hidden = !list.length
    note.hidden = true
    for (const [position,label,text] of list) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = label
      button.setAttribute('aria-pressed','false')
      button.onclick = () => {
        if (s !== session) return
        if (!s.count && !s.native) return
        if (s.count && !s.native) {
          playing(s,false)
          draw(s,Math.round((s.count-1)*position))
        }
        for (const item of bar.children) item.setAttribute('aria-pressed',String(item===button))
        note.textContent = text
        note.hidden = false
      }
      bar.append(button)
    }
  }
  function clearExplanation() {
    get('.mv-explain').hidden = true
    for(const button of get('.mv-cues').children) button.setAttribute('aria-pressed','false')
  }
  function release() {
    if (!session) return
    clearTimeout(session.timer)
    session.abort.abort()
    if (session.decoder && !session.decoder.closed) session.decoder.close()
    session = null
    image.removeAttribute('src')
    ctx.clearRect(0, 0, frame.width, frame.height)
  }
  function fallback(s) {
    if (session !== s) return
    clearTimeout(s.timer)
    s.native = true
    frame.hidden = true
    get('.mv-controls').hidden = true
    get('.mv-cues').hidden = !get('.mv-cues').children.length
    image.alt = get('.mv-title').textContent
    image.src = s.url
    image.hidden = false
  }
  function playing(s, run) {
    clearExplanation()
    s.run = run
    play.textContent = run ? '일시정지' : '재생'
    clearTimeout(s.timer)
  }
  async function draw(s, index) {
    clearTimeout(s.timer)
    const request = ++s.request
    try {
      const {image: decoded} = await s.decoder.decode({frameIndex:index})
      if (session !== s || request !== s.request || s.native) {
        decoded.close()
        return
      }
      const ms = (decoded.duration || 90000) / 1000
      ctx.drawImage(decoded,0,0)
      decoded.close()
      s.index = index
      scrub.value = index
      get('.mv-count').textContent = (index + 1) + ' / ' + s.count
      get('.mv-controls').hidden = false
      if (s.run) s.timer = setTimeout(() => draw(s, (index + 1) % s.count), ms / Number(speed.value))
    } catch {
      if (request === s.request) fallback(s)
    }
  }
  async function open(link) {
    release()
    const s = session = {url:link.href, abort:new AbortController(), index:0, request:0}
    get('.mv-title').textContent = link.textContent
    get('.mv-note').textContent = link.dataset.note
    get('.mv-source').href = s.url
    get('.mv-controls').hidden = true
    frame.hidden = false
    image.hidden = true
    speed.value = '1'
    explain(s)
    get('.mv-cues').hidden = true
    playing(s,true)
    viewer.showModal()
    viewer.scrollTop = 0
    if (!window.ImageDecoder || location.protocol === 'file:') return fallback(s)
    try {
      const response = await fetch(s.url, {signal:s.abort.signal})
      if (!response.ok) throw Error('GIF')
      const bytes = await response.arrayBuffer()
      if (session !== s) return
      s.decoder = new ImageDecoder({data:bytes, type:'image/gif'})
      await s.decoder.tracks.ready
      if (session !== s) return
      s.count = s.decoder.tracks.selectedTrack.frameCount
      scrub.max = s.count - 1
      get('.mv-cues').hidden = !get('.mv-cues').children.length
      if (s.run) await draw(s,0)
    } catch { fallback(s) }
  }
  document.querySelectorAll('a.motion-open').forEach(link => {
    link.setAttribute('aria-haspopup','dialog')
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      open(link)
    })
  })
  play.onclick = () => {
    playing(session,!session.run)
    if (session.run) draw(session,session.index)
  }
  get('.mv-start').onclick = () => { playing(session,true); draw(session,0) }
  scrub.oninput = () => { playing(session,false); draw(session,Number(scrub.value)) }
  viewer.onkeydown = e => {
    e.stopPropagation()
    if (e.key === 'Escape') {
      e.preventDefault()
      viewer.close()
    }
    if (!session || session.native || !session.count || e.target.matches('select,input')) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      playing(session,false)
      draw(session,(session.index + (e.key === 'ArrowRight' ? 1 : -1) + session.count) % session.count)
    }
  }
  viewer.onclick = e => { if (e.target === viewer) viewer.close() }
  get('.mv-close').onclick = () => viewer.close()
  viewer.onclose = () => { if (!viewer.open) release() }
})()
