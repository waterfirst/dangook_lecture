(() => {
  const lab = document.getElementById('field-lab')
  if (!lab) return
  lab.innerHTML = `
    <style>
      #field-lab .oc-inputs {min-width:0}
      #field-lab .oc-inputs label {display:block;margin:10px 0;font-weight:700}
      #field-lab .oc-inputs output {color:#00675f;float:right;font-variant-numeric:tabular-nums}
      #field-lab .oc-inputs input {width:100%;min-height:28px;accent-color:#00675f;cursor:pointer;margin:0}
      #field-lab .oc-chart {min-width:0;align-self:center;background:white;border-radius:12px;overflow:hidden}
      #field-lab #oc-plot {width:100%;height:232px}
      #field-lab .oc-result {font-variant-numeric:tabular-nums}
    </style>
    <div class="fl-tag">광학 실습 · 3분 · 가상 OLED</div>
    <h3>같은 발광층을 옆에서 보면 공진 파장은 어떻게 달라질까?</h3>
    <p>발광 유닛의 수를 고정하고 두 반사면 사이의 빛이 서로 보강되는 파장을 찾아보자. 정면에서 투명 전극(ITO)을 80 nm에서 90 nm로 두껍게 만든 뒤, 관측각을 45°로 바꿔 보자.</p>
    <div class="fl-grid">
      <div class="oc-inputs">
        <label for="oc-ito">ITO 두께 <output for="oc-ito" id="oc-nm"></output></label>
        <input type="range" id="oc-ito" min="60" max="100" step="1" value="80">
        <label for="oc-angle">공기 중 관측각 <output for="oc-angle" id="oc-deg"></output></label>
        <input type="range" id="oc-angle" min="0" max="60" step="1" value="0">
        <button type="button" id="oc-reset">정면 · 80 nm로 초기화</button>
      </div>
      <div class="oc-chart"><div id="oc-plot" role="img" aria-label="관측각과 공진 파장의 관계"></div></div>
    </div>
    <p class="fl-note oc-result" aria-live="polite"></p>
    <details>
      <summary>해설과 계산 가정</summary>
      <p>같은 각도에서 ITO를 두껍게 하면 빛의 왕복 광학 길이가 늘어나 공진 파장이 길어진다. 두께를 고정하고 비스듬히 보면 각 층의 위상차에 곱해지는 코사인 값이 작아져 공진 파장이 짧아진다.</p>
      <p>평행한 두 반사면 사이에 유효층(210 nm, 굴절률 1.8)과 ITO(굴절률 1.9)가 있다고 가정한다. 공기 중 관측각 θ는 화면에 수직인 방향이 0°다. 각 층 안의 각도 θᵢ는 sin θᵢ = sin θ / nᵢ로 계산한다.</p>
      <p>2차 공진(m = 2) 조건은 mλ = 2Σ nᵢ dᵢ cos θᵢ다. 흡수, 굴절률의 파장 의존성, 반사 위상과 발광 스펙트럼을 생략했다. 이 모형만으로 실제 제품의 색좌표나 휘도를 예측할 수 없다.</p>
    </details>`

  const get = id => lab.querySelector('#oc-' + id)
  const ito = get('ito')
  const angle = get('angle')
  const plot = get('plot')
  const degrees = Array.from({length:61}, (_, i) => i)

  // m=2 cancels the round-trip factor. Snell's law gives n*cos(theta_i).
  function resonance(d, deg) {
    const s2 = Math.sin(deg * Math.PI / 180) ** 2
    return 210 * Math.sqrt(1.8 ** 2 - s2) + d * Math.sqrt(1.9 ** 2 - s2)
  }

  function update() {
    const d = ito.valueAsNumber
    const a = angle.valueAsNumber
    const normal = resonance(d, 0)
    const peak = resonance(d, a)
    get('nm').textContent = d + ' nm'
    get('deg').textContent = a + '°'
    const digits = a === 1 ? 2 : 1
    const result = '정면 ' + normal.toFixed(digits) + ' nm · ' +
      (a ? a + '°에서 ' + peak.toFixed(digits) + ' nm로 정면보다 ' + (normal - peak).toFixed(digits) + ' nm 짧아진다.'
         : '관측각을 움직여 같은 두께에서 파장을 비교해 보자.')
    lab.querySelector('.oc-result').textContent = result
    plot.setAttribute('aria-label', d + ' nm 두께에서 관측각에 따른 공진 파장. ' + result)
    if (!window.Plotly) {
      plot.textContent = '그래프를 불러오지 못했다. 아래 계산값으로 비교해 보자.'
      return
    }
    Plotly.react(plot, [
      {x:degrees, y:degrees.map(deg => resonance(d, deg)), type:'scatter', mode:'lines',
        line:{color:'#00675f',width:3}},
      {x:[a], y:[peak], type:'scatter', mode:'markers',
        marker:{color:'#b9490b', size:12, line:{color:'white',width:2}}}
    ], {
      height:232, autosize:true, margin:{l:59,r:18,t:14,b:45}, showlegend:false,
      font:{family:'Malgun Gothic, sans-serif',size:12,color:'#253b50'},
      xaxis:{title:{text:'공기 중 관측각 (°)'},range:[-2,62],dtick:15,zeroline:false},
      yaxis:{title:{text:'공진 파장 (nm)'},range:[420,580],dtick:40}
    }, {responsive:true,staticPlot:true})
  }

  ito.addEventListener('input', update)
  angle.addEventListener('input', update)
  get('reset').addEventListener('click', () => {
    ito.value = '80'
    angle.value = '0'
    update()
  })
  update()
})()
