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
    image.alt = get('.mv-title').textContent
    image.src = s.url
    image.hidden = false
  }
  function playing(s, run) {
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
      await draw(s,0)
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
