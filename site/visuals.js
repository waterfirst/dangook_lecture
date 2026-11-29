'use strict';
(()=>{const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.renderSupplement = item => {
  if (!item) return '';
  const video = item.video ? `<video controls playsinline preload="none" style="width:100%;max-width:640px;max-height:36vh;display:block" aria-label="${e(item.title)}" src="${e(item.video)}"></video>` : '';
  return `<details class="education-supplement"><summary>선택 학습 · ${e(item.title)}</summary>${video}<p>${e(item.caption)}</p><a href="${e(item.url)}" target="_blank" rel="noopener">ScholarBridge 원자료 ↗</a></details>`;
};
window.renderLecturePhotos = images => {
  const figures = images.map(p => {
    const sentences = p.caption.split(/(?<=[.!?])\s+/);
    const intro = sentences.find(line => line.length > 20) || sentences[0];
    const detail = sentences.filter(line => line !== intro).join(' ');
    return `<figure><a href="${e(p.src)}" target="_blank" rel="noopener"><img src="${e(p.src)}" alt="${e(p.title)}"></a><figcaption><strong>${e(intro)}</strong>${detail ? `<details><summary>그림 해설</summary><p>${e(p.caption)}</p></details>` : ''}<small>${e(p.year)} · <a href="${e(p.source)}" target="_blank" rel="noopener">${e(p.credit)}</a></small></figcaption></figure>`;
  });
  return `<div class="evidence-photos ${images.length > 1 ? 'paired' : ''}">${figures.join('')}</div>`;
};

window.renderVisualEvidence = (s, full) => {
  let visual, caption;
  if (s.scene) {
    const p = s.scene;
    caption = p.caption;
    visual = `<a href="${e(p.src)}" target="_blank" rel="noopener"><img src="${e(p.src)}" alt="${e(caption)}"></a><small><a href="${e(p.source)}" target="_blank" rel="noopener">${e(p.credit)}</a></small>`;
  } else {
    caption = s.chart.caption;
    if (s.chart.kind === 'refresh') {
      const bands = [120, 1].map(hz => `<div><b>${hz} Hz</b><div class="refresh-band" aria-label="1초에 ${hz}번 기록">${'<i></i>'.repeat(hz)}</div></div>`).join('');
      visual = `<div class="refresh-diagram">${bands}<small>같은 1초 · 세로선 하나가 데이터 기록 한 번</small></div>`;
    } else {
      visual = '<div class="candidate-chart"><div>약 160만 분자 <b>탐색 공간</b></div><div>40만 개 이상 <b>양자화학 계산</b></div><div>선별 후보 <b>합성·소자 시험</b></div></div><small>Gómez-Bombarelli 외 · 논문의 선별 순서를 재구성한 개념도</small>';
    }
  }
  return `<div class="evidence-scene"><figure>${visual}<figcaption>${e(caption)}</figcaption></figure><details><summary>실험 조건과 자세한 설명</summary>${full}</details></div>`;
};

window.renderSIDOpening = lesson => {
  const {photo, observation, topics} = lesson.opening;
  const links = topics.map(topic => `<li><a href="#lesson-${lesson.number}/slide-${topic.slide}">${e(topic.title)}</a></li>`).join('');
  return `<section class="sid-opening"><figure><a href="${e(photo.src)}" target="_blank" rel="noopener"><img src="${e(photo.src)}" alt="${e(photo.title)}"></a><figcaption>${e(photo.year)} SID · ${e(photo.title)} · <a href="${e(photo.source)}" target="_blank" rel="noopener">${e(photo.credit)}</a></figcaption></figure><div><p>${e(observation)}</p><h2>이번 차시의 주제</h2><ul>${links}</ul></div></section>`;
};
const colors=['#087e80','#dd9a34','#6166b1','#458fa6','#b76b69'];
const text=(x,y,t,size=22,fill='#183b43')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}">${e(t)}</text>`;
const rect=(x,y,w,h,c='#e5f1ee')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${c}"/>`;
const arrow=(x1,y1,x2,y2,c='#087e80')=>`<path d="M${x1},${y1} L${x2},${y2}" stroke="${c}" stroke-width="4" fill="none" marker-end="url(#arrow)"/>`;
const svg=(content,label)=>`<svg class="teaching-svg" viewBox="0 0 1000 330" role="img" aria-label="${e(label)}"><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#087e80"/></marker></defs>${content}</svg>`;
function diagram(s){let c='';
if(s.viz==='scanLab')return '<scan-line-lab></scan-line-lab>';
if(s.viz==='flow')return `<div class="visual-flow">${s.nodes.map((n,i)=>`<div><span class="step-number">0${i+1}</span><h3>${e(n)}</h3><p>${e(s.details[i])}</p></div>`).join('')}</div>`;
if(s.viz==='matrix')return `<div class="table-wrap visual-matrix"><table><thead><tr>${s.headers.map(x=>`<th>${e(x)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(row=>`<tr>${row.map(x=>`<td>${e(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
if(s.viz==='dualview'){c=rect(350,20,300,65,'#153e48')+text(500,61,'同一 패널 / 서로 다른 영상',21,'white')+arrow(420,90,210,210)+arrow(580,90,790,210)+rect(100,215,220,70)+text(210,257,'운전석 · 영상 A')+rect(680,215,220,70,'#f8edda')+text(790,257,'조수석 · 영상 B')+text(500,170,'?',42,'#b77b23')+text(500,207,'중간 위치의 누설·겹침',18)+text(500,315,'개념도 · 실제 광학 구조 및 시야각을 뜻하지 않음',17);}
if(s.viz==='stack'){c=s.layers.map((t,i)=>rect(180,25+i*65,620,55,colors[i])+text(490,61+i*65,t,23,'white')).join('')+arrow(870,270,870,65)+text(900,310,'빛 방향',18)+text(500,320,'단순화한 기능층 · 전극 방향·층수는 제품마다 다름',17);}
if(s.viz==='bars'){c=text(505,325,'휘도 발표값 (nit) · 0 기준',18);for(let i=0;i<=6;i++){let x=200+i*110;c+=`<line x1="${x}" y1="25" x2="${x}" y2="265" stroke="#d3dfdc"/>`+text(x,290,i*100,17);}s.values.forEach((v,i)=>{let y=55+i*110;c+=text(100,y+34,s.labels[i])+rect(200,y,v/s.max*660,55,colors[i])+text(230+v/s.max*660,y+36,v,24);});}
if(s.viz==='architectures'){['LCD','OLED','MicroLED'].forEach((t,i)=>{let x=20+i*330;c+=rect(x,15,310,290)+text(x+155,50,t,28);if(i===0)c+=rect(x+25,205,260,45,'#e8c65f')+text(x+155,235,'백라이트',20)+rect(x+25,130,260,45,'#7cb6c5')+text(x+155,160,'액정·필터',20)+arrow(x+155,125,x+155,70);else{['#d9606d','#55a878','#5382be'].forEach((col,j)=>{c+=rect(x+40+j*80,165,60,65,col)+text(x+70+j*80,206,['R','G','B'][j],22,'white')+arrow(x+70+j*80,155,x+70+j*80,90);});c+=text(x+155,270,i===1?'유기 발광 소자':'무기 LED 소자',21);}});}
if(s.viz==='optics'){c=rect(40,100,190,120,'#183b43')+text(135,150,'패널 화소',24,'white')+text(135,188,'수평 N개',20,'white')+`<ellipse cx="480" cy="160" rx="32" ry="110" fill="#b8deda" stroke="#087e80" stroke-width="3"/>`+text(480,305,'렌즈·광학계',22)+arrow(240,120,800,110)+arrow(240,205,800,210)+`<circle cx="870" cy="160" r="52" fill="#e4c897"/><circle cx="850" cy="160" r="20" fill="#183b43"/>`+text(870,270,'눈 · 시야각 θ',22)+text(500,35,'PPD ≈ N / θ  (단순 균일 배분 가정)',25);}
if(s.viz==='family'){c=rect(360,15,280,65,'#183b43')+text(500,56,'하나의 가상 미국 출원',22,'white')+arrow(450,90,260,160)+arrow(550,90,740,160)+rect(100,170,320,80)+text(260,205,'공개공보 A1',24)+text(260,233,'문헌 ①',18)+rect(580,170,320,80,'#f8edda')+text(740,205,'등록공보 B2',24)+text(740,233,'문헌 ②',18)+text(500,310,'문헌 2건 ≠ 출원 2건 · 관계를 확인한 뒤 집계',24);}
if(s.viz==='pixel'){c=rect(80,235,840,50,'#7b9fab')+text(500,269,'기판·하부 구조 (단순화)',22,'white');[100,390,680].forEach(x=>{c+=rect(x,170,210,55,'#e5bf68')+text(x+105,205,'개구부·발광 영역',18);});[315,605].forEach(x=>{c+=rect(x,135,65,100,'#477e89');});c+=rect(605,70,65,75,'#9569ad')+text(755,95,'스페이서: 높이 역할',20)+text(465,115,'정의막: 영역 구분',20)+text(500,320,'기능 이해를 위한 가상 단면 · 치수/재료/실제 청구항을 나타내지 않음',17);}
if(s.viz==='budget'){let x=40;[20,25,35,10].forEach((v,i)=>{let w=v/90*920;c+=rect(x,90,w-5,120,colors[i])+text(x+w/2,140,['문제','공개 근거','제안 시험','한계'][i],22,'white')+text(x+w/2,180,v+'초',28,'white');x+=w;});c+=text(500,270,'총 90초 · 실측 경험과 앞으로 할 제안을 구분',26);}
if(s.viz==='apl')return `<div class="interactive-layout"><div class="apl-screen"><div class="apl-patch" id="apl-patch"></div></div><div><label for="apl-control">흰 영역 면적 비율 <output id="apl-value">10%</output></label><input id="apl-control" type="range" min="1" max="100" value="10"><p>검정 배경 + 일정한 흰색 패턴의 면적 모델</p><p class="limit">이 모델은 nit·전력·열화를 계산하지 않는다. 실제 휘도는 패널의 구동·전력·열 제어에 따라 달라진다.</p></div></div>`;
if(s.viz==='ppd')return `<div class="interactive-layout"><div class="ppd-result"><output id="ppd-value">40.0</output><span>pixels / degree</span></div><div><label for="pixel-control">가상 수평 화소 수</label><input id="pixel-control" type="number" min="100" max="10000" step="100" value="4000"><label for="fov-control">수평 시야각 <output id="fov-value">100°</output></label><input id="fov-control" type="range" min="40" max="140" value="100"><p class="limit">균일 각도 분배를 가정한 평균값. 렌즈 왜곡·유효 화소·눈 위치·MTF는 반영하지 않는다.</p></div></div>`;
if(s.viz==='defects')return `<div class="interactive-layout"><div class="defect-grid" aria-label="가상 EL 검사 지도">${Array.from({length:48},(_,i)=>`<button class="defect-cell ${[8,19,34].includes(i)?'dim':''}" aria-label="${Math.floor(i/8)+1}행 ${i%8+1}열 선택" aria-pressed="false" data-cell="${i}"></button>`).join('')}</div><div><h3>가상 6 × 8 배열</h3><p id="defect-count">선택한 위치: 0개</p><p>어두운 위치를 표시한 뒤 접촉을 다시 확인한다.</p><p class="limit">실제 패널 측정 데이터가 아닌 교육용 합성 지도다. 검출 위치만으로 공정 원인을 확정하지 않는다.</p></div></div>`;
return svg(c,s.title);}
window.renderTeachingVisual=s=>`<div class="teaching-visual">${diagram(s)}</div><p class="visual-question"><b>관찰 질문</b> ${e(s.question)}</p><p class="visual-note">${e(s.note||'직접 작성한 교육용 개념도 · 특정 제품의 실제 구조·성능 데이터가 아님')}</p>`;
window.bindTeachingVisual=(root=document)=>{const $=id=>root.querySelector(`[data-control="${id}"]`)||root.querySelector(`#${id}`);if($('apl-control')){const update=()=>{let v=Number($('apl-control').value);$('apl-value').textContent=v+'%';$('apl-patch').style.width=Math.sqrt(v/100)*100+'%';$('apl-patch').style.height=Math.sqrt(v/100)*100+'%';};$('apl-control').oninput=update;update();}if($('fov-control')){const update=()=>{let n=Number($('pixel-control').value),f=Number($('fov-control').value);$('fov-value').textContent=f+'°';$('ppd-value').textContent=n>=100&&n<=10000?(n/f).toFixed(1):'—';};$('fov-control').oninput=update;$('pixel-control').oninput=update;update();}root.querySelectorAll('.defect-cell').forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');$('defect-count').textContent='선택한 위치: '+root.querySelectorAll('.defect-cell[aria-pressed="true"]').length+'개';});};
window.renderLectureVideo=(s,studentExplanation)=>`<div class="video-layout"><div class="video-stage local-video"><video controls preload="none" playsinline poster="${e(s.poster)}" aria-label="${e(s.title)}"><source src="${e(s.src)}" type="video/mp4">브라우저가 영상을 지원하지 않습니다. 아래 MP4 링크로 열어 주세요.</video><a href="${e(s.src)}">MP4 파일 열기</a><p class="visual-note">원본 ${Math.floor(s.start/60)}:${String(s.start%60).padStart(2,'0')}–${Math.floor(s.end/60)}:${String(s.end%60).padStart(2,'0')} · ${Math.round(s.duration)}초 발췌 · ${e(s.channel)}</p></div><div class="video-prompts">${studentExplanation?`<h3>영상 해설</h3><p>${e(studentExplanation)}</p>`:`<h3>보기 전</h3><p>${e(s.before)}</p><h3>멈추고 관찰하기</h3><p>${e(s.cue)}</p><h3>본 뒤</h3><p>${e(s.after)}</p>`}<a href="https://www.youtube.com/watch?v=${e(s.id)}&t=${s.start}s" target="_blank" rel="noopener noreferrer">공식 원본 영상 ↗</a><p class="visual-note">로컬 MP4 · 인터넷 없이 재생 · 공식 원본 링크만 인터넷 필요</p></div></div>`;
window.bindLectureVideo=()=>{};
})();

// Illustrative angular profiles, normalized to each mode's on-axis value.
class ViewAngleLab extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<div class="angle-lab"><h3>정면에서 옆자리로 이동하면</h3>
      <label>관찰각 <output class="angle-value"></output>
      <input type="range" min="0" max="75" value="40" step="1"></label>
      <div class="angle-pair">${['일반 모드','보호 모드'].map(mode=>`<figure><div class="angle-display"><strong>잔액<br>₩ 28,000</strong></div><figcaption>${mode} · <output></output></figcaption></figure>`).join('')}</div>
      <small>교육용 가정 · 정면을 100%로 둔 상대 신호. 일반 모드는 cos θ, 보호 모드는 cos⁶ θ를 사용한다. 실제 패널의 차단 각도와 판독률은 별도 측정값이 필요하다.</small></div>`;
    const range = this.querySelector('input');
    const update = () => {
      const angle = Number(range.value);
      this.querySelector('.angle-value').textContent = angle + '°';
      this.querySelectorAll('figure').forEach((figure, index) => {
        const ratio = Math.cos(angle * Math.PI / 180) ** (index === 0 ? 1 : 6);
        figure.querySelector('strong').style.opacity = ratio;
        figure.querySelector('output').textContent = Math.round(100 * ratio) + '%';
      });
    };
    range.addEventListener('input', update);
    update();
  }
}
customElements.define('view-angle-lab', ViewAngleLab);

class ScanLineLab extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<label>구동 모드 <select><option value="1">4K · 240 Hz</option><option value="2">FHD · 480 Hz</option></select></label><div class="table-wrap" aria-live="polite"></div>';
    const select = this.querySelector('select');
    const draw = () => {
      const group = Number(select.value);
      const slots = Array.from({length: 4 / group}, (_, i) => i);
      const rows = [0, 1, 2, 3].map(row => {
        const cells = slots.map(slot => Math.floor(row / group) === slot
          ? '<td style="background:#185a60;color:white">선택</td>' : '<td>대기</td>');
        return '<tr><th scope="row">G' + (row + 1) + '</th>' + cells.join('') + '</tr>';
      });
      this.querySelector('div').innerHTML = '<table><caption>처음 네 행의 게이트 선택 순서</caption><thead><tr><th>행</th>' +
        slots.map(slot => '<th>시간 ' + (slot + 1) + '</th>').join('') +
        '</tr></thead><tbody>' + rows.join('') + '</tbody></table>';
    };
    select.addEventListener('change', draw);
    draw();
  }
}
customElements.define('scan-line-lab', ScanLineLab);
