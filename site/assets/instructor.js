(() => {
  'use strict'
  const el = id => document.getElementById(id)
  const params = new URLSearchParams(location.search)
  const lesson = params.get('lesson')
  const titles = {
    '12-1':'전시·발표로 기술 읽는 법 (SID 등)',
    '12-2':'SDC·LGD의 적용처별 OLED 기술 방향',
    '12-3':'BOE·Visionox 포함 중국과의 경쟁 구도',
    '13-1':'스마트폰·XR·자동차 응용처별 요구 스펙',
    '13-2':'응용처별 검증 조건 (관측 위치, 주변광, 휘도)',
    '13-3':'데모에서 양산까지 · 설계·소재·부품·장비 역할',
    '14-1':'특허 기초와 특허맵',
    '14-2':'논문·특허 도면·청구항 비교 (폴더블 OLED)',
    '14-3':'직무별 특징과 공개 근거로 만드는 90초 직무 답변'
  }
  if (!Object.hasOwn(titles,lesson)) {
    el('unlock').replaceChildren('강의안에서 해당 차시의 스크립트 버튼을 눌러 주세요.')
    return
  }
  const lecture = new URL('letuin-' + lesson + '.html',location.href)
  const deck = new URL('letuin-slides-2026-12-25.html',location.href)
  const initial = /^[1-6]$/.test(params.get('part')) ? Number(params.get('part'))-1 : 0
  el('course').textContent = lesson
  el('heading').textContent = lesson + ' 스크립트'
  el('title').textContent = titles[lesson]
  document.title = lesson + ' · 강의자용 스크립트'
  let sections = [], index = initial, manuscript = '', generation = 0

  function binary(base64) {
    return Uint8Array.from(atob(base64), c => c.charCodeAt(0))
  }
  const encoder = new TextEncoder()
  async function openFile(password) {
    const response = await fetch('site/scripts/' + lesson + '.json', {cache:'no-store'})
    if (!response.ok) throw new Error('Load failed')
    const file = await response.json()
    if (file.version !== 1) throw new Error('Unknown file version')
    const base = await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey'])
    const key = await crypto.subtle.deriveKey({
      name:'PBKDF2', salt:binary(file.salt), iterations:1200000, hash:'SHA-256'
    },base,{name:'AES-GCM',length:256},false,['decrypt'])
    const bytes = await crypto.subtle.decrypt({
      name:'AES-GCM', iv:binary(file.iv), additionalData:encoder.encode(lesson)
    },key,binary(file.data))
    return new TextDecoder().decode(bytes)
  }
  el('unlock').addEventListener('submit',async e=>{
    e.preventDefault()
    if (el('submit').disabled) return
    const token = ++generation
    el('submit').disabled = true
    el('message').textContent = '스크립트를 여는 중입니다.'
    try {
      const pending = openFile(el('pin').value)
      el('pin').value = ''
      const source = await pending
      if (token !== generation) return
      const groups = source.trim().split(/^## /m).slice(1).map(block=>{
        const [title,...lines] = block.trim().split(/\r?\n/)
        return {title,lines:lines.map(line=>line.trim()).filter(Boolean)}
      })
      if (groups.length !== 6) throw new Error('Invalid sections')
      manuscript = source
      sections = groups
      sections.forEach(({title},i)=>el('parts').add(new Option(title,String(i))))
      el('gate').hidden = true
      el('reader').hidden = false
      show(initial)
    } catch (error) {
      if (token !== generation) return
      el('message').textContent = error.name === 'OperationError'
        ? '비밀번호가 맞지 않습니다. 다시 입력해 주세요.'
        : '파일을 열 수 없습니다. 온라인 강의 페이지에서 다시 시도해 주세요.'
      el('pin').focus()
    } finally {
      if (token === generation) el('submit').disabled = false
    }
  })

  // Only navigate a matching same-origin lecture. External sites open with no opener.
  function paired() {
    try {
      const owner = window.opener
      if (!owner || owner.closed || owner.location.origin !== location.origin) return null
      const path = owner.location.pathname
      if (path === lecture.pathname || path === deck.pathname) return owner.document
    } catch { /* The lecture window has changed origin. */ }
    return null
  }
  function jump(doc,hash) {
    const target = doc.getElementById(hash.slice(1))
    if (!target) return false
    doc.getElementById('motion-viewer')?.close()
    if (target.closest('details')) target.closest('details').open = true
    const nav = doc.querySelector('main nav')
    const inset = nav && doc.defaultView.getComputedStyle(nav).position === 'sticky' ? nav.offsetHeight : 0
    doc.defaultView.scrollBy(0,target.getBoundingClientRect().top-inset-12)
    el('help').textContent = '강의 창에 해당 위치를 표시했습니다.'
    return true
  }
  el('sync').onclick = ()=>{
    const doc = paired()
    const n = index+1
    if (doc && doc.location.pathname === deck.pathname) {
      const filter = doc.getElementById('filter')
      filter.value = lesson
      filter.dispatchEvent(new Event('change'))
      for (let i=1;i<n;i++) doc.getElementById('next').click()
      el('help').textContent = '강의 창에 ' + n + '번째 발표 화면을 표시했습니다.'
    } else if (!doc || !jump(doc,'#s'+n)) {
      window.open(lecture.href+'#s'+n,'_blank','noopener')
    }
  }
  function addLink(text,href) {
    const url = new URL(href,location.href)
    if (url.protocol !== 'https:' && url.origin !== lecture.origin) return
    const a = document.createElement('a')
    a.className = 'link'
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.href = url.href
    const samePage = url.origin === lecture.origin && url.pathname === lecture.pathname && url.hash
    const gif = url.origin === lecture.origin && url.pathname.endsWith('.gif')
    const owner = paired()
    const inLecture = owner && owner.location.pathname === lecture.pathname
    const motion = gif && inLecture && [...owner.querySelectorAll('a.motion-open')].find(item=>item.href===url.href)
    const download = url.origin === lecture.origin && /\.(py|csv|zip)$/i.test(url.pathname)
    if (download) a.download = url.pathname.split('/').pop()
    const hint = download ? '파일 저장' : motion ? '강의 창 재생' : samePage && inLecture ? '강의 창 이동' : '새 탭 ↗'
    a.textContent = text.replace(/[↗↓→]\s*$/,'').trim() + '  ·  ' + hint
    a.onclick = event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const doc = paired()
      if (!doc || doc.location.pathname !== lecture.pathname) return
      if (samePage && jump(doc,url.hash)) event.preventDefault()
      if (motion && motion.isConnected && doc.getElementById('motion-viewer')) {
        event.preventDefault()
        doc.getElementById('motion-viewer').close()
        motion.click()
        el('help').textContent = '강의 창에서 GIF를 재생합니다. 닫기 버튼으로 돌아오세요.'
      }
    }
    el('notes').append(a)
  }
  function show(n) {
    if (!sections[n]) return
    index = n
    el('parts').value = String(n)
    el('prev').disabled = n===0
    el('next').disabled = n===sections.length-1
    el('count').textContent = (n+1)+' / '+sections.length
    el('help').textContent = ''
    el('notes').replaceChildren()
    const {title,lines} = sections[n]
    const stamp = document.createElement('div')
    stamp.className = 'label'
    stamp.textContent = title.split(' ')[0]
    const heading = document.createElement('h2')
    heading.textContent = title.slice(stamp.textContent.length).trim()
    el('notes').append(stamp,heading)
    for (const line of lines) {
      const m = line.match(/^\[([^\]]+)\]\((.+)\)$/)
      if (m) { addLink(m[1],m[2]); continue }
      const action = line.startsWith('[') && line.endsWith(']')
      const p = document.createElement('p')
      p.className = action ? 'action' : 'cue'
      p.textContent = action ? line.slice(1,-1) : line
      el('notes').append(p)
    }
    window.scrollTo(0,0)
  }
  el('parts').onchange = e=>show(Number(e.target.value))
  el('prev').onclick = ()=>show(index-1)
  el('next').onclick = ()=>show(index+1)
  const sizes = ['compact','','large','larger']
  let font = 1
  function resize(step) {
    font = Math.min(sizes.length-1, Math.max(0,font+step))
    el('notes').className = sizes[font]
    el('smaller').disabled = font === 0
    el('bigger').disabled = font === sizes.length-1
  }
  el('smaller').onclick = ()=>resize(-1)
  el('bigger').onclick = ()=>resize(1)

  let interval = null, started = 0, elapsed = 0
  function clock() {
    const time = elapsed + (interval === null ? 0 : performance.now() - started)
    const seconds = Math.floor(time/1000)
    el('clock').textContent = [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
  }
  function stop() {
    clearInterval(interval)
    interval = null
    elapsed = 0
    el('start').textContent = '타이머 시작'
    clock()
  }
  el('start').onclick = ()=>{
    if (interval === null) {
      started = performance.now()
      interval = setInterval(clock,250)
      el('start').textContent = '일시 정지'
    } else {
      elapsed += performance.now()-started
      clearInterval(interval)
      interval = null
      el('start').textContent = '이어가기'
    }
    clock()
  }
  el('reset').onclick = stop
  el('save').onclick = ()=>{
    if (!manuscript) return
    const text = manuscript.replace(/\[([^\]]+)\]\(([^\n]+)\)/g,(_,label,href)=>label+'\n'+new URL(href,location.href).href)
    const url = URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}))
    const link = document.createElement('a')
    link.href = url
    link.download = lesson+'-VOD-스크립트.txt'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  function lock() {
    generation++
    stop()
    sections = []
    manuscript = ''
    el('parts').replaceChildren()
    el('notes').replaceChildren()
    el('reader').hidden = true
    el('gate').hidden = false
    el('pin').value = el('message').textContent = ''
    el('submit').disabled = false
    document.querySelector('details').open = false
    el('pin').focus()
  }
  el('lock').onclick = lock
  window.addEventListener('pagehide',lock)
  document.addEventListener('keydown',e=>{
    if (el('reader').hidden || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key==='Escape') lock()
    if (e.target.tagName==='SELECT') return
    if (e.key==='ArrowLeft') show(index-1)
    if (e.key==='ArrowRight') show(index+1)
  })
})()
