#!/usr/bin/env python3
"""Build the offline lecture deck from the preserved lecture and curated SID data."""
import json
from pathlib import Path
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]
soup=BeautifulSoup((ROOT/'lecture/dankook_display_vod_27_lessons.html').read_text(),'html.parser')
outline=json.loads((ROOT/'course/outline.json').read_text())
sid=json.loads((ROOT/'docs/sid-exhibits-research.json').read_text())
exhibits={x['id']:x for x in sid['exhibits']};research={x['id']:x for x in sid['presentations']}
photos=json.loads((ROOT/'course/panel-images.json').read_text())
visuals=json.loads((ROOT/'course/visuals.json').read_text())
videos=json.loads((ROOT/'course/videos.json').read_text())
technical=json.loads((ROOT/'course/technical.json').read_text())
lessons=[]
used_photo_hashes=set()
def unique_photos(items):
 result=[]
 for p in items:
  if p["sha256"] not in used_photo_hashes:
   used_photo_hashes.add(p["sha256"]);result.append(p)
 return result
for n,item in enumerate(outline,1):
 a=soup.select_one(f'article[data-lesson="{n}"]')
 scripts=[dict(title=x.h4.get_text(' ',strip=True),screen=x.select_one('.screen').get_text(' ',strip=True),paragraphs=[p.get_text(' ',strip=True) for p in x.select('.spoken p')]) for x in a.select('.segment')]
 sources=[dict(title=x.text,url=x['href']) for x in a.select('.sources a')]
 goals=[x.get_text(' ',strip=True).removeprefix(x.strong.text).strip() for x in a.select('.goals p')]
 slides=[]
 def add(kind,title,part,**kw):
  slides.append(dict(kind=kind,title=title,part=part,sources=kw.pop('sources',sources),**kw))
 def source_refs(refs):return [sid['sources'][k] for k in refs]
 def exhibit(eid):
  x=exhibits[eid];add('exhibit',x['title'],1,year2025=x['a'],year2026=x['b'],point=x['point'],question=x['question'],limit=x['limit'],sources=source_refs(x['refs']),notes=[x['point'],x['limit'],'수업 질문: '+x['question']],evidence='기업 공개 전시 자료 · 사용자 촬영 사진 아님')
  images=unique_photos([p for p in photos if p['exhibit']==eid])
  if images:
   add('photo',x['title']+' · 패널 사진',1,images=images,question=x['question'],sources=[dict(title=p['credit']+' · '+str(p['year'])+' 공식 사진 원문',url=p['source']) for p in images],notes=[p['caption'] for p in images]+[x['question']],evidence='공식 제공 사진 · 사용자 촬영본 아님 · 촬영 조건이 달라 화질·밝기 실측 비교 불가')
 def paper(rid,part=2):
  x=research[rid];add('research',x['title'],part,meta=x['year']+' / '+x['number']+' · '+x['authors'],problem=x['problem'],method=x['method'],finding=x['finding'],question=x['question'],sources=source_refs(x['refs']),notes=[x['problem'],x['method'],x['finding'],'수업 질문: '+x['question']],evidence=x['scope'])
 add('cover',item['title'],0,lead=goals[0],deliverable=goals[2],week=(n-1)//3+1)
 add('question',item['hook'],0,lead='20초 동안 자신의 판단과 그 이유를 한 줄로 적어 보세요.',hint='관찰 / 공개 근거 / 아직 모르는 점')
 add('columns',item['coreTitle'],1,columns=item['columns'])
 for v in [v for v in visuals if v['lesson']==n]:
  kw={k:val for k,val in v.items() if k not in ['lesson','title','refs']}
  if v.get('refs'):kw['sources']=source_refs(v['refs'])
  add('visual',v['title'],1,**kw,notes=[v['question'],v.get('note','교육용 개념도. 실제 제품 구조나 시험 데이터와 구분한다.')],evidence='강의용 직접 작성 도식 · 데이터는 화면별 표시')
 for eid in item['exhibits']:exhibit(eid)
 extras=unique_photos([p for p in photos if p.get('lesson')==n])
 for start in range(0,len(extras)):
  pair=extras[start:start+1]
  add('photo',pair[0]['title'],1,images=pair,sources=[dict(title=p['title']+' · 원문',url=p['source']) for p in pair],notes=[p['caption'] for p in pair],evidence=('논문 PDF 초록 영역 · 원문 발췌 · 상세 조건은 본문에서 확인' if pair[0]['exhibit']=='abstract' else '사진별 출처 구분 · 원본을 눌러 확대 · 현장 발표 사진은 독립 실측 근거가 아님'))
 for v in [v for v in videos if v['lesson']==n]:
  add('video',v['title'],1,**{k:val for k,val in v.items() if k not in ['lesson','title']},sources=[dict(title=v['channel']+' 공식 영상',url='https://www.youtube.com/watch?v='+v['id'])],notes=[v['before'],v['cue'],v['after']],evidence='공식 영상 일부 발췌 · 로컬 MP4 · 원문 타임코드 표시')
 if n==5:
  paper('R6');paper('R7')
 add('table',item['tableTitle'],3 if n==5 else 2,headers=item['headers'],rows=item['rows'])
 for rid in item['research']:
  if n==5 and rid in ['R6','R7']:continue
  paper(rid,3 if n==5 else 2)
 for v in [v for v in technical if v['lesson']==n]:
  kw={k:val for k,val in v.items() if k not in ['lesson','title','notes']}
  add('visual',v['title'],2,**kw,notes=v.get('notes',[v['question'],v['note']]),evidence='기술 심화 · 출처 위치 명시 · 법률/침해 판단 및 독립 실험 검증 아님')
 add('activity','직접 판단하고 근거를 남기기',3,steps=item['task'],output=goals[2],evidence='수업용 활동 · 실측 결과가 아닌 제안')
 add('summary','오늘 남길 세 문장',4,points=item['summary'])
 for qi,q in enumerate(a.select('.quiz li'),1):
  answer=q.select_one('p');assert answer and answer.strong
  add('quiz',q.select_one('summary').get_text(' ',strip=True),5,number=qi,answer=answer.strong.text,explanation=answer.get_text(' ',strip=True)[1:].lstrip(' ·'),notes=[answer.get_text(' ',strip=True)])
 lessons.append(dict(number=n,title=item['title'],originalTitle=a.h3.text,week=(n-1)//3+1,goals=goals,scripts=scripts,sources=sources,slides=slides))
data=dict(title='차세대 디스플레이 기업분석',subtitle='SID 전시품 · 학회 발표 · 특허 · 직무',reviewed='2026-11-29',lessons=lessons)
encoded=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
(ROOT/'site/course-data.js').write_text('window.COURSE = '+encoded+';\n')
print(f'Built {len(lessons)} lessons, {sum(len(x["slides"]) for x in lessons)} slides, {sum(len(x["scripts"]) for x in lessons)} script segments, 45 quizzes')
