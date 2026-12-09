import json,glob,sys
t=open('template.html').read()
m=open('mapdata.json').read()
sd=open('sidedata.json').read()
rd=open('regdata.json').read()
pk=open('perkdata.json').read()
kn=open('keepnames.json').read()
it=json.load(open('items.json'))
it={k:{kk:v[kk] for kk in ('n','d','v','eq') if v.get(kk) is not None} for k,v in it.items()}
code='const DEVBAKE='+open('devedits.json').read().strip()+';\n'+'\n'.join(open(f).read() for f in sorted(glob.glob('src/*.js')))
out=t.replace('/*MAP*/',m).replace('/*ITEMS*/',json.dumps(it,separators=(',',':'))).replace('/*SIDE*/',sd).replace('/*REG*/',rd).replace('/*PERK*/',pk).replace('/*KEEPN*/',kn).replace('/*ICONS*/',open('icons2d.json').read()).replace('/*CODE*/',code)
open('index.html','w').write(out)
# for node checks
open('build-check.js','w').write('const MAP='+m+';\nconst SIDEDATA='+sd+';\nconst REGDATA='+rd+';\nconst PERKDATA='+pk+';\nconst KEEPNAME='+kn+';\nconst SQITEMS='+json.dumps(it)+';\n'+code)
print(len(out))
