"""Apply the Dev Suite's island edits (live.islands.ed_<region>) to regdata.json.
Input: rg_live.json, a dump of 2D's islands made with the asset library applied (rgPrepare per region).
For an edited island 2D skips 083's tree thinning and tiering, so its trees are taken exactly as 2D has them.
Tiles, nodes (O), tree variants (V) and landmark items (lmi) are replaced for the edited islands; ids, towns, docks stay."""
import json,sys
REG=sys.argv[1];LIVE=sys.argv[2];EDITED=sys.argv[3].split(',')
R=json.load(open(REG));L=json.load(open(LIVE))
def enc(t):
    o=[];i=0
    while i<len(t):
        j=i
        while j<len(t) and t[j]==t[i]:j+=1
        n=j-i-1;s=chr(48+t[i])
        if n>0:
            d=''
            while n>0:d=chr(97+n%26)+d;n//=26
            s+=d
        o.append(s);i=j
    return ''.join(o)
def dec(s,n):
    t=[];k=0
    while k<len(s) and len(t)<n:
        v=ord(s[k])-48;k+=1;c=0
        while k<len(s) and ord(s[k])>=97:c=c*26+ord(s[k])-97;k+=1
        t+=[v]*(c+1)
    return t[:n]
CODE={'tree':'t','pine':'p','oak':'o','willow':'w','maple':'m','yew':'y','rock':'r','ore':'i','gold':'g','mith':'s','adam':'a','boulder':'b','bush':'u','nutbush':'n','cactus':'c','shroom':'h','obi':'I','obg':'G','obm':'S','oba':'A'}
for r in R:
    if r['id'] not in EDITED:continue
    D=L[r['id']];W,H=r['W'],r['H'];assert (W,H)==(D['W'],D['H']),r['id']
    assert dec(enc(D['t']),W*H)==D['t']
    r['T']=enc(D['t'])
    O=[];V=[];skip=0
    for it in D['items']:
        if it.get('t')!='_obj' or not it.get('o'):continue
        k=it['o']['t'];c=CODE.get(k)
        if not c:skip+=1;continue
        O.append('%d.%d.%s'%(it['x'],it['y'],c));v=it['o'].get('v')
        if c in 'tpowmy' and v in('dead','dark'):V.append('%d.%d.%s'%(it['x'],it['y'],'d' if v=='dead' else 'v'))
    r['O']=';'.join(O);r['V']=';'.join(V)
    lmi=[]
    for it in D['items']:
        if it.get('t')!='lm':continue
        o={k:it[k] for k in ('k','x','y','w','h','name','text','v','use','loot','lines','ro','look','ci') if k in it}
        lmi.append(o)
    r['lmi']=lmi
    print(r['id'],'nodes',len(O),'variants',len(V),'landmarks',len(lmi),'skipped',skip)
json.dump(R,open(REG,'w'),separators=(',',':'))
