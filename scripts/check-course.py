#!/usr/bin/env python3
"""Dependency-free checks used before manually publishing the lecture directory."""
import json,re
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote,urlsplit
ROOT=Path(__file__).resolve().parents[1];site=ROOT/'site'
allowed={'reader.js','reader.css','slides.html','index.html','media.html','media.js','course.css','course.js','visuals.js','course-data.js','presenter.html','presenter.js','notes.html','notes.js','guide.html','.nojekyll'}
photos=json.loads((ROOT/'course/panel-images.json').read_text())
allowed.update(p['src'] for p in photos)
videos=json.loads((ROOT/'course/videos.json').read_text())
for v in videos:
 import hashlib
 for key,hashkey in [('src','sha256'),('poster','posterSha256')]:
  allowed.add(v[key])
  assert hashlib.sha256((site/v[key]).read_bytes()).hexdigest()==v[hashkey]
 assert 0 < v['duration'] <= 31 and abs(v['duration']-(v['end']-v['start'])) < .2
for p in photos:
 import hashlib
 assert hashlib.sha256((site/p['src']).read_bytes()).hexdigest()==p['sha256']
files={str(p.relative_to(site)) for p in site.rglob('*') if p.is_file()}
assert files==allowed, f'Unexpected or missing site files: {files^allowed}'
assert not any(p.is_symlink() for p in site.rglob('*')), 'No symlinks in publication package'
raw=(site/'course-data.js').read_text();assert raw.startswith('window.COURSE = ') and raw.endswith(';\n')
data=json.loads(raw[len('window.COURSE = '):-2]);assert len(data['lessons'])==9
slides=0;quizzes=0;seen_images=set()
for n,l in enumerate(data['lessons'],1):
 assert l['number']==n and len(l['scripts'])==6
 assert all(p['paragraphs'] for p in l['scripts'])
 assert all(s['title'] and s['sources'] and s['kind'] for s in l['slides'])
 q=[s for s in l['slides'] if s['kind']=='quiz'];assert len(q)==5
 assert all(s['answer'] in ('O','X') and s['explanation'] for s in q)
 for s in l['slides']:
  assert 0<=s['part']<=5
  assert all(urlsplit(x['url']).scheme in ('https','http') for x in s['sources'])
  if s['kind']=='photo':
   for p in s['images']:
    assert p['sha256'] not in seen_images, 'Repeated image placement'
    seen_images.add(p['sha256'])
   assert all((site/p['src']).is_file() and p['src'] in allowed for p in s['images'])
  if s['kind']=='video':
   assert re.fullmatch(r'[A-Za-z0-9_-]{11}',s['id']) and s['before'] and s['after']
 slides+=len(l['slides']);quizzes+=len(q)
class Links(HTMLParser):
 def handle_starttag(self,tag,attrs):
  for k,v in attrs:
   if k not in ('src','href') or not v or v.startswith('#'):continue
   if urlsplit(v).scheme:
    assert k!='src','Runtime assets must be local for offline use'
    continue
   target=(self.base/unquote(v.split('#')[0])).resolve()
   assert target.is_relative_to(site.resolve()),f'Link escapes site: {v}'
   assert target.is_file(),f'Missing local link: {v}'
for p in site.glob('*.html'):
 parser=Links();parser.base=p.parent;parser.feed(p.read_text())
workflow=(ROOT/'.github/workflows/publish-lecture.yml').read_text()
assert 'workflow_dispatch:' in workflow and not re.search(r'^  (push|pull_request|schedule):',workflow,re.M)
assert '!github.event.repository.private' in workflow and "inputs.confirmation == 'PUBLISH'" in workflow and 'path: site' in workflow
print(f'PASS: 9 lessons / {slides} slides / 54 script segments / {quizzes} quizzes; offline assets and publication allowlist; manual/public-only deployment guard')
