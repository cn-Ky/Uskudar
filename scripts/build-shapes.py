# Oklar, balonlar, rozetler, çerçeveler: src/lib/shape-data.ts dosyasını üretir.
import math, random, json
def f(v): return f"{v:.1f}".rstrip("0").rstrip(".")
def poly(pts): return "M"+"L".join(f"{f(x)} {f(y)}" for x,y in pts)+"z"
def rot(pts, deg, c=50):
    a=math.radians(deg); ca,sa=math.cos(a),math.sin(a)
    return [(c+(x-c)*ca-(y-c)*sa, c+(x-c)*sa+(y-c)*ca) for x,y in pts]
def burst(n,inner,outer=50,c=50): 
    return poly([(c+(outer if i%2==0 else inner)*math.sin(math.pi*i/n), c-(outer if i%2==0 else inner)*math.cos(math.pi*i/n)) for i in range(2*n)])
def blob(seed):
    r=random.Random(seed); ph=[r.uniform(0,6.28) for _ in range(3)]; am=[r.uniform(3,8),r.uniform(2,6),r.uniform(1,4)]
    pts=[]
    for i in range(72):
        t=i/72*2*math.pi
        rad=38+am[0]*math.cos(2*t+ph[0])+am[1]*math.cos(3*t+ph[1])+am[2]*math.cos(5*t+ph[2])
        pts.append((50+rad*math.cos(t),50+rad*math.sin(t)))
    return poly(pts)
def seal(n=18):
    return poly([(50+(44+4*math.cos(n*t))*math.cos(t),50+(44+4*math.cos(n*t))*math.sin(t)) for t in [i/180*2*math.pi for i in range(180)]])
def dots():
    return "".join(f"M{8+x*21} {12+y*25}a7 7 0 1 0 .1 0z" for x in range(5) for y in range(4))
def confetti():
    r=random.Random(7); o=""
    for _ in range(26):
        x,y=r.uniform(4,92),r.uniform(4,92)
        if r.random()<.5: o+=f"M{f(x)} {f(y)}a3.5 3.5 0 1 0 .1 0z"
        else:
            pts=rot([(x,y),(x+10,y),(x+10,y+4),(x,y+4)],r.uniform(0,180),x+5)
            o+=poly([(a,b) for a,b in pts])
    return o
