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
lessons=[]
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
  images=[p for p in photos if p['exhibit']==eid]
  if images:
   add('photo',x['title']+' · 패널 사진',1,images=images,question=x['question'],sources=[dict(title=p['credit']+' · '+str(p['year'])+' 공식 사진 원문',url=p['source']) for p in images],notes=[p['caption'] for p in images]+[x['question']],evidence='공식 제공 사진 · 사용자 촬영본 아님 · 촬영 조건이 달라 화질·밝기 실측 비교 불가')
 def paper(rid,part=2):
  x=research[rid];add('research',x['title'],part,meta=x['year']+' / '+x['number']+' · '+x['authors'],problem=x['problem'],method=x['method'],finding=x['finding'],question=x['question'],sources=source_refs(x['refs']),notes=[x['problem'],x['method'],x['finding'],'수업 질문: '+x['question']],evidence=x['scope'])
 add('cover',item['title'],0,lead=goals[0],deliverable=goals[2],week=(n-1)//3+1)
 add('question',item['hook'],0,lead='20초 동안 자신의 판단과 그 이유를 한 줄로 적어 보세요.',hint='관찰 / 공개 근거 / 아직 모르는 점')
 add('columns',item['coreTitle'],1,columns=item['columns'])
 for eid in item['exhibits']:exhibit(eid)
 if n==5:
  paper('R6');paper('R7')
 add('table',item['tableTitle'],3 if n==5 else 2,headers=item['headers'],rows=item['rows'])
 for rid in item['research']:
  if n==5 and rid in ['R6','R7']:continue
  paper(rid,3 if n==5 else 2)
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
