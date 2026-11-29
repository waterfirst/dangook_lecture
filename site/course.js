'use strict';
(() => {
  const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lessons=window.COURSE.lessons; let lessonIndex=0,slideIndex=0,presenterWindow=null,answerShown=false,statusTimeout;
  const phaseTitles=['00:00–03:00 · 문제 열기','03:00–08:00 · 사례·기초','08:00–13:00 · 공개 근거','13:00–18:00 · 실습','18:00–21:00 · 정리','21:00–25:00 · O/X'];
  function phase(lesson,s){if(lesson.number===5&&s.part===2)return '08:00–12:30 · 전반: 검사';if(lesson.number===5&&s.part===3)return '12:30–18:00 · 후반: 검색어';if(lesson.number===8&&s.part===2)return '08:00–12:30 · 전반: 원문 대조';if(lesson.number===8&&s.part===3)return '12:30–18:00 · 후반: 직무 전달';return phaseTitles[s.part];}
  function notify(text){$('status').textContent=text;clearTimeout(statusTimeout);statusTimeout=setTimeout(()=>$('status').textContent='',4000);}
  function current(){return lessons[lessonIndex].slides[slideIndex];}
  function go(l,s){const lesson=lessons[Math.max(0,Math.min(8,l))];const safe=Math.max(0,Math.min(lesson.slides.length-1,s));location.hash=`lesson-${lesson.number}/slide-${safe+1}`;}
  function move(delta){go(lessonIndex,slideIndex+delta);}
  function body(s){
    if(s.kind==='visual')return window.renderTeachingVisual(s);
    if(s.kind==='video')return window.renderLectureVideo(s);
    if(s.kind==='photo')return `<div class="panel-photos ${s.images.length===1?'single':''}">${s.images.map(p=>`<figure><a href="${esc(p.src)}" target="_blank" rel="noopener" title="원본 사진 크게 보기"><img src="${esc(p.src)}" alt="${esc(p.year+' · '+p.title)}"></a><figcaption><b>${esc(p.year+' · '+p.title)}</b><span>${esc(p.caption)}</span><a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">사진: ${esc(p.credit)} · 공식 원문 ↗</a></figcaption></figure>`).join('')}</div>`;
    if(s.kind==='cover')return `<p class="lead">${esc(s.lead)}</p><div class="deliverable"><b>오늘의 산출물</b><br>${esc(s.deliverable)}</div>`;
    if(s.kind==='question')return `<p class="lead">${esc(s.lead)}</p><p class="question-box">${esc(s.hint)}</p>`;
    if(s.kind==='columns')return `<div class="columns">${s.columns.map(c=>`<section class="column"><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p><p class="muted">${esc(c[2])}</p></section>`).join('')}</div>`;
    if(s.kind==='table')return `<div class="table-wrap"><table><thead><tr>${s.headers.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(row=>`<tr>${row.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if(s.kind==='exhibit')return `<div class="year-grid"><div class="year-cell">${esc(s.year2025)}</div><div class="year-cell">${esc(s.year2026)}</div></div><p>${esc(s.point)}</p><p class="question-box"><b>질문</b> ${esc(s.question)}</p><p class="limit">${esc(s.limit)}</p>`;
    if(s.kind==='research')return `<p class="meta">${esc(s.meta)}</p><div class="research-layout"><div><h3>연구 문제</h3><p>${esc(s.problem)}</p></div><div><h3>접근·발표 내용</h3><p>${esc(s.method)}</p></div></div><p class="limit">${esc(s.finding)}</p><p class="question-box"><b>질문</b> ${esc(s.question)}</p>`;
    if(s.kind==='activity')return `<ol class="steps">${s.steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`;
    if(s.kind==='summary')return `<ul class="summary-list">${s.points.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
    if(s.kind==='quiz')return `<div class="quiz-options" aria-label="O 또는 X를 먼저 선택하세요"><span class="quiz-choice">O</span><span class="quiz-choice">X</span></div><button class="answer-button" id="reveal-answer" aria-expanded="false" aria-controls="quiz-answer">정답·해설 공개 · A</button><div class="answer" id="quiz-answer" hidden><b>${esc(s.answer)}</b>${esc(s.explanation)}</div>`;
    return '';
  }
  function showAnswer(){if(current().kind!=='quiz')return;answerShown=!answerShown;$('quiz-answer').hidden=!answerShown;$('reveal-answer').textContent=answerShown?'정답 숨기기 · A':'정답·해설 공개 · A';$('reveal-answer').setAttribute('aria-expanded',String(answerShown));syncPresenter();}
  function syncPresenter(){if(!presenterWindow||presenterWindow.closed)return;const l=lessons[lessonIndex],s=current();presenterWindow.postMessage({type:'lecture-state',lessonNumber:l.number,lessonTitle:l.title,slide:slideIndex+1,total:l.slides.length,title:s.title,phase:phase(l,s),notes:s.notes||l.scripts[s.part].paragraphs,script:l.scripts[s.part],next:l.slides[slideIndex+1]?.title||'차시 끝 · 목록에서 다음 차시를 선택하세요',answer:s.kind==='quiz'?s.answer+' · '+s.explanation:null,answerShown},'*');}
  function render(){const m=location.hash.match(/^#lesson-([1-9])\/slide-(\d+)$/);if(!m){$('home').hidden=false;$('presentation').hidden=true;document.title=COURSE.title+' · 3주 9차시';return;}
    lessonIndex=Number(m[1])-1;const l=lessons[lessonIndex];slideIndex=Math.max(0,Math.min(l.slides.length-1,Number(m[2])-1));const s=current();answerShown=false;
    $('home').hidden=true;$('presentation').hidden=false;$('slide').className=s.kind+'-slide';$('slide').dataset.kind=s.kind;$('slide').dataset.lesson=String(l.number);$('slide').dataset.slide=String(slideIndex+1);
    $('slide').innerHTML=`<div class="slide-kicker">${l.week}주차 · ${l.number}차시${s.kind==='quiz'?' · O/X '+s.number+'/5':''}</div><h1 class="slide-title">${esc(s.title)}</h1><div class="slide-body">${body(s)}</div><div class="slide-foot">${esc(s.evidence||'기존 강의안 기반 · 공개 자료와 수업용 가정 구분')} · 출처는 상단 버튼에서 확인</div>`;
    $('slide').scrollTop=0;$('lesson-label').textContent=l.number+'차시 · '+l.title;$('slide-number').value=slideIndex+1;$('slide-number').max=l.slides.length;$('slide-total').textContent='/ '+l.slides.length;$('phase').textContent=phase(l,s)+' · 구간 전체 시간';$('prev').disabled=slideIndex===0;$('next').disabled=slideIndex===l.slides.length-1;$('progress').style.setProperty('--progress',((slideIndex+1)/l.slides.length*100)+'%');
    if(s.kind==='visual')window.bindTeachingVisual();
    if(s.kind==='video')window.bindLectureVideo(s);
    if(s.kind==='quiz')$('reveal-answer').addEventListener('click',showAnswer);
    document.title=l.number+'차시 · '+s.title;if($('source-dialog').open)$('source-dialog').close();syncPresenter();
  }
  function openSources(){$('dialog-title').textContent='이 화면의 출처';const s=current();$('source-list').innerHTML='<ul>'+s.sources.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a></li>`).join('')+'</ul>'+(s.evidence?`<p><b>확인 범위:</b> ${esc(s.evidence)}</p>`:'');$('source-dialog').showModal();}
  function openPresenter(){presenterWindow=window.open(`presenter.html#lesson-${lessonIndex+1}/slide-${slideIndex+1}`,'dankook-lecture-presenter','width=1180,height=900');if(!presenterWindow){notify('팝업을 허용하면 발표자 창을 열 수 있어요.');return;}syncPresenter();}
  $('lessons').innerHTML=[1,2,3].map(w=>`<h2 class="week-heading">${w}주차 · ${['전시와 산업지도','제품 선택과 특허','공개 근거와 직무'][w-1]}</h2><div class="lesson-grid">${lessons.filter(l=>l.week===w).map(l=>`<a class="lesson-card" href="#lesson-${l.number}/slide-1"><span class="num">SESSION ${String(l.number).padStart(2,'0')}</span><h3>${esc(l.title)}</h3><p>25분 기본안 + 심화 · ${l.slides.length}장 · O/X 5문항 →</p></a>`).join('')}</div>`).join('');
  $('menu').onclick=()=>{location.hash='';};$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);const jump=()=>{const n=Number($('slide-number').value);if(Number.isFinite(n))go(lessonIndex,n-1);};$('jump').onclick=jump;$('slide-number').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();jump();}};$('sources').onclick=openSources;$('close-sources').onclick=()=>$('source-dialog').close();$('presenter').onclick=openPresenter;$('inline-notes').onclick=()=>{const l=lessons[lessonIndex],s=current();$('dialog-title').textContent='이 화면의 강사용 대본';$('source-list').innerHTML=(s.notes||l.scripts[s.part].paragraphs).map(t=>`<p>${esc(t)}</p>`).join('');$('source-dialog').showModal();};
  $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notify('이 환경에서는 브라우저의 전체 화면 기능을 사용해 주세요.');}};
  function blank(){if($('presentation').hidden)return;$('blackout').hidden=!$('blackout').hidden;}$('unblank').onclick=blank;
  document.addEventListener('keydown',e=>{if($('presentation').hidden||$('source-dialog').open)return;if(e.target.closest('input,textarea,select,button,a'))return;let handled=true;switch(e.key){case'ArrowRight':case'PageDown':case' ':move(1);break;case'ArrowLeft':case'PageUp':move(-1);break;case'Home':go(lessonIndex,0);break;case'End':go(lessonIndex,lessons[lessonIndex].slides.length-1);break;case'a':case'A':showAnswer();break;case'n':case'N':openPresenter();break;case'b':case'B':blank();break;case'f':case'F':$('fullscreen').click();break;default:handled=false;}if(handled)e.preventDefault();});
  window.addEventListener('message',e=>{if(e.source!==presenterWindow)return;if(e.data?.type==='presenter-ready')syncPresenter();if(e.data?.type==='lecture-command'){if(e.data.command==='next')move(1);if(e.data.command==='prev')move(-1);if(e.data.command==='answer')showAnswer();}});
  window.addEventListener('hashchange',render);render();
})();