arrow_r=[(0,35),(60,35),(60,10),(100,50),(60,90),(60,65),(0,65)]
S={}
S["Oklar"]=[
 ("Blok ok sağ",poly(arrow_r)),("Blok ok aşağı",poly(rot(arrow_r,90))),("Blok ok sol",poly(rot(arrow_r,180))),("Blok ok yukarı",poly(rot(arrow_r,270))),
 ("Çift yönlü blok ok","M0 50l30-35v22h40V15l30 35-30 35V63H30v22z"),
 ("Şerit ok","M0 0h60l40 50-40 50H0l40-50z"),("Beşgen ok","M0 15h70l30 35-30 35H0z"),
 ("U dönüş oku","M10 100V40a30 30 0 0 1 30-30h20V0l30 20-30 20V30H40a10 10 0 0 0-10 10v60z"),
 ("Kıvrımlı ok","M5 90C5 45 40 25 75 25V8l22 25-22 25V42C48 42 25 55 25 90z"),
 ("Dönüş oku","M50 8a42 42 0 1 0 42 42h-14a28 28 0 1 1-28-28v16l30-24L50 -8z"),
 ("Üçgen işaret","M10 15l80 35-80 35z"),("Aşağı üçgen","M15 20h70L50 85z"),
 ("Zikzak ok","M5 80L30 40l20 25 25-45-8-2 22-3 3 22-8-4-35 60-20-25-14 25z"),
 ("Çentikli ok","M0 20h70l30 30-30 30H0l25-30z"),
 ("Dörtlü ok","M50 0l20 22H58v22h22V32l20 18-20 18V56H58v22h12L50 100 30 78h12V56H20v12L0 50l20-18v12h22V22H30z"),
]
S["Konuşma balonları"]=[
 ("Dikdörtgen balon","M10 5h80a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H42L22 95V73H10a8 8 0 0 1-8-8V13a8 8 0 0 1 8-8z"),
 ("Yuvarlak balon","M50 5C25 5 5 21 5 41s20 36 45 36c4 0 8 0 11-1L85 95 78 70c10-7 17-17 17-29C95 21 75 5 50 5z"),
 ("Düşünce balonu","M26 62a19 19 0 0 1 1-37 23 23 0 0 1 43-3 21 21 0 0 1 8 40 20 20 0 0 1-52 0zM18 80a7 7 0 1 0 .1 0zM8 94a4.5 4.5 0 1 0 .1 0z"),
 ("Bağırma balonu",poly([(50+(48 if i%2==0 else 34)*math.sin(math.pi*i/10),46-(40 if i%2==0 else 28)*math.cos(math.pi*i/10)) for i in range(20)])+"M40 80l-8 18 24-16z"),
 ("Kare balon sağ","M5 5h90v65H62L40 95V70H5z"),
 ("Köşeli balon sol","M5 5h90v65H60L72 95 40 70H5z"),
 ("Oval balon","M50 8C24 8 4 24 4 44c0 12 7 23 18 30L16 94l24-14c3 .5 6 .8 10 .8 26 0 46-16 46-36S76 8 50 8z"),
 ("Çift balon","M5 8h60a6 6 0 0 1 6 6v30a6 6 0 0 1-6 6H30L14 62V50H5a6 6 0 0 1-6-6V14A6 6 0 0 1 5 8zM79 30h16a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6h-4v14L75 78H45a6 6 0 0 1-6-6V58h26a14 14 0 0 0 14-14z"),
]
S["Rozet ve etiket"]=[
 ("Patlama 12",burst(12,36)),("Patlama 16",burst(16,40)),("Patlama 24",burst(24,43)),("Keskin yıldız",burst(8,22)),
 ("Mühür",seal(16)),("Mühür 24",seal(24)),
 ("Kalkan","M50 0l40 14v34c0 28-18 44-40 52C28 92 10 76 10 48V14z"),
 ("Etiket","M0 20a10 10 0 0 1 10-10h50l38 40-38 40H10A10 10 0 0 1 0 80z"),
 ("Kurdele madalya","M50 5a32 32 0 1 1 0 64 32 32 0 0 1 0-64zM25 62L12 98l18-8 8 14 10-34zM75 62l13 36-18-8-8 14-10-34z"),
 ("Banner kurdele","M0 25h20V10l10 10h40l10-10v15h20l-12 25 12 25H80v15L70 80H30L20 90V75H0l12-25z"),
 ("Bayrak kurdele","M0 15h100l-18 30 18 30H0z"),
 ("Bilet","M0 20h100v22a8 8 0 0 0 0 16v22H0V58a8 8 0 0 0 0-16z"),
 ("Rozet kare","M20 0h60l20 20v60l-20 20H20L0 80V20z"),
 ("Altıgen rozet","M25 4h50l25 46-25 46H25L0 50z"),
 ("Damla","M50 0C70 30 90 50 90 70a40 40 0 0 1-80 0C10 50 30 30 50 0z"),
 ("Alev","M50 0c6 20 28 30 28 58a28 28 0 0 1-56 0c0-14 8-22 14-30 2 10 6 14 10 16 0-16 0-28 4-44z"),
]
S["Dekoratif"]=[
 ("Leke 1",blob(1)),("Leke 2",blob(5)),("Leke 3",blob(11)),("Leke 4",blob(23)),
 ("Fırça darbesi","M2 40C30 10 70 5 98 20c-6 6-8 14-4 22C70 55 30 62 4 60c4-6 2-14-2-20z"),
 ("Zikzak","M0 30l20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20v10l-20-20-20 20-20-20-20 20-20-20-20 20-20-20-20 20z"),
 ("Nokta ızgarası",dots()),("Konfeti",confetti()),
 ("Kare deseni","M0 0h30v30H0zM35 0h30v30H35zM70 0h30v30H70zM0 35h30v30H0zM35 35h30v30H35zM70 35h30v30H70zM0 70h30v30H0zM35 70h30v30H35zM70 70h30v30H70z"),
 ("Yıldız ışıltısı","M50 0c4 30 20 46 50 50-30 4-46 20-50 50-4-30-20-46-50-50 30-4 46-20 50-50z"),
 ("Artı işareti","M38 0h24v38h38v24H62v38H38V62H0V38h38z"),
 ("Eşittir","M0 15h100v25H0zM0 60h100v25H0z"),
]
def ring(o,i,c=50): return f"M{c} {c-o}a{o} {o} 0 1 1 0 {2*o}A{o} {o} 0 0 1 {c} {c-o}zM{c} {c-i}a{i} {i} 0 1 0 0 {2*i} {i} {i} 0 0 0 0-{2*i}z"
S["Geometri ve çerçeve"]=[
 ("Yarım daire","M0 50a50 50 0 0 1 100 0z"),("Çeyrek daire","M0 100V0a100 100 0 0 1 100 100z"),
 ("Halka",ring(50,32)),("Kalın halka",ring(50,20)),("İnce halka",ring(50,44)),
 ("Kare çerçeve","M0 0h100v100H0zM8 8v84h84V8z"),("Kalın kare çerçeve","M0 0h100v100H0zM18 18v64h64V18z"),
 ("Yuvarlak köşeli çerçeve","M20 0h60a20 20 0 0 1 20 20v60a20 20 0 0 1-20 20H20A20 20 0 0 1 0 80V20A20 20 0 0 1 20 0zM20 8a12 12 0 0 0-12 12v60a12 12 0 0 0 12 12h60a12 12 0 0 0 12-12V20A12 12 0 0 0 80 8z"),
 ("Polaroid","M0 0h100v100H0zM8 8v66h84V8z"),
 ("Kemer çerçeve","M0 100V50C0 22 22 0 50 0s50 22 50 50v50zM10 92h80V50C90 28 72 10 50 10S10 28 10 50z"),
 ("Oval çerçeve","M50 0a50 38 0 1 1 0 76A50 38 0 0 1 50 0zM50 8a42 30 0 1 0 0 60 42 30 0 0 0 0-60z"),
 ("Köşe süsü","M0 0h40v8H8v32H0zM100 0v40h-8V8H60V0zM0 100V60h8v32h32v8zM100 100H60v-8h32V60h8z"),
 ("Üçgen","M50 6l46 88H4z"),("Eşkenar dörtgen","M50 0l50 50-50 50L0 50z"),("Beşgen","M50 2l47 34-18 56H21L3 36z"),
 ("Yıldız 5 köşe",poly([(50+(48 if i%2==0 else 20)*math.sin(math.pi*i/5),52-(48 if i%2==0 else 20)*math.cos(math.pi*i/5)) for i in range(10)])),
 ("Haç","M35 0h30v35h35v30H65v35H35V65H0V35h35z"),
 ("Kalp","M50 92C14 64 2 44 2 28A24 24 0 0 1 50 20 24 24 0 0 1 98 28c0 16-12 36-48 64z"),
]
out=[]
for cat,items in S.items():
    VB={"Zikzak":[100,50],"Yarım daire":[100,50],"Eşittir":[100,85],"Bayrak kurdele":[100,90],"Banner kurdele":[100,90]}
    out.append({"category":cat,"shapes":[[n,d]+([VB[n]] if n in VB else []) for n,d in items]})
ts="// Bu dosya scripts/build-shapes.py ile üretilir. Tüm şekiller 100x100 birim kutuda tanımlıdır.\nexport const SHAPE_CATEGORIES: { category: string; shapes: [name: string, d: string, viewBox?: [number, number]][] }[] = "+json.dumps(out,ensure_ascii=False)+";\n"
open("src/lib/shape-data.ts","w",encoding="utf-8").write(ts)
print(sum(len(i) for i in S.values()))
