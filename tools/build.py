import json,re,html
C=str.maketrans('渋駅区浅恵黒沢国広竜亀桜仏辺学楽経関栄豊総鉄浜団売県観満図円号実宝両気蔵徳増滝瀬塩斎児条単戸鶯芸鴨縄糸検庁竪辻辯弁荘処','澀站區淺惠黑澤國廣龍龜櫻佛邊學樂經關榮豐總鐵濱團賣縣觀滿圖圓號實寶兩氣藏德增瀧瀨鹽齋兒條單戶鶯藝鴨繩絲檢廳豎辻辯辨莊處')
def zh(s): return s.translate(C)
KK=[('東京スカイツリータウン・ソラマチ','晴空塔城 晴空街道'),('ダイバーシティ東京 プラザ','DiverCity Tokyo Plaza'),('ダイバーシティ東京','DiverCity Tokyo'),('東京キャラクターストリート','東京動漫人物街'),('サンシャインシティ','太陽城 '),('アルパ','alpa '),('ららぽーと','LaLaport '),('ラパーク','LaPark '),('アリオ','Ario '),('イオンモール','AEON MALL '),('イオン','AEON '),('パルコ','PARCO'),('ルミネ','LUMINE '),('マルイ','丸井'),('アトレ','atre '),('エキュート','ecute '),('ショッピングセンター','購物中心'),('ヨドバシ','Yodobashi '),('ヒカリエ','Hikarie'),('スクランブルスクエア','Scramble Square'),('グランデュオ','Granduo '),('セレオ','CELEO '),('光が丘','光之丘'),('ビル','大樓'),('プラザ','Plaza'),('タワー','Tower'),('モール','Mall'),('センター','中心'),('ヶ','之'),('ケ丘','之丘'),('が丘','之丘'),('の内','之內')]
def K(s):
    for a,b in KK: s=s.replace(a,b)
    return re.sub(r'(\d+)\s*階','\\1 樓',re.sub(r'B(\d+)F','地下 \\1 樓',re.sub(r'(?<![A-Za-z])(\d+)F','\\1 樓',s))).replace('  ',' ')
def hw(s): return s.translate(str.maketrans('０１２３４５６７８９：－〜～−','0123456789:-–––')).replace('~','–')
def dist(a,n):
    s=a+n
    R=[('羽田空港','羽田機場'),('吉祥寺','吉祥寺'),('押上','押上・淺草'),('浅草|雷門|花川戸','押上・淺草'),('秋葉原|外神田|神田佐久間','秋葉原'),('上野|御徒町|台東区台東','上野'),('台場|青海|有明','台場'),('六本木|麻布|赤坂','六本木'),('銀座|有楽町|日比谷','銀座'),('丸の内|八重洲|日本橋|大手町','東京站'),('神宮前|原宿|表参道','原宿'),('渋谷区','澀谷'),('新宿区|新宿','新宿'),('豊島区','池袋'),('中野区','中野')]
    for k,v in R:
        if re.search(k,s): return v
    m=re.search(r'東京都\s*([^\s市区]+?[市区])',a); return zh(m.group(1)).replace('區','區') if m else '東京其他'
def addr(a):
    a=re.sub(r'〒?\s*\d{3}-\d{4}','',a).replace('東京都','').strip(' 　'); a=hw(a); a=re.sub(r'(\d+)階','\\1 樓',a).replace('F',' 樓') if False else a; return zh(re.sub(r'\s+',' ',a))
c='2027-01-02'; P=[]; seen=set()
def add(id,name,ja,a,hours,tip,cat,url,srcn):
    if not a or id in seen: return
    seen.add(id); P.append({'id':id,'name':K(name),'ja':ja,'district':dist(a,ja),'addr':K(addr(a)),'hours':hours or '去之前看官網','tip':tip,'cat':cat,'checked':c,'src':[{'name':srcn,'url':url,'kind':'官方'}]})
def hrs(s):
    s=hw(s); m=re.search(r'(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})',s)
    return f"{int(m.group(1))}:{m.group(2)}–{int(m.group(3))}:{m.group(4)}" if m else ''
# 唐吉訶德
for o in json.load(open('h_donki.json')):
    L=o['L']; n=re.sub(r'の店舗情報.*','',o['t']).strip()
    try: i=L.index('住所'); a=' '.join(L[i+1:i+4]); j=L.index('営業時間'); h=L[j+1]
    except ValueError: continue
    a=a.split('TEL')[0]; h2=hw(h).replace(' ',''); hh='24 小時' if '24時間' in h2 else hrs(h)
    ja=n if 'ドン' in n or 'ピカソ' in n else 'ドン・キホーテ '+n; zn=K(zh(('' if ('ドン' in n or 'ピカソ' in n) else '唐吉訶德 ')+n.replace('ドン・キホーテ','唐吉訶德 ').replace('ピカソ','Picasso ').replace('MEGA','MEGA ').replace('  ',' '))).strip(); n=ja
    add('dk'+re.search(r'shop_id=(\d+)',o['u']).group(1),zn,n,a,hh,'本站優惠券頁有唐吉訶德的券，結帳前給店員看。免稅櫃台和營業時間各店不同','雜貨',o['u'],'唐吉訶德官方店家頁')
