import json,hashlib,os
base='/home/hatch/workspace/dalet-interlinear-fase1-gen-joa'
books={'gen':['gen-1-12.json','gen-13-26.json','gen-27-40.json','gen-41-50.json'],
'joa':['joa-1-8.json','joa-9-16.json','joa-17-21.json']}
fontes={'gen':['Westminster Leningrad Codex (domínio público) · MorphHB/OSHB, CC BY 4.0','Glossas em português: glossa por IA · não revisada'],
'joa':['SBL Greek New Testament, CC BY 4.0 · Morfologia MorphGNT, CC BY-SA 3.0','Glossas em português: glossa por IA · não revisada']}
for book,files in books.items():
 gloss={}
 for f in files: gloss.update(json.load(open(f'{base}/glossas/{f}')))
 data=json.load(open(f'{base}/fontes/{book}-v1.json')); d=data['dados']; total=0; erros=[]
 for ch,verses in d['capitulos'].items():
  for vs,toks in verses.items():
   g=gloss.get(ch,{}).get(vs)
   if g is None or len(g)!=len(toks): erros.append((ch,vs,len(toks),None if g is None else len(g))); continue
   for t,gl in zip(toks,g):
    gl=gl.replace('(obj.)','— objeto direto')
    if not gl.strip(): erros.append((ch,vs,'vazia'))
    t[11]=gl; total+=1
 extra=[(ch,vs) for ch in gloss for vs in gloss[ch] if vs not in d['capitulos'].get(ch,{})]
 print(book,'tokens',d['total'],'glossas',total,'erros',erros[:10],'extras',extra[:10])
 assert total==d['total'] and not erros and not extra
 d['fontes']=fontes[book]
 out=f'{base}/preparado/public/dados/interlinear/{book}-v1.json'
 json.dump(data,open(out,'w'),ensure_ascii=False,separators=(',',':'))
 b=open(out,'rb').read(); print(out,len(b),hashlib.sha256(b).hexdigest())
# manifesto
man=json.load(open(f'{base}/fontes/manifesto-v1.json'))
for book in books:
 out=f'{base}/preparado/public/dados/interlinear/{book}-v1.json'; b=open(out,'rb').read()
 man['livros'][book]['bytes']=len(b); man['livros'][book]['sha256']=hashlib.sha256(b).hexdigest()
json.dump(man,open(f'{base}/preparado/public/dados/interlinear/manifesto-v1.json','w'),ensure_ascii=False,separators=(',',':'))
print('manifesto ok')
