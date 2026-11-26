/* Original educational diagrams. Run with pptxgenjs installed. */
const pptxgen = require('pptxgenjs');
const pptx = new pptxgen();
pptx.layout = 'LAYOUT_WIDE';
pptx.lang = 'ko-KR';
pptx.title = '같은 패널, 다른 좌석 | 차세대 디스플레이 1차시';
pptx.author = '차세대 디스플레이 강의 기획';
const F='Noto Sans CJK KR', S=pptx.ShapeType;
const c={bg:'F6F8F5',navy:'102B34',muted:'425C64',teal:'007B6E',pale:'DCF2EB',ochre:'955418',cream:'F9EBD9',line:'D6E1DE',white:'FFFFFF'};
const tx=(g,t,x,y,w,h,o={})=>g.addText(t,{x,y,w,h,fontFace:F,fontSize:20,color:c.navy,margin:0,breakLine:false,valign:'mid',...o});
const box=(g,x,y,w,h,color=c.white)=>g.addShape(S.roundRect,{x,y,w,h,rectRadius:.14,line:{color,transparency:100},fill:{color},radius:.15});
const rule=(g,x1,y1,x2,y2,color=c.line,arrow=false)=>g.addShape(S.line,{x:x1,y:y1,w:x2-x1,h:y2-y1,line:{color,width:arrow?2.8:1,endArrowType:arrow?'triangle':undefined}});
let page=0;
function slide(t,sub,time){
 const g=pptx.addSlide(); g.background={color:c.bg};page++;
 tx(g,'차세대 디스플레이 기업분석  /  1주차 · 1차시',.72,.35,9,.25,{fontSize:11,bold:true,color:c.teal});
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
{
 const g=slide('같은 패널, 다른 좌석','운전석에는 지도, 조수석에는 영상. 누구에게 무엇이 보여야 할까?','00:00–03:00');
 box(g,4.52,2.38,4.28,.83,c.navy);tx(g,'하나의 디스플레이',4.52,2.38,4.28,.83,{color:c.white,align:'center',bold:true});
 rule(g,5.63,3.20,3.95,4.09,c.teal,true);
 rule(g,7.70,3.20,9.38,4.09,c.ochre,true);
 card(g,1.29,4.18,4.13,'운전석','지도와 운행 정보',c.pale);
 card(g,7.92,4.18,4.13,'조수석','별도의 승객용 콘텐츠',c.cream);
 tx(g,'개념도 · 실제 차량이나 제품의 설계가 아님',.78,6.49,11,.28,{fontSize:12,color:c.muted});
 g.addNotes('운전자가 조수석의 밝은 영상을 볼 수도 있다는 질문에서 출발한다. 20초 멈춰 관측할 위치를 적게 한다. 자동차 안전 승인 기준을 가정하지 않는다.');
}
{
 const g=slide('듀얼뷰의 물리: 보는 방향을 나눈다','Sharp 공개 예에서는 시차 장벽이 백라이트의 좌·우 방향 성분을 가른다.','03:00–08:00');
 [['백라이트',c.cream],['시차 장벽과 패널',c.white],['좌·우 방향의 다른 내용',c.pale]].forEach(([label,fill],i)=>{const x=.80+4.18*i;box(g,x,3.03,3.31,1.11,fill);tx(g,label,x+.1,3.11,3.11,.86,{fontSize:19,bold:true,align:'center'});});
 rule(g,4.18,3.57,4.83,3.57,c.teal,true);rule(g,8.37,3.57,9.01,3.57,c.teal,true);
 tx(g,'공개된 것은 방향 분리 원리. 좌석·조명별 누설은 별도로 확인해야 한다.',.83,5.1,11.8,.74,{fontSize:22,bold:true});
 source(g,'출처: Sharp · Dual Directional Viewing LCDs','https://global.sharp/products/device/technology/lcd/dual/index.html');
 g.addNotes('블록의 순서를 정리한 자체 도식이다. 실제 광학 구조, 각도 및 보증 성능을 복제한 것이 아니다. 왜 운전석 위치를 정면 한 점으로만 정의할 수 없는지 설명한다.');
}
{
 const g=slide('전시에서 본 것과 검증한 것을 구분한다','자료마다 확인할 수 있는 문장의 범위가 다르다.','08:00–13:00');
 card(g,.80,2.69,3.72,'공식 프로그램','예정된 주제, 발표자, 세션',c.white);
 card(g,4.80,2.69,3.72,'기업 공개자료','설명한 원리와 제품 콘셉트',c.pale);
 card(g,8.80,2.69,3.72,'별도 측정','조건이 기록된 재현 데이터',c.cream);
 tx(g,'발표·시연 기록만으로 모든 좌석에서 잘 보인다고 말하지 않는다.',.84,5.32,11.72,.70,{fontSize:22,bold:true});
 source(g,'출처: SID Display Week 2026 공식 프로그램 · 세션 54.1','https://www.displayweek.org/wp-content/uploads/2026/02/2026-Symposium-Program.pdf');
 g.addNotes('기업의 공개 주장을 원문 요약으로 옮기되, 무조건 맞다고 하거나 반대로 가치 없다고 하지 않는다. 차량에서 필요한 측정 조건을 학생에게 연결한다.');
}
{
 const g=slide('방향 분리의 절충: 넓은 시야와 낮은 누설','관측 위치를 바꾸면서 서로 다른 두 축을 함께 본다.','08:00–13:00');
 const q=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 310"><rect width="660" height="310" rx="22" fill="#DCF2EB"/><path d="M65 80 380 22 332 163Z" fill="#17AA94" opacity=".38"/><path d="M65 169 588 165 550 284Z" fill="#E2A15D" opacity=".38"/><path d="M150 103 330 79M150 160 532 223" stroke="#15333D" stroke-width="5" stroke-dasharray="8 7"/><rect x="47" y="43" width="23" height="166" rx="8" fill="#102B34"/><circle cx="383" cy="67" r="25" fill="#007B6E"/><circle cx="435" cy="111" r="25" fill="#F9EBD9" stroke="#955418" stroke-width="5"/><circle cx="564" cy="218" r="25" fill="#955418"/></svg>`;
 g.addImage({data:'image/svg+xml;base64,'+Buffer.from(q).toString('base64'),x:.77,y:2.40,w:5.95,h:2.80});
 tx(g,'자체 개념도: 기준 시점 ● / 이동 시점 ○',.88,5.28,5.7,.29,{fontSize:13,color:c.muted});
 tx(g,'가상 시야각 스윕 · 누설/의도 (%)',7.02,2.36,5.34,.38,{fontSize:16,bold:true});
 const xl=7.46, yt=3.02, ww=4.59, hh=2.02;
 const xx=a=>xl+(a-(-30))/30*ww, yy=v=>yt+hh-v/10*hh;
 [0,5,10].forEach(v=>{rule(g,xl,yy(v),xl+ww,yy(v));tx(g,String(v),7.03,yy(v)-.13,.32,.25,{fontSize:10,color:c.muted,align:'right'});});
 const arr=[[-30,2],[-20,3],[-10,5],[0,8]];
 arr.forEach(([a,v],i)=>{if(i){const [aa,vv]=arr[i-1]; // Draw upward lines with flipV rather than negative dimensions.
 g.addShape(S.line,{x:xx(aa),y:yy(v),w:xx(a)-xx(aa),h:yy(vv)-yy(v),flipV:true,line:{color:c.teal,width:2.6}});}
 g.addShape(S.ellipse,{x:xx(a)-.054,y:yy(v)-.054,w:.108,h:.108,line:{color:c.teal,transparency:100},fill:{color:c.teal}});
 tx(g,String(a)+'°',xx(a)-.25,5.09,.50,.28,{fontSize:11,color:c.muted,align:'center'});
 });
 tx(g,'각도는 패널 법선 기준의 가상 좌표',7.18,5.48,5.12,.25,{fontSize:10,color:c.muted});
 tx(g,'방향 제한을 강화했을 때: 반대 영상은 덜 보이지만 필요한 영상도 어두워질 수 있다.',.84,5.97,11.85,.48,{fontSize:18,bold:true});
 source(g,'관련 읽을거리: Blankenbach(2026), 전환형 프라이버시 측정 (다른 기술 사례)','https://doi.org/10.1002/jsid.70091');
 g.addNotes('자체 개념도와 시야각 추세는 실습용이다. 마지막 두 좌석 사례는 그래프의 -30도와 0도에 대응하는 가상 조건으로 본다. 개별 점은 법규나 시제품 실측이 아니다.');
}
{
 const g=slide('1분 30초 실습: 위치별 누설을 계산한다','가상 값이며 배경 보정 후 값이다. 두 패턴은 따로 켰다.','13:00–18:00');
 const cols=[4.0,3.5,3.5], x0=.92, y0=2.64;
 const rows=[['운전자 시점','의도 영상 (cd/m²)','반대 영상 누설 (cd/m²)'],['기준 좌석','200','4'],['옆으로 이동','150','12']];
 rows.forEach((row,i)=>{let x=x0;row.forEach((t,j)=>{let y=y0+.70*i;box(g,x,y,cols[j]-.09,.60,i===0?c.navy:c.white);tx(g,t,x+.08,y+.06,cols[j]-.25,.46,{fontSize:i===0?14:19,color:i===0?c.white:c.navy,bold:i===0,align:j?'center':'left'});x+=cols[j];});});
 tx(g,'이 실습의 누설 비율 = 반대 영상 누설 휘도 ÷ 의도 영상 휘도 × 100',.94,5.14,11.82,.56,{fontSize:17,bold:true,color:c.teal});
 tx(g,'Q. 두 비율을 적고, 다시 시험할 때 고정할 조건 두 가지를 고른다.',.94,5.82,11.82,.47,{fontSize:17});
 g.addNotes('활동지 A와 함께 진행한다. 90초 정지 후 학생이 조건을 고르게 한다. 누설 비율 정의는 이 활동의 정의이며 표준 공식이라고 부르지 않는다.');
}
{
 const g=slide('정답: 2%에서 8%로','관측한 차이와 제품 합격 판단은 다른 문장이다.','18:00–21:00');
 const bx=1.12;[['기준 좌석',2,c.teal],['옆으로 이동',8,c.ochre]].forEach(([t,v,color],i)=>{
 const y=2.68+i*1.02;tx(g,t,bx,y,2.48,.53,{fontSize:17});
 box(g,3.6,y,7.4,.52,c.line);box(g,3.6,y,7.4*v/10,.52,color);
 tx(g,v+'%',11.18,y,1.02,.53,{fontSize:21,bold:true,color});
 });
 tx(g,'다음 시험: 주변광·측정 기하를 통제하고 좌석 시점만 바꾼다.',1.12,5.22,11.2,.72,{fontSize:22,bold:true});
 g.addNotes('의도 영상값도 함께 낮아졌으므로 누설 절대값과 상대비율을 같이 본다. 예시에서는 둘 다 바뀌었다. 안전·승인은 별도의 기준과 시험이 필요하다.');
}
{
 const g=slide('오답의 원인: 무엇이 몇 배인가','상대 비율만 적으면 원래 휘도가 어떻게 바뀌었는지 잃는다.','18:00–21:00');
 card(g,.89,2.61,5.55,'절대 누설은 3배','4 → 12 cd/m². 반대 영상만 놓고 본 값.',c.pale);
 card(g,6.89,2.61,5.55,'상대 비율은 4배','2% → 8%. 의도 영상도 200 → 150으로 어두워졌다.',c.cream);
 tx(g,'오답: “8%니까 불합격” → 수업에는 실제 허용 기준과 지각 검증이 없다.',.94,5.23,11.6,.80,{fontSize:21,bold:true});
 g.addNotes('두 값 모두 관측으로 보이지만 가상값이다. 단위와 분모를 병기한다. 과제 평가에선 “절대 누설, 상대 누설, 아직 필요한 승인 근거”가 모두 있는지 확인한다.');
}
{
 const g=slide('내가 써야 할 결론은 두 줄이다','화면을 멈추고 O/X를 푼 다음, 활동지를 제출한다.','21:00–25:00');
 card(g,.89,2.78,5.55,'확인한 사실','같은 패널에서도 가상 측정 위치에 따라 누설이 달랐다.',c.pale);
 card(g,6.88,2.78,5.55,'아직 필요한 근거','주변광, 눈 위치, 콘텐츠 조합, 허용 기준을 기록한 시험.',c.cream);
 tx(g,'O/X: 전시에서 두 영상이 보였으니 모든 좌석에서 내용이 안전하게 분리된다.',.92,5.30,11.8,.79,{fontSize:20,bold:true});
 g.addNotes('정답 X. HTML에 있는 나머지 4문항과 해설을 이어서 사용한다. 다음 영상은 같은 휘도 단위라도 윈도 크기와 측정 시간이 다르면 비교할 수 없는 사례로 연결한다.');
}
pptx.writeFile({fileName:process.argv[2] || __dirname+'/week01-lesson01.pptx'});
