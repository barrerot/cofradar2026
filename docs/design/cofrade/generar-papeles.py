"""
Genera frontend/src/cofrade/papeles.ts desde el lienzo de Claude Design «Cofradar · Tu cofrade».
Uso: python3 docs/design/cofrade/generar-papeles.py frontend/src/cofrade/papeles.ts <carpeta del lienzo>
Quita la cabeza de cada papel (se monta aparte con la cara elegida) y deja huecos para los colores.
"""
import re,json,sys
A2=open(sys.argv[2]+'/A2-piezas.dc.html' if len(sys.argv)>2 else '../artifact-files/0453277d-766e-4761-beab-ad0c7428661e/project/A2-piezas.dc.html').read()
svgs=re.findall(r'<svg.*?</svg>',A2,flags=re.S)
def els(s):
    s=re.sub(r'<svg[^>]*>|</svg>','',s)
    return re.findall(r'<defs>.*?</defs>|<clipPath[^>]*>.*?</clipPath>|</g>|<g[^>]*>|<(?:path|circle|ellipse|rect|line|polygon)\b[^>]*/>',s,flags=re.S)
def geo(e): return re.sub(r' (fill|stroke|stroke-width)="[^"]*"','',e)
D=sys.argv[2] if len(sys.argv)>2 else '../artifact-files/0453277d-766e-4761-beab-ad0c7428661e/project'
calle=els(re.findall(r'<svg.*?</svg>',open(D+'/A1-personaje.dc.html').read(),flags=re.S)[3])
iear=[i for i,e in enumerate(calle) if 'cx="61" cy="108"' in e][0]
imed=[i for i,e in enumerate(calle) if 'M90,158 L100,206' in e][0]
body=set(geo(e) for e in calle[:iear]+calle[imed:])
head=set()
for s in svgs[:31]:
    for e in els(s):
        g=geo(e)
        if g not in body and not e.startswith(('<g','</g','<clip','<defs')) and 'r="72' not in e and 'r="70.7' not in e: head.add(g)
PIEL=['#F4DCC4','#EAC4A0','#D6A57B','#B47E55','#8A5A3B','#5E3D29']
MEJ=['#DEBFAC','#D6AA8E','#C5906F','#A8704F','#855139','#60392A']
out={}
names=['nazareno','costalero','capataz','acolito','musico','mantilla','monaguillo','bulla','junta','aguador']
for n,s in zip(names,svgs[31:41]):
    if n=='nazareno': continue
    e=els(s); res=[]; ins=False
    for x in e:
        if geo(x) in head:
            if not ins: res.append('{cabeza}'); ins=True
            continue
        res.append(x)
    res.insert(res.index('{cabeza}'),'{atras}')
    t='\n'.join(res)
    t=re.sub(r' stroke-linejoin="round"| stroke-linecap="round"','',t)
    for p in PIEL: t=t.replace(f'"{p}"','"{piel}"')
    for m in MEJ: t=t.replace(f'"{m}"','"{mejilla}"')
    # cordón de la medalla: dos colores de la hermandad
    for d in set(re.findall(r'<path d="([^"]*)" fill="none" stroke="#[0-9A-F]{6}" stroke-width="2.6" stroke-dasharray',t)):
        q=re.escape(d)
        t=re.sub(r'(<path d="'+q+r'" fill="none" stroke=")#[0-9A-F]{6}(" stroke-width="2.6" stroke-dasharray)',r'\1{c2}\2',t)
        t=re.sub(r'(<path d="'+q+r'" fill="none" stroke=")#[0-9A-F]{6}(" stroke-width="2.6"/>)',r'\1{c1}\2',t)
    if n in ('acolito','monaguillo'): t=t.replace('"#3B6A97"','"{t1}"')
    if n=='musico': t=t.replace('"#3B6A97"','"{uni}"')
    t=t.replace('fill="{t1}" stroke="#1D1A16"','fill="{t1}" stroke="{t1trazo}"').replace('fill="{uni}" stroke="#1D1A16"','fill="{uni}" stroke="{unitrazo}"')
    # ids únicos
    t=re.sub(r'id="([a-z]+)\d+"',r'id="\1{id}"',t); t=re.sub(r'url\(#([a-z]+)\d+\)',r'url(#\1{id})',t)
    out[n]=t
    print(n, t.count('{cabeza}'), len(res), file=sys.stderr)
ts=['// Generado por docs/design/cofrade/generar-papeles.py desde el lienzo «Cofradar · Tu cofrade» (A2, Las piezas).',
    '// No se edita a mano: se vuelve a generar. Huecos: {piel} {mejilla} {t1} {t1trazo} {uni} {unitrazo} {c1} {c2} {id} {atras} {cabeza}.',
    'export const PAPELES_SVG: Record<string, string> = {']
for k,v in out.items(): ts.append(f'  {k}: `{v}`,')
ts.append('};')
open(sys.argv[1],'w').write('\n'.join(ts)+'\n')
