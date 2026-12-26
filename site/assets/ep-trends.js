(() => {
  const root = document.getElementById('ep-trends')
  if (!root || !window.epSample) return
  const { companies, cats, terms, docs } = window.epSample
  const labels = ['삼성디스플레이','LG디스플레이','BOE','TCL CSOT','Visionox','Tianma','Apple']
  const colors = ['#195ac4','#b82e64','#007967','#be5905','#7646b5','#13778e','#455364']
  const years = [2022,2023,2024,2025,2026]
  const $ = id => root.querySelector('#ep-'+id)
  const option = (a,i) => '<option value="'+i+'">'+a+'</option>'
  const all = '<option value="-1">7개사 전체</option>'+labels.map(option).join('')
  const period = y => (y-1)+'.12–'+y+'.11'
  const link = (id,label=id) => '<a target="_blank" rel="noopener noreferrer" href="https://patents.google.com/patent/'+id+'/en">'+label+' ↗</a>'
  const csv = root.dataset.csv
  root.innerHTML = `
    <div class="ep-overline">유럽 공개특허 · 7개사 · 839건</div>
    <h2>회사가 풀려는 문제는 어떻게 바뀌었을까?</h2>
    <p>2021년 12월부터 2026년 11월까지 매월 첫 수요일에 공개된 EP A1·A2 표본이다. 12월부터 다음 해 11월까지를 한 구간으로 묶었다. 연도는 구간의 마지막 해다.</p>
    <div class="ep-controls">
      <label>기술 분류<select id="ep-category">${cats.map(option).join('')}</select></label>
      <label>세부 비교<select id="ep-firm">${all}</select></label>
      <label>세로축<select id="ep-unit"><option>공개문헌 수</option><option>회사 내 비중</option></select></label>
    </div>
    <p id="ep-caption"></p>
    <div id="ep-chart"></div>
    <small>범례를 눌러 회사별 선을 숨기거나 다시 표시한다. 점에 마우스를 올리면 건수와 분모가 나온다. 표본이 없는 구간은 선을 끊었다. 비중은 각 회사의 해당 구간 전체 문헌 대비 비율이다.</small>
    <h3 id="ep-delta"></h3>
    <div id="ep-comparison" class="ep-comparison"></div>
    <small>분류를 누르면 그래프가 바뀐다. 회사 선택은 그래프와 아래 집계에 함께 적용된다. 범례는 선의 표시만 바꾼다.</small>
    <details><summary>연도별 분자와 분모 확인</summary><div class="ep-scroll" id="ep-matrix"></div></details>
    <div class="ep-heading"><h3>어떤 기술 표현이 자주 등장할까?</h3>
    <label>검색 기간<select id="ep-months"><option value="24">최근 24개월</option><option value="12">최근 12개월</option></select></label></div>
    <p id="ep-scope"></p>
    <div class="ep-controls"><label>회사<select id="ep-company">${all}</select></label>
    <label>검색 범위<select id="ep-field"><option>초록 또는 청구항</option><option>초록만</option><option>청구항만</option></select></label></div>
    <div id="ep-rank"></div>
    <label>기술어별 해석과 원문<select id="ep-focus"></select></label>
    <div id="ep-evidence" class="ep-box" aria-live="polite"></div>
    <details><summary>분류 기준과 한계 · 데이터 내려받기</summary>
    <p>위 그래프의 기술 분류는 기존 CSV의 공개일·제목·IPC/CPC 분류 규칙을 쓴다. 키워드는 최근 두 구간 338건의 영문 초록과 전체 청구항에서 미리 정한 18개 기술어 묶음을 검색했다. 동의어와 복수형을 포함하며, 같은 문헌에 반복 등장해도 묶음당 한 건이다. 두 집계 모두 복수 분류를 허용한다.</p>
    <p>영문 본문은 유럽 특허청 XML 330건과 Google Patents 보완 8건에서 확인했다. 본문 설명·도면만의 표현과 다른 동의어는 빠질 수 있다. 공개번호 기준이며 패밀리 수, 신규 출원 시점, 등록 권리나 제품 채택을 의미하지 않는다.</p>
    <a href="${csv}" download>분류 원자료 CSV</a> · <button type="button" id="ep-download">키워드 근거 338건 CSV</button>
    <div id="ep-rules"></div></details>
    <h3>기업별로 반복된 주제와 기술 사례</h3>
    <p>최근 24개월 고정 비교다. 왼쪽의 빈도와 오른쪽의 기술 사례는 다른 질문에 답한다. 표본 밖 미국 공개문헌은 집계에 넣지 않았다.</p>
    <div id="ep-cases"></div>`
  const subset = (firm,year)=>docs.filter(d=>(firm<0 || d[1]===firm) && d[2]===year)
  const count = (r,k)=>r.filter(d=>d[3].includes(k)).length
  const share = (n,total)=>total ? (100*n/total).toFixed(1)+'%' : '표본 없음'
  const fmt = (n,p)=>n.toFixed(p ? 1 : 0)+(p?'%':'건')
  const signed = (n,p)=>(n>0?'+':'')+n.toFixed(p ? 1 : 0)+(p?'%p':'건')
  const names = i=>i<0?'7개사 합계':labels[i]
  const f = ()=>Number($('firm').value)
  function draw() {
    const k=Number($('category').value), pct=$('unit').selectedIndex===1, firm=f()
    const idx=companies.map((_,i)=>i).filter(i=>firm<0||i===firm)
    const traces=idx.map(i=>{
      const nums=years.map(y=>subset(i,y))
      return { name:labels[i],type:'scatter',mode:'lines+markers',x:years,
        y:nums.map(r=>r.length ? count(r,k)*(pct?100/r.length:1) : null),
        line:{color:colors[i],width:2.6},marker:{size:8,symbol:['circle','square','diamond','triangle-up','cross','star','triangle-down'][i]},
        customdata:nums.map((r,j)=>period(years[j])+'<br>'+labels[i]+' · '+count(r,k)+'/'+r.length+'건 · '+share(count(r,k),r.length)),
        hovertemplate:'%{customdata}<extra></extra>',connectgaps:false}
    })
    $('caption').textContent=cats[k]+' · '+(pct?'해당 회사에서 차지한 비중':'공개문헌 수')+'  /  12개월 단위'
    const small = root.clientWidth<570
    Plotly.react($('chart'),traces,{
      height:small?418:366,margin:{l:46,r:23,t:15,b:52},paper_bgcolor:'#fff',plot_bgcolor:'#fff',
      font:{family:'system-ui, sans-serif',color:'#233e58',size:12},showlegend:true,
      legend:{orientation:'h',x:0,y:-0.16,yanchor:'top',font:{size:12}},
      xaxis:{tickvals:years,ticktext:years.map(String),fixedrange:true,showgrid:false,range:[2021.84,2026.16]},
      yaxis:{rangemode:'tozero',ticksuffix:pct?'%':'',fixedrange:true,gridcolor:'#e0e9f2',nticks:6,...(pct?{range:[0,105]}:{tickformat:'d',minexponent:3,dtick:Math.max(1,Math.ceil(Math.max(...traces.flatMap(t=>t.y))/5))})}
    },{responsive:true,displayModeBar:false})
    $('matrix').innerHTML='<table><thead><tr><th>분류 / 전체</th>'+years.map(y=>'<th>'+y+'</th>').join('')+'</tr></thead><tbody>'+idx.map(i=>'<tr><th>'+labels[i]+'</th>'+years.map(y=>{
      const r=subset(i,y)
      return '<td>'+(r.length?count(r,k)+'/'+r.length:'—')+'</td>'
    }).join('')+'</tr>').join('')+'</tbody></table>'
    const prev=subset(firm,2025),now=subset(firm,2026)
    $('delta').textContent=names(firm)+' · 직전 12개월 '+prev.length+'건 → 최근 12개월 '+now.length+'건'
    const rows=cats.map((cat,i)=>{
      const v=r=>!r.length?null:count(r,i)*(pct?100/r.length:1)
      const a=v(prev),b=v(now),delta=a===null||b===null?null:b-a
      return {i,cat,a,b,delta}
    })
    $('comparison').replaceChildren()
    for(const {i,cat,a,b,delta} of rows) {
      const btn=document.createElement('button')
      btn.type='button'
      btn.setAttribute('aria-pressed',String(k===i))
      const value=n=>n===null?'—':fmt(n,pct)
      btn.innerHTML='<b>'+cat+'</b><span>'+value(a)+' → '+value(b)+'</span><strong class="'+(delta>0?'ep-up':delta<0?'ep-down':'')+'">'+(delta===null?'비교 불가':signed(delta,pct))+'</strong>'
      btn.onclick=()=>{$('category').value=i;draw();$('caption').scrollIntoView({block:'start'})}
      $('comparison').append(btn)
    }
  }
  const match=(d,i,field)=>d[4][i] && (!field||d[4][i][field-1])
  function rank(reset=false) {
    const firm=f(), field=$('field').selectedIndex, months=+$('months').value
    const sample=docs.filter(d=>d[2]>=(months===12?2026:2025) && (firm<0||d[1]===firm))
    const sorted=terms.map(([word,,why],i)=>({word,why,i,found:sample.filter(d=>match(d,i,field))})).sort((a,b)=>b.found.length-a.found.length)
    const sel=reset?sorted[0].i:Number($('focus').value)
    $('focus').innerHTML=sorted.map(t=>option(t.word+' · '+t.found.length+'건',t.i)).join('')
    $('focus').value=sel
    $('scope').textContent=names(firm)+' · '+(months===12?'2025.12':'2024.12')+'–2026.11 · '+sample.length+'건 중 해당 표현이 한 번 이상 나온 문헌 수다. 그래프의 기술 분류와 독립적으로 검색한다.'+(sample.length<20?' 표본이 작아 순위 해석에 주의한다.':'')
    $('rank').replaceChildren()
    for(const t of sorted.filter(t=>t.found.length).slice(0,6)){
      const b=document.createElement('button')
      b.type='button';b.setAttribute('aria-pressed',String(t.i===sel))
      b.innerHTML='<span>'+t.word+'</span><b>'+t.found.length+'건</b>'
      b.onclick=()=>{$('focus').value=t.i;rank()}
      $('rank').append(b)
    }
    const t=sorted.find(t=>t.i===sel)
    const parts=[2025,2026].map(y=>{const r=subset(firm,y),n=r.filter(d=>match(d,sel,field)).length;return period(y)+'  '+(r.length?n+'/'+r.length+'건 ('+share(n,r.length)+')':'표본 없음')})
    const entries=t.found.slice().sort((x,y)=>y[0].localeCompare(x[0])).map(d=>{
      const [a,c]=d[4][sel]
      return '<li>'+labels[d[1]]+' · '+link(d[0])+'<br><small>'+[a&&field!==2?'초록 “'+a+'”':'',c&&field!==1?'청구항 “'+c+'”':''].filter(Boolean).join(' · ')+'</small></li>'
    })
    $('evidence').innerHTML='<b>'+t.word+' · '+t.found.length+'건 ('+share(t.found.length,sample.length)+')</b><p>'+t.why+'</p><small>전년 비교　'+parts.join(' → ')+'</small>'+
      (entries.length?'<details><summary>일치한 표현과 공개번호 '+entries.length+'건</summary><ul>'+entries.join('')+'</ul></details>':'<p>해당 표현이 없다. 다른 표현, 다른 공개일, 다른 국가에서 확인할 수 있다.</p>')
  }
  const cases=[
    ['SDC · COE','컬러필터 20건 중 봉지 표현도 함께 나온 문헌은 8건이다. 청구항 1에서 봉지층과 블랙 매트릭스 위의 필터를 확인한다. 외광 반사와 투과 손실을 비교한다.','EP4531530A2'],
    ['LGD · 광학 렌즈','광추출·렌즈 표현 3건. 렌즈가 빛을 어떤 각도로 보내는지 확인하고 정면 휘도와 측면 색 변화를 함께 측정한다.','EP4753419A1'],
    ['BOE · UDC','화소 회로가 33건이다. 광투과 표현 3건, 카메라 표현 0건만으로 UDC가 주력이라고 말하기 어렵다. 별도 미국 문헌에서 카메라 입사광과 표시 영역의 관계를 본다.','US20240260345A1'],
    ['CSOT · 잉크젯 OLED','EP 11건에서 잉크젯 표현은 0건이다. 별도 미국 문헌에서는 댐과 홈으로 잉크가 머무를 영역을 정한다. 인쇄 위치와 건조 후 두께 균일도가 과제다.','US20240057389A1'],
    ['Visionox · 무마스크 패터닝','EP 4건에서 무마스크·격리벽 표현은 0건이다. 미국 문헌의 격리 구조와 개구를 따라 증착층을 나누는 원리를 살핀다. ViP 양산 여부는 별도로 확인한다.','US20260334053A1'],
    ['Tianma · 픽셀 구동','화소 회로 9건. 구동 트랜지스터와 회로 열을 어떻게 배치하는지 보고 저계조 균일도에 미칠 영향을 질문한다.','EP4819810A1'],
    ['Apple · 픽셀 메모리','회로에 영상 데이터를 비트 단위로 저장하는 사례다. 데이터 갱신 방식이 구동 전력에 미치는 영향을 비교한다.','EP4752884A2']
  ]
  $('cases').innerHTML=cases.map(([title,why,id],i)=>{
    const rows=docs.filter(d=>d[1]===i && d[2]>=2025)
    const top=cats.slice(0,-1).map((name,k)=>[name,count(rows,k)]).sort((x,y)=>y[1]-x[1])
    return '<article><div><b>'+labels[i]+' · '+rows.length+'건</b><br>'+top.slice(0,2).map(([name,n])=>name+' '+n+'건').join('<br>')+(rows.length<20?'<br><small>소표본 · 집중도 판단 유보</small>':'')+'</div><div><b>'+title+'</b><p>'+why+'</p><small>'+(id.startsWith('EP')?'표본 내':'표본 밖')+' · '+link(id)+'</small></div></article>'
  }).join('')
  $('rules').innerHTML=terms.map(([name,p])=>'<p>'+name+' <code>'+p+'</code></p>').join('')
  $('download').onclick=()=>{
    const lines=[['공개번호','회사','구간 종료 연도','초록 일치','청구항 일치','원문']]
    for (const [id,i,y,,hits] of docs.filter(d=>d[2]>=2025)) {
      const values=j=>Object.entries(hits).filter(([,m])=>m[j]).map(([k,m])=>terms[k][0]+'='+m[j]).join(' | ')
      lines.push([id,companies[i],y,values(0),values(1),'https://patents.google.com/patent/'+id+'/en'])
    }
    const url=URL.createObjectURL(new Blob(['\ufeff'+lines.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
    const a=document.createElement('a');a.href=url;a.download='ep-keywords-202412-202611.csv';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  for (const id of ['firm','company']) $(id).onchange=()=>{
    $('firm').value=$('company').value=$(id).value;draw();rank(true)
  }
  $('category').value=3
  $('category').onchange=$('unit').onchange=draw
  $('field').onchange=$('months').onchange=()=>rank(true)
  $('focus').onchange=()=>rank()
  draw();rank(true)
})()
