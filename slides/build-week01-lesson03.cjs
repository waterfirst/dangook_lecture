const pptxgen = require('pptxgenjs');
const fs = require('fs');
const path = require('path');
const p = new pptxgen();
p.layout='LAYOUT_WIDE'; p.title='03 색역과 양산 근거'; p.lang='ko-KR';
const F='Noto Sans CJK KR', ink='162744', pale='F5F7FB', gray='4C5A71', navy='163B72', blue='387AD9', teal='087F76', orange='BB5B28';
const txt=(s,t,x,y,w,h,o={})=>s.addText(t,{x,y,w,h,fontFace:F,fontSize:19,margin:0,color:ink,breakLine:false, valign:'mid',...o});
const box=(s,x,y,w,h,c)=>s.addShape(p.ShapeType.rect,{x,y,w,h,line:{transparency:100},fill:{color:c}});
function page(n,title,kicker,time,src){
 const s=p.addSlide(); s.background={color:pale};
 box(s,.62,.42,.11,.33,teal); txt(s,'DISPLAY LAB   /   03   /   '+kicker,.85,.40,10,.36,{fontSize:12,bold:true,color:teal});
 txt(s,title,.62,1.03,12.1,.74,{fontSize:33,bold:true});
 box(s,.62,6.94,12.05,.017,'CBD5E6'); txt(s,src,.62,7,10.45,.25,{fontSize:10,color:gray});
 txt(s,time+'   /   '+String(n).padStart(2,'0'),10.8,7,1.87,.25,{fontSize:9,color:gray,align:'right'}); return s;
}
function card(s,x,y,w,h,label,body,c=navy){
 box(s,x,y,w,h,'FFFFFF'); box(s,x,y,.06,h,c); txt(s,label,x+.26,y+.20,w-.52,.41,{fontSize:18,bold:true,color:c});
 txt(s,body,x+.26,y+.85,w-.52,h-1.02,{fontSize:17,valign:'top'});
}
function take(s,t){box(s,.62,6.22,12.05,.49,'E6EFFA'); txt(s,t,.84,6.29,11.6,.31,{fontSize:14,bold:true,color:navy});}

let s=page(1,'130%라고 하면, 기준 색을 다 내는 걸까?','OPENING','00:00–02:30','3차시 | SID 전시 숫자와 생산 근거 읽기');
txt(s,'130%',.74,2.02,6.1,2.71,{fontSize:121,bold:true,color:navy});
card(s,7.05,2.28,5.60,2.39,'오늘의 판단','색역: 무엇을 어떻게 잰 숫자인가?\n생산: 어느 제품·라인·시점의 근거인가?',teal);
take(s,'오늘의 제출물: 확인한 근거 한 줄 + 다음 검증 질문 한 줄');

s=page(2,'전시 수상은 성능 순위표가 아니다','SOURCE CHECK','02:30–06:00','SID People’s Choice 2026 · BOE America, 2026-05-08');
card(s,.63,2.10,5.85,3.42,'LCD 부문 | BOE','UB Cell 5.0 RGBX Ultra\n85인치 · RGBC 패널 + RGBC 백라이트\n기업 발표: BT.2020 대비 130%');
card(s,6.76,2.10,5.89,3.42,'OLED 부문 | Visionox','Super ViP\n다른 기술 부문의 수상 목록\n이 목록으로 수율·출하량은 모름',teal);
take(s,'원문 확인 35초: 130%가 2D 면적, 3D 부피, 기준 포함률 중 무엇인가?');

s=page(3,'면적비 130%와 포함률 90%는 함께 가능하다','WORKED EXAMPLE','06:00–10:30','가상 도형: 1칸 = 교육용 면적 단위. 실제 색도나 제품 실측 아님');
const cell=.265, xx=1.0, yy=2.63;
for(let j=0;j<10;j++)for(let i=0;i<14;i++)box(s,xx+i*(cell+.025),yy+j*(cell+.025),cell,cell,i===0?'82B6F4':i<=9?'AC9DE3':'F4B677');
txt(s,'기준만 10  ·  교집합 90  ·  후보만 40 (칸)',.9,5.63,5.03,.39,{fontSize:13,color:gray});
card(s,5.76,2.05,6.88,1.77,'면적비: |B| / |A|','130 / 100 = 130%',navy);
card(s,5.76,4.01,6.88,1.77,'기준 포함률: |A∩B| / |A|','90 / 100 = 90%',teal);
take(s,'계산 90초: 기준에서 빠진 색의 면적은 10칸. 후보의 큰 면적이 이를 보장하지 않는다.');

