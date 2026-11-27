/* Original educational diagrams. Run with pptxgenjs installed. */
const pptxgen = require('pptxgenjs');
const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.lang = 'ko-KR';
pptx.title = '최대 밝기와 측정 조건 | 차세대 디스플레이 2차시';
pptx.author = '차세대 디스플레이 강의 기획';
const F='Noto Sans CJK KR', S=pptx.ShapeType;
const c={bg:'F6F8F5',navy:'102B34',muted:'425C64',teal:'007B6E',pale:'DCF2EB',ochre:'955418',cream:'F9EBD9',line:'D6E1DE',white:'FFFFFF'};
const tx=(g,t,x,y,w,h,o={})=>g.addText(t,{x,y,w,h,fontFace:F,fontSize:20,color:c.navy,margin:0,breakLine:false,valign:'mid',...o});
const box=(g,x,y,w,h,color=c.white)=>g.addShape(S.roundRect,{x,y,w,h,rectRadius:.14,line:{color,transparency:100},fill:{color},radius:.15});
const rule=(g,x1,y1,x2,y2,color=c.line,arrow=false)=>g.addShape(S.line,{x:x1,y:y1,w:x2-x1,h:y2-y1,line:{color,width:arrow?2.8:1,endArrowType:arrow?'triangle':undefined}});
let page=0;
function slide(t,sub,time){
 const g=pptx.addSlide(); g.background={color:c.bg};page++;
 tx(g,'차세대 디스플레이 기업분석  /  1주차 · 2차시',.72,.35,9,.25,{fontSize:11,bold:true,color:c.teal});
 tx(g,time,10.4,.35,2.2,.25,{fontSize:11,color:c.muted,align:'right'});
 tx(g,t,.72,.84,12, .68,{fontSize:34,bold:true});
 tx(g,sub,.76,1.72,11.9,.44,{fontSize:16,color:c.muted});
 rule(g,.72,6.93,12.60,6.93);
 tx(g,'공개 근거와 수업용 가상 수치를 구분합니다.',.74,7.02,11,.21,{fontSize:9,color:c.muted});
 tx(g,('0'+page).slice(-2),12.04,7.0,.55,.25,{fontSize:10,color:c.teal,align:'right'});
 return g;
}
const card=(g,x,y,w,k,hint,fill=c.white)=>{
 box(g,x,y,w,2.06,fill);
 tx(g,k,x+.28,y+.20,w-.56,.48,{fontSize:24,bold:true});
 tx(g,hint,x+.28,y+.86,w-.56,.85,{fontSize:17,color:c.muted});
};
const source=(g,title,url)=>tx(g,title,.76,6.64,11.8,.24,{fontSize:10,color:c.teal,hyperlink:{url}});
const fs=require('fs'), path=require('path');
const data=fs.readFileSync(path.join(__dirname,'../docs/week01/lesson02-figures-data.csv'),'utf8').trim().split('\n').slice(1).map(s=>s.split(',')).map(([status,id,a,t,v])=>({status,id,a:+a,t:+t,v:+v}));
const luminance=(id,a,t)=>data.find(z=>z.id===id&&z.a===a&&z.t===t).v;
const notes=(s,t)=>s.addNotes(t);
const label=(s,t,x=.82,y=6.22,w=11.6)=>tx(s,t,x,y,w,.35,{fontSize:15,color:c.teal,bold:true});
const samsung='https://global.samsungdisplay.com/31450?type=main', lg='https://www.lgcorp.com/media/release/30134', kelley='https://doi.org/10.1002/j.2637-496X.2013.tb00662.x';
{
const s=slide('3,000 nit vs 1,200 nit','둘 다 최대 밝기다. 그런데 같은 질문에 답했을까?','00:00–03:00');
card(s,.82,2.52,5.55,'스마트폰','역광 장면 속 작은 하이라이트',c.pale);
card(s,6.82,2.52,5.55,'차량 디스플레이','햇빛 아래 오래 켜진 넓은 지도',c.cream);
label(s,'질문: 어떤 용도, 어떤 장면에 쓸 후보를 고르는가?');
notes(s,'20초 정지: 화면을 오래 볼 일과 짧게 볼 일을 구별한다. 두 장면은 설명용이다.');
}
{
const s=slide('회사 발표가 알려주는 것','SID Display Week 2026 공개 수치 · 1 nit = 1 cd/m²','03:00–06:30');
card(s,.82,2.50,5.55,'최대 3,000 nit','삼성디스플레이\n스마트폰 광색역 OLED · HBM',c.pale);
card(s,6.82,2.50,5.55,'최대 1,200 nit','LG디스플레이\n차량용 3세대 탠덤 OLED',c.cream);
tx(s,'백색 창의 면적, 측정 시점, 온도: 두 사례에서 같은 조건인지 확인되지 않음',.9,5.28,11.5,.58,{fontSize:19,bold:true});
tx(s,'삼성디스플레이 원문',.9,6.48,3.5,.24,{fontSize:11,color:c.teal,hyperlink:{url:samsung}});
tx(s,'LG 원문',6.92,6.48,3.5,.24,{fontSize:11,color:c.teal,hyperlink:{url:lg}});
notes(s,'40초 원문 확인. 1,200 nit 문장에 이어지는 상온 설명은 수명 주장이다. 휘도 시험 조건으로 옮기지 않는다. 발표 시점 계획과 현재 양산은 구분한다.');
}
{
const s=slide('휘도계는 흰 창의 중심을 본다','백색 창 면적은 화면 전체 면적에 대한 비율이다.','06:30–09:30');
for(const [i,a] of [.05,1].entries()){
 const x=1.17+i*6.05,y=2.63,w=4.85,h=2.53,k=Math.sqrt(a);
 s.addShape(S.rect,{x,y,w,h,line:{color:c.navy,width:1.8},fill:{color:c.navy}});
 s.addShape(S.rect,{x:x+w*(1-k)/2,y:y+h*(1-k)/2,w:w*k,h:h*k,line:{color:c.navy,width:1},fill:{color:c.white}});
 s.addShape(S.ellipse,{x:x+w/2-.085,y:y+h/2-.085,w:.17,h:.17,line:{color:c.teal},fill:{color:c.teal}});
 tx(s,a===1?'100% 백색':'5% 백색 창',x,5.3,w,.4,{align:'center',bold:true,fontSize:18});
}
label(s,'입력 평균(APL)과 계측한 휘도(cd/m²)는 다르다. 초록 점 = 계측 위치.');
notes(s,'35초: 백색 10%와 20% 입력 회색 90%의 평균 28%. 창 안에 계측 시야가 들어오는지 설명한다.');
}
{
const s=slide('작은 창과 전체 화면에서 순위가 달라진다','가상 데이터 · 동일 모드, 25°C, 패턴 표시 후 10초','09:30–13:30');
const xl=1.65,yl=5.59,ww=7.8,hh=2.88,xx=a=>xl+a/100*ww, yy=v=>yl-v/2000*hh;
tx(s,'창 중심 휘도 (cd/m²)',1.0,2.17,5,.27,{fontSize:13,bold:true});
[0,500,1000,1500,2000].forEach(v=>{rule(s,xl,yy(v),xl+ww,yy(v));tx(s,''+v,.91,yy(v)-.12,.60,.24,{fontSize:10,align:'right'});});
[5,10,25,50,100].forEach(v=>tx(s,''+v,xx(v)-.22,5.67,.44,.22,{fontSize:10,align:'center'}));
tx(s,'백색 창 면적 (%)',4.0,6.0,3.8,.28,{fontSize:12,align:'center'});
for(const [id,color] of [['A',c.teal],['B',c.ochre]]){
 const pts=data.filter(z=>z.id===id&&z.t===10);
 pts.forEach((p,i)=>{
  if(i){const q=pts[i-1];s.addShape(S.line,{x:xx(q.a),y:Math.min(yy(q.v),yy(p.v)),w:xx(p.a)-xx(q.a),h:Math.abs(yy(q.v)-yy(p.v)),flipV:yy(p.v)<yy(q.v),line:{color,width:2.5}});}
  s.addShape(S.ellipse,{x:xx(p.a)-.06,y:yy(p.v)-.06,w:.12,h:.12,line:{color},fill:{color}});
 });
 tx(s,'후보 '+id,10.0,id==='A'?2.84:3.24,2.35,.27,{fontSize:15,color,bold:true});
}
tx(s,'25%와 50% 사이\n측정점 순위 역전\n정확한 교차값은 미측정',10.0,3.98,2.55,1.22,{fontSize:15,bold:true});
source(s,'공개 실측 읽기: Kelley (2013), Loading 절과 Fig. 3 · 위 그래프는 별도 제작',kelley);
notes(s,'45초 정지. 점만 관측값으로 취급하고 선을 근거로 정확한 교차점이나 제품 특성을 추정하지 않는다.');
}
{
const s=slide('실습: 면적과 시간의 영향을 분리한다','가상 데이터 · 기준: 100% 백색을 켠 뒤 60초에 400 cd/m² 이상','13:30–18:30');
const rows=[['가상 후보','5%, 10초','100%, 10초','100%, 60초'],...['A','B'].map(id=>[id,luminance(id,5,10),luminance(id,100,10),luminance(id,100,60)])];
rows.forEach((row,i)=>row.forEach((v,j)=>{const x=.94+j*2.92,y=2.57+i*.69;box(s,x,y,2.81,.57,i===0?c.navy:c.white);tx(s,''+v,x,y,2.81,.57,{align:'center',fontSize:i===0?14:20,color:i===0?c.white:c.navy,bold:i===0});}));
tx(s,'표의 값: 중앙 휘도 (cd/m²)',.95,4.68,10,.30,{fontSize:13,color:c.muted});
tx(s,'① 면적 변화 유지율     ② 100% 백색 시간 감소율     ③ 합격 후보',.95,5.22,11.5,.64,{fontSize:21,bold:true});
label(s,'90초 정지 · 분모에 해당하는 조건부터 표시한다.');
notes(s,'이 기준은 수업용이며 실제 고객 기준이 아니다. 90초 후 자주 틀리는 분모를 확인한다.');
}
{
const s=slide('정답: 60초 전체 백색에서는 B','가상 60초 기준 판정 · 다른 조건까지 보장하지 않는다.','13:30–18:30');
card(s,.83,2.52,5.56,'A: 300 cd/m² · 미달','면적 변화 유지율 21.1%\n시간 감소율 21.1%',c.cream);
card(s,6.85,2.52,5.56,'B: 450 cd/m² · 만족','면적 변화 유지율 49.5%\n시간 감소율 13.5%',c.pale);
tx(s,'면적 변화 ≠ 시간 변화. 60초 변화만으로 수명을 판단할 수 없다.',.9,5.24,11.6,.65,{fontSize:21,bold:true});
notes(s,'시간 감소율은 100%에서 10초를 분모로 한다. 면적 변화는 5%에서 10초를 분모로 한다.');
}
{
const s=slide('같은 조건에서 다시 시험한다','품질 시험은 무엇을 바꾸고 무엇을 고정했는지 남긴다.','18:30–22:30');
card(s,.80,2.52,3.82,'① 바꿀 것','백색 창 면적\n5·10·25·50·100%',c.pale);
card(s,4.77,2.52,3.82,'② 고정할 것','모드·온도·주변광\n거리·각도·시야',c.white);
card(s,8.74,2.52,3.82,'③ 읽을 것','10초·60초 휘도\n온도·반복·시료',c.cream);
label(s,'시료별 시험 순서를 교차하고, 초기 열 상태를 맞춘다.');
notes(s,'60초 작성: 변수 1개 및 통제조건 3개. 계측 시야가 가장 작은 창보다 작은지 점검한다.');
}
{
const s=slide('90초 품질 보고','숫자 하나 대신, 측정 조건이 붙은 판단 한 문장을 남긴다.','22:30–25:00');
for(const [i,t] of ['두 공개 수치로 우열을 말할 수 없는 이유','가상 데이터에서 내린 선택과 그 근거','실제품 적용 전 추가할 시험'].entries()){
 const y=2.49+i*1.01;box(s,.88,y,11.6,.80,i===1?c.pale:c.white);tx(s,(i+1)+'.  '+t,1.14,y,11,.80,{fontSize:19,bold:true});
}
label(s,'다음: BOE·Visionox 사례에서도 시연과 양산 근거를 구분한다.');
notes(s,'45초 작성과 45초 발표. 활동지 답안과 함께 끝낸다.');
}
pptx.writeFile({fileName:path.join(__dirname,'week01-lesson02.pptx')});