# LOFT
for o in json.load(open('h_loft.json')):
    L=o['L']; a=next((l for l in L if '東京都' in l and len(l)<90),''); n=o['t'].split('｜')[0].strip()
    if not a: continue
    try: st=L.index(n)
    except ValueError: st=12
    got=[]
    for l in L[st+1:st+6]:
        if re.search(r'年末年始|免税|Tax',l): break
        l2=hw(l); m=re.search(r'午前(\d{1,2})時[–～-]午後(\d{1,2})時',l2); m2=re.search(r'(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})',l2)
        v=f"{int(m.group(1))}:00–{int(m.group(2))+12}:00" if m else (f"{int(m2.group(1))}:{m2.group(2)}–{int(m2.group(3))}:{m2.group(4)}" if m2 else '')
        if v: got.append((('週一到六 ' if re.search(r'月[–～-]土',l2) else '週日假日 ' if re.search(r'日・祝',l2) else '平日 ' if '平日' in l2 else '假日 ' if re.search(r'土・?日',l2) else ''),v))
    hh=got[0][1] if len(got)==1 else '，'.join(q+v for q,v in got[:2]) if len(got)==2 and all(q for q,_ in got) else ''
    add('lf'+re.search(r'shop_id=(\d+)',o['u']).group(1),zh(n.replace('ロフト',' LOFT')).strip(),n,a,hh,'文具、雜貨、美妝都有。'+('' if hh else '平日和假日時間不一樣，去之前看官網'),'雜貨',o['u'],'LOFT 官方店家頁')
# KIDDY LAND
for o in json.load(open('h_kiddy.json')):
    L=o['L']; a=next((l for l in L if '東京都' in l and len(l)<90),''); n=o['t'].split('|')[0].strip()
    if not a or 'harajuku' in o['u'] or 'キデイランド' not in n: continue
    h=''
    if '営業時間' in L: h=hrs(' '.join(L[L.index('営業時間')+1:L.index('営業時間')+3]))
    add('kl'+re.sub(r'[^a-z0-9]','',o['u'].rstrip('/').split('/')[-1])[:16],zh(n.replace('キデイランド','KIDDY LAND ')).strip(),n,a,h,'角色商品專賣。在商場裡的分店，營業時間跟著商場','動漫角色',o['u'],'KIDDY LAND 官方店家頁')
# 三麗鷗
for o in json.load(open('h_sanrio.json')):
    for s in o['ld']:
        try: g=json.loads(s)['@graph'][0]
        except Exception: continue
        if not isinstance(g,dict): continue
        ad=g.get('address') or {}
        if ad.get('addressRegion')!='東京都': continue
        a='東京都'+ad.get('addressLocality','')+ad.get('streetAddress',''); n=g.get('name','').strip(); oh=g.get('openingHours') or []
        hh=''
        if len(oh)==1:
            m=re.search(r'(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})',oh[0]); hh=f"{int(m.group(1))}:{m.group(2)}–{int(m.group(3))}:{m.group(4)}" if m else ''
        zn=zh(n.replace('サンリオギフトゲート','三麗鷗 Gift Gate ').replace('サンリオワールド','三麗鷗 World ').replace('サンリオ','三麗鷗').replace('  ',' ')).strip()
        add('sr'+o['u'].rstrip('/').split('/')[-1],zn,n,a,hh,'三麗鷗官方直營或百貨專櫃。'+('' if hh else '平日和假日時間不一樣，去之前看官網'),'動漫角色',o['u'],'三麗鷗官方店家頁')
# 吉卜力 橡子共和國
t=open('dg.html',encoding='utf-8',errors='ignore').read(); L=[re.sub(r'\s+',' ',html.unescape(l)).strip() for l in re.sub(r'<[^>]+>','\n',re.sub(r'<script.*?</script>','',t,flags=re.S)).split('\n')]; L=[l for l in L if l]
for i,l in enumerate(L):
    if '東京都' in l and '〒' in l and i>0:
        n=L[i-1]; h=next((hrs(x) for x in L[i+1:i+5] if '営業時間' in x),'')
        add('dg%d'%len([p for p in P if p['id'].startswith('dg')]),zh(n.replace('ジブリがいっぱい','').replace('どんぐり共和国','吉卜力 橡子共和國 ')).strip(),n,l,h,'吉卜力官方商品店','動漫角色','https://benelic.com/donguri/list.php','橡子共和國官方店家列表')
add('animatedc','animate 台場 DiverCity','アニメイトダイバーシティ東京プラザ','東京都江東区青海1-1-10 ダイバーシティ東京 プラザ 5階','平日 11:00–20:00，假日 10:00–21:00','動漫周邊，在 DiverCity 5 樓','動漫角色','https://www.animate.co.jp/shop/','animate 官方店家列表')
json.dump({'places':P},open('/tmp/places2.json','w'),ensure_ascii=False)
from collections import Counter
print(len(P)); print(Counter(p['id'][:2] for p in P)); print(Counter(p['district'] for p in P).most_common(60)); print(sum(1 for p in P if p['hours']=='去之前看官網'))
for p in P[:3]+P[62:65]+P[100:103]+P[-8:]: print(p['name'],'|',p['ja'],'|',p['district'],'|',p['addr'],'|',p['hours'])
