// Local Plotly Basic. Calculations stay in the teaching models embedded in the two pages.
const LessonPlot = (() => {
  const byId = id => document.getElementById(id)
  const blue = '#475569', purple = '#6d28d9', teal = '#0f766e'
  const finite = xs => xs.map(x => Number.isFinite(x) ? x : null)
  function box(id, title) {
    return '<section class="chart-box"><h3>'+title+'</h3><div id="'+id+'" role="img" aria-label="'+title+'"></div></section>'
  }
  function draw(id, traces, layout) {
    const host = byId(id)
    if (!window.Plotly) {
      host.textContent = '차트를 열려면 sim 폴더와 vendor 폴더를 함께 저장하세요.'
      return
    }
    Plotly.react(host, traces, {
      autosize:true, height:270, margin:{l:54,r:22,t:25,b:55},
      font:{family:'Malgun Gothic, sans-serif',size:12,color:'#334155'},
      hovermode:'closest', showlegend:false, dragmode:false,
      legend:{orientation:'h', y:1.04, yanchor:'bottom',font:{size:11}},
      ...layout
    }, {displayModeBar:false,responsive:true,scrollZoom:false})
  }
  function guide(value) {
    return {type:'line',xref:'paper',x0:0,x1:1,y0:value,y1:value,line:{color:'#b45309',dash:'dash',width:1.5}}
  }
  function bars(id, x, y, colors, unit='', threshold=null) {
    const vals = finite(y), max = Math.max(...vals, threshold || 0)
    draw(id, [{
      type:'bar',x,y:vals,marker:{color:colors},
      text:vals.map(v=>v==null?'':v.toFixed(unit==='%'&&threshold!==5?1:2)+unit),
      textposition:'outside',cliponaxis:false,hovertemplate:'%{x} · %{text}<extra></extra>'
    }], {
      bargap:0.34, margin:{l:46,r:15,t:16,b:55},
      xaxis:{fixedrange:true,tickfont:{size:11},automargin:true},
      yaxis:{fixedrange:true,range:[0,max ? max*1.25 : 1],gridcolor:'#e2e8f0',tickformat:'~s'},
      shapes:max&&threshold?[guide(threshold)]:[],
      annotations:max?[]:[{xref:'paper',yref:'paper',x:0.5,y:0.5,text:'분모가 0이므로 계산 불가',showarrow:false}]
    })
  }
  function line(name,x,y,color,dash='solid') {
    return {type:'scatter',mode:'lines',name,x,y:finite(y),line:{color,width:2.6,dash},hovertemplate:'%{x} · %{y:.3g}<extra>'+name+'</extra>'}
  }
  function optics(res, model) {
    const {stacks,q}=res
    const labels=stacks.map(s=>model.STACK_META[s.key].short.replace('CoE+MLA','CoE+<br>MLA'))
    const colors=stacks.map(s=>model.STACK_META[s.key].color)
    if (!byId('powerPlot')) {
      byId('barCharts').innerHTML=box('gainPlot','광학 추출 지수 (%)')+box('powerPlot','상대 소비전력 (%)')+box('acrPlot','외광 대비비 ACR · 점선 10')
    }
    bars('gainPlot',labels,stacks.map(s=>s.etaRelPct),colors,'%')
    bars('powerPlot',labels,stacks.map(s=>s.powerRelPct),colors,'%')
    bars('acrPlot',labels,stacks.map(s=>s.acr),colors,'',q.ACR_MIN)
    const x=Array.from({length:151},(_,i)=>Math.pow(20000,i/150))
    const curve=r=>x.map(lux=>model.acrAtLux(q.L_target,r/100,lux,q.L_black))
    const shapes=[guide(q.ACR_MIN)]
    if(q.E_amb>0) shapes.push({type:'line',yref:'paper',y0:0,y1:1,x0:q.E_amb,x1:q.E_amb,line:{color:'#334155',width:1,dash:'dot'}})
    draw('luxPlot',[line('기준',x,curve(q.R_base),blue),line('CoE',x,curve(q.R_CoE),teal,'dash')],{
      showlegend:true,height:340,margin:{l:62,r:20,t:48,b:58},shapes,
      xaxis:{type:'log',title:{text:'주변 조도 (lx)'},fixedrange:true,dtick:1},
      yaxis:{type:'log',fixedrange:true,dtick:1,automargin:true,gridcolor:'#e2e8f0'}
    })
  }
  function angles(res, model) {
    const c=model.sampleCurve(res.q,1)
    function curve(id,a,b,ratio) {
      const lim = !a.some(Number.isFinite)
      draw(id,[line('기준',c.thetas,a,blue),line(res.q.fmpOn?'FMP ON':'FMP OFF',c.thetas,b,purple,'dash')],{
        showlegend:true,height:318,margin:{l:55,r:22,t:50,b:57},
        xaxis:{title:{text:'시야각 (°)'},range:[0,80],dtick:20,fixedrange:true},
        yaxis:{type:ratio?'log':'linear',fixedrange:true,automargin:true,gridcolor:'#e2e8f0',...(ratio?{}:{range:[0,105]})},
        shapes:ratio&&!lim?[guide(res.q.CR_GUIDE)]:[],
        annotations:lim?[{xref:'paper',yref:'paper',x:.5,y:.5,text:'분모가 0이므로 계산 불가',showarrow:false}]:[]
      })
    }
    curve('brightnessPlot',c.baseNormPct,c.fmpNormPct,false)
    curve('contrastPlot',c.crBase,c.crFmp,true)
  }
  function practice(lp) {
    const labels=lp.leaks.map((v,i)=>'반복 '+(i+1)+'<br>'+v+' nit').concat('평균')
    bars('repeatPlot',labels,lp.rates.concat(lp.meanPct),[teal,'#b91c1c','#b91c1c',purple],'%',5)
  }
  return {box,optics,angles,practice}
})()
