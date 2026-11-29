 'use strict';
(()=>{const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function body(s,lesson){
    if(s.kind==='worked'||s.kind==='extension')return `<p class="lead">${esc(s.problem)}</p><details class="case-answer"><summary>풀이와 판단 근거</summary><p>${esc(s.answer)}</p><p>${esc(s.extension)}</p></details>`;
    if(s.angleLab)return '<view-angle-lab></view-angle-lab>';
    if(s.illustration){
      const a=s.illustration;
      const figure=`<figure class="process-illustration"><a href="assets/panels/${esc(a.file)}.webp" target="_blank" rel="noopener" title="원본 그림 크게 보기"><img src="assets/panels/${esc(a.file)}.webp" alt="${esc(a.caption)}"></a><figcaption>${esc(a.caption)} <small>AI 생성 개념도</small></figcaption></figure>`;
      return s.kind==='question'?figure:figure+'<details><summary>세부 자료 보기</summary>'+originalBody(s,lesson)+'</details>';
    }
    return originalBody(s,lesson);
  }
  function originalBody(s,lesson){
    if(s.kind==='visual')return window.renderTeachingVisual(s);
    if(s.kind==='video')return window.renderLectureVideo(s,lesson.number===2?'탠덤 OLED는 여러 발광 유닛을 적층한다. 이 영상은 화면의 동작을 보여 준다. 촬영 영상의 밝기에는 카메라 노출과 재생 화면 설정도 영향을 준다.':'Sensor OLED 시연에서는 손가락 접촉과 화면 표시가 함께 나타난다. 측면에서 정보가 덜 보이는 현상과 센서가 신호를 정확히 읽는 성능은 별개의 평가 항목이다.');
    if(s.kind==='photo')return `<div class="panel-photos ${s.images.length===1?'single':''}">${s.images.map(p=>`<figure class="${/\/(?:patent-|paper-|abstract-|vip-sid25-fig|fmm-three-routes|ai-hud-85-4)/.test(p.src)?'reference-figure':'lecture-photo'}"><a href="${esc(p.src)}" target="_blank" rel="noopener" title="원본 사진 크게 보기"><img src="${esc(p.src)}" alt="${esc(p.year+' · '+p.title)}"></a><figcaption><b>${esc(p.year+' · '+p.title)}</b><span>${esc(p.caption)}</span><a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">자료: ${esc(p.credit)} · 원문 ↗</a></figcaption></figure>`).join('')}</div>`;
    if(s.kind==='cover')return `<p class="lead">${esc(s.lead)}</p><div class="deliverable"><b>오늘의 산출물</b><br>${esc(s.deliverable)}</div>`;
    if(s.kind==='question')return `<p class="lead">${esc(s.lead)}</p><p class="question-box">${esc(s.hint)}</p>`;
    if(s.kind==='columns')return `<div class="columns">${s.columns.map(c=>`<section class="column"><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p><p class="muted">${esc(c[2])}</p></section>`).join('')}</div>`;
    if(s.kind==='table')return `<div class="table-wrap"><table><thead><tr>${s.headers.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(row=>`<tr>${row.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if(s.kind==='exhibit')return `<div class="year-grid"><div class="year-cell">${esc(s.year2025)}</div><div class="year-cell">${esc(s.year2026)}</div></div><p>${esc(s.point)}</p><p class="question-box"><b>질문</b> ${esc(s.question)}</p><p class="limit">${esc(s.limit)}</p>`;
    if(s.kind==='research')return `<p class="meta">${esc(s.meta)}</p><div class="research-layout"><div><h3>연구 문제</h3><p>${esc(s.problem)}</p></div><div><h3>접근·발표 내용</h3><p>${esc(s.method)}</p></div></div><p class="limit">${esc(s.finding)}</p><p class="question-box"><b>질문</b> ${esc(s.question)}</p>`;
    if(s.kind==='activity')return `<p>${esc(lesson.student.example)}</p>`;
    if(s.kind==='summary')return `<ul class="summary-list">${s.points.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
    if(s.kind==='quiz')return `<p class="quiz-instruction">O 또는 X를 판단하고 근거를 말해 보세요.</p><details class="quiz-disclosure"><summary>정답·해설 확인</summary><p><strong>${esc(s.answer)}</strong> ${esc(s.explanation)}</p></details>`;
    return '';
  }

const short=['차량·모바일 FMP','CoE·렌즈','LTPO','UDC·눈 추적','픽셀·GIP','FMM-less','OLED 특허','제조·연구 AI','생태계·직무'];
let active=0;
function render(){const match=location.hash.match(/lesson-([1-9])/),n=match?Number(match[1]):1;
if(active===n){jump();return;}active=n;const l=COURSE.lessons[n-1],cover=l.slides[0];
document.title=`${n}차시 · ${l.title}`;
document.getElementById('chapters').innerHTML=COURSE.lessons.map(x=>`<a href="#lesson-${x.number}" ${x.number===n?'aria-current="page"':''}>${String(x.number).padStart(2,'0')} ${short[x.number-1]}</a>`).join('');
document.getElementById('lesson').innerHTML=`<header class="lesson-heading"><span class="lesson-number">${String(n).padStart(2,'0')}</span><div><p class="eyebrow">${l.week}주차 · ${n===4?'폴더블과 눈 추적':n===7?'최근 5년 OLED 특허':'SID 2025—2026'} · 강의 노트</p><h1>${esc(cover.title)}</h1></div></header>${window.renderSIDOpening(l)}<div class="student-concepts">${l.student.terms.map(([term,definition])=>`<section><h2>${esc(term)}</h2><p>${esc(definition)}</p></section>`).join('')}</div><p><a href="slides.html#lesson-${n}/slide-1">슬라이드로 보기 →</a></p><label class="reader-extra"><input type="checkbox" id="reader-extra"> 선택 심화도 보기</label><nav class="section-index" aria-label="차시 안 목차">${l.slides.slice(1).map((x,i)=>`<a class="${x.optional?'optional-section':''}" href="#lesson-${n}/slide-${i+2}">${String(i+2).padStart(2,'0')} ${x.optional?'[심화] ':''}${esc(x.kind==='activity'?l.student.title:x.kind==='summary'?'핵심 정리':x.title.replace(/^12:30 · /,''))}</a>`).join('')}</nav><div id="sections">${l.slides.slice(1).map((x,i)=>{const id='scene-'+(i+2);let html=body(x,l).replace(/id="([^"]+)"/g,(_,v)=>`id="${id}-${v}" data-control="${v}"`).replace(/for="([^"]+)"/g,(_,v)=>`for="${id}-${v}"`).replace(/url\(#arrow\)/g,`url(#${id}-arrow)`);return `<section class="lesson-section ${x.optional?'optional-section':''}" id="slide-${i+2}"><header><span>${String(i+2).padStart(2,'0')}</span><h2>${esc(x.kind==='activity'?l.student.title:x.kind==='summary'?'핵심 정리':x.title.replace(/^12:30 · /,''))}</h2></header><div class="section-grid"><div class="content-panel" id="${id}">${html}</div><aside><details><summary>출처 확인</summary><ul>${x.sources.map(z=>`<li><a href="${esc(z.url)}" target="_blank" rel="noopener">${esc(z.title)}</a></li>`).join('')}</ul></details></aside></div></section>`;}).join('')}</div><footer class="lesson-end"><p>${n}차시 끝 · 25분</p>${n<9?`<a href="#lesson-${n+1}">다음 차시: ${esc(COURSE.lessons[n].title)} →</a>`:'<a href="#lesson-1">첫 차시로 돌아가기 →</a> · <a href="glass-core.html">부록 · 유리 코어 패키징 →</a>'}</footer>`;
l.slides.slice(1).forEach((x,i)=>{const root=document.getElementById('scene-'+(i+2));if(x.kind==='visual')window.bindTeachingVisual(root);if(x.kind==='video')window.bindLectureVideo(x,root);});
const root=document.getElementById('lesson'),extra=document.getElementById('reader-extra');root.classList.remove('show-extra');extra.onchange=()=>root.classList.toggle('show-extra',extra.checked);window.scrollTo(0,0);jump();}
function jump(){const m=location.hash.match(/slide-(\d+)/);if(m){const s=document.getElementById('slide-'+m[1]);if(s?.classList.contains('optional-section')){document.getElementById('reader-extra').checked=true;document.getElementById('lesson').classList.add('show-extra');}s?.scrollIntoView();}}
window.addEventListener('hashchange',render);window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;document.getElementById('reading-progress').style.width=(max?scrollY/max*100:0)+'%';},{passive:true});document.getElementById('top').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});render();})();