s=page(4,'실측에서도 두 지표가 같은 방향으로 움직이지 않았다','DATA','10:30–13:00','Nakano 외, SID 2025 P-96 표 1 · 별도 OLED 시료, 암실, Adobe RGB 기준');
const dat=fs.readFileSync(path.join(__dirname,'../docs/week01/lesson03-figures-data.csv'),'utf8').split(/\r?\n/).filter(l=>l.startsWith('angle,')).map(l=>l.split(','));
const x0=1.72, y0=5.5, ht=2.65, w=5.66;
for(let n=0;n<=120;n+=30){const y=y0-n/120*ht;box(s,x0,y,w,.015,'D3DCEB');txt(s,String(n),1.04,y-.13,.55,.25,{fontSize:11,align:'right'});}
txt(s,'%',1.37,2.46,.3,.25,{fontSize:11});
for(let i=0;i<dat.length;i++){const x=2.18+i*2.56; [Number(dat[i][6]),Number(dat[i][7])].forEach((v,j)=>{const y=y0-v/120*ht;const bx=x+j*.78;box(s,bx,y,.68,y0-y,j?teal:blue);txt(s,String(v),bx-.02,y-.28,.72,.24,{fontSize:13,bold:true,align:'center'});});txt(s,dat[i][2]+'°',x,5.58,1.46,.26,{fontSize:14,align:'center'});}
txt(s,'■ 면적비',1.96,2.29,1.8,.34,{color:blue,fontSize:13,bold:true});txt(s,'■ 기준 포함률',3.92,2.29,2.05,.34,{color:teal,fontSize:13,bold:true});
card(s,7.77,2.2,4.87,3.54,'면적비 −1%p / 포함률 +4%p','같은 시료에서 시야각만 비교\nBOE 제품 시험이 아님\nBT.2020 기준이 아님',teal);
take(s,'재시험 요청: 기준 색역, 좌표계, 산식, 휘도·백색점, 측정각을 명시.');

s=page(5,'G6 공급과 G8.6 장비 반입은 다른 근거다','PRODUCTION EVIDENCE','13:00–16:30','Visionox 2026-04-15 회사 발표 · 2026-11-05 투자자 문답 5번');
card(s,.63,2.10,5.85,3.50,'허페이 G6 | 특정 제품','회사 발표: Honor 웨어러블에\nViP 소자를 공급했다.\n범위: 그 라인과 고객 용도.');
card(s,6.76,2.10,5.89,3.50,'허페이 G8.6 | 새 라인','투자자 문답: 해당 시점에\n장비 반입 진행 중.\n실제 양산 수율은 확인되지 않음.',teal);
take(s,'설계 생산능력 ≠ 양품 생산 실적. 고객 공급 ≠ 다른 라인의 검증 완료.');

s=page(6,'“수율 92%”라고만 쓰면 무엇을 센 걸까?','CLASS EXERCISE','16:30–20:30','교육용 가상 수치. 기업의 출하 실적 또는 합격 규격 아님');
card(s,.63,2.10,5.85,3.40,'가상 패널 수율','합격 패널 92 / 검사 패널 100\n= 92%\n기판 중앙·네 모서리를 포함');
card(s,6.76,2.10,5.89,3.40,'가상 기판 합격률','전 패널 합격 기판 14 / 검사 기판 20\n= 70%\n복수 기판과 독립 로트를 구분',teal);
take(s,'2분: 정렬 오차(µm)나 휘도 변동(%)을 무엇으로, 어디서, 몇 번 측정할까?');

s=page(7,'90초 품질 회의: 확인, 한계, 다음 시험','PRACTICE','20:30–23:30','60초 준비 → 90초 발표 → 30초 자기 확인');
card(s,.63,2.20,3.84,3.18,'01  확인','제품·라인·날짜 범위를\n붙여 자료 한 가지를 말하기',navy);
card(s,4.73,2.20,3.84,3.18,'02  한계','없는 근거를 표시하되\n불가능하다고 단정하지 않기',orange);
card(s,8.82,2.20,3.83,3.18,'03  시험','측정할 변수와 조건,\n판정 단위 또는 분모 말하기',teal);
take(s,'예시: 동일 색 공간에서 정면·45°의 면적비와 기준 포함률을 다시 요청한다.');

s=page(8,'마지막 두 문장: 근거가 부족한 곳은?','EXIT TICKET','23:30–25:00','활동지 4문항 · 교사용 답안과 10점 채점표');
card(s,.63,2.10,5.85,3.50,'“130%면 기준 색을 다 덮는다.”','같은 좌표계의 기준 포함률을\n확인해야 한다.');
card(s,6.76,2.10,5.89,3.50,'“G6 공급으로 G8.6도 검증됐다.”','해당 라인·제품·판정 단위의\n독립적인 생산 근거가 필요하다.',teal);
take(s,'외울 것은 숫자가 아니라 질문이다: 무슨 시험인가? 어느 라인인가?');
p.writeFile({fileName:path.join(__dirname,'week01-lesson03.pptx')}).catch(e=>{console.error(e);process.exitCode=1});
