import subprocess,re,html,json,concurrent.futures as cf,hashlib,os,sys
os.makedirs('raw',exist_ok=True)
def get(u):
    p='raw/'+hashlib.md5(u.encode()).hexdigest()
    if not os.path.exists(p) or os.path.getsize(p)<500:
        r=subprocess.run(['curl','-sL','-m','25','-A','Mozilla/5.0 (japan-info store list)',u],capture_output=True); open(p,'wb').write(r.stdout)
    t=open(p,'rb').read().decode('utf-8','ignore'); ti=re.search(r'<title>([^<]*)',t); ld=re.findall(r'<script[^>]*ld\+json[^>]*>(.*?)</script>',t,flags=re.S)
    t2=re.sub(r'<script.*?</script>|<style.*?</style>','',t,flags=re.S); L=[re.sub(r'\s+',' ',html.unescape(l)).strip() for l in re.sub(r'<[^>]+>','\n',t2).split('\n')]; return (ti.group(1).strip() if ti else ''),[l for l in L if l],ld
U=[l.strip() for n in sys.argv[1:] for l in open(n) if l.strip()]
with cf.ThreadPoolExecutor(5) as ex: R=list(ex.map(get,U))
out=[]
for u,(ti,L,ld) in zip(U,R): out.append({'u':u,'t':ti,'L':L[:900],'ld':ld[:3]})
json.dump(out,open('h_'+'_'.join(a.split('.')[0] for a in sys.argv[1:])+'.json','w'),ensure_ascii=False); print(len(out), sum(1 for o in out if any('東京都' in l for l in o['L'])))
