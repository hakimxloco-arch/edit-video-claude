"""Generate one Malay voice clip per script line + word timings -> audio/vo_XX.mp3, audio/words.json"""
import asyncio, json, os, sys, edge_tts
from edge_tts import communicate as _c
if os.environ.get('SSL_CERT_FILE') or os.path.exists('/root/.ccr/ca-bundle.crt'):  # also trust a corporate/cloud proxy CA
    _c.SSL_CTX.load_verify_locations(os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt')
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','audio')
V='ms-MY-OsmanNeural'
# (text, rate, pitch) - rate/pitch carry the emotion of each line
L=[
("Eh, kau tahu tak kenapa setiap rumah patut ada dumbbell?","+6%","+12Hz"),
("Hehehe! Sebab kalau kau nak badan fit, nak nampak lebih kemas dan ada aura orang yang jaga badan, kau kena mula dari sekarang!","+20%","+10Hz"),
("Takkan nak tunggu badan makin berlemak, baju makin ketat, baru nak fikir pasal workout?","+14%","+14Hz"),
("Bayangkan kau balik kerja, penat, malas nak keluar rumah. Nak pergi gym pun rasa macam nak pergi bulan!","+2%","-10Hz"),
("Sebab tu kau kena ada dumbbell dekat rumah!","+16%","+22Hz"),
("Nak train biceps? Boleh!","+12%","+10Hz"),
("Nak buat shoulder press? Boleh!","+14%","+18Hz"),
("Nak buat squat, bent-over row? Pun boleh!","+16%","+24Hz"),
("Pendek kata, dumbbell ni bukan sekadar besi untuk buat hiasan rumah!","+14%","+10Hz"),
("Dengan dumbbell, kau boleh latih pelbagai kumpulan otot seperti dada, bahu, lengan, belakang dan kaki. Tak perlu ruang besar pun, satu sudut kecil dekat rumah dah cukup!","+12%","+0Hz"),
("Bila kau konsisten workout, badan boleh jadi lebih kuat, otot lebih terbina dan penampilan pun boleh nampak lebih kemas.","+12%","+2Hz"),
("Nak ada aura orang yang fit? Jangan sekadar tengok orang lain workout. Kau sendiri kena mula!","+12%","+4Hz"),
("Rumah kau dah ada sofa, televisyen, peti ais. Tapi dumbbell tak ada lagi?","+8%","+16Hz"),
("Kalau belum ada, tekan bakul kuning sekarang dan jadikan dumbbell ni permulaan perjalanan fitness kau!","+16%","+18Hz"),
("Hahaha! Biar dumbbell yang berat, jangan alasan kau yang berat!","+8%","+14Hz"),
]
L[0]=(L[0][0][4:].capitalize(),)+L[0][1:]
# spoken respelling -> caption spelling (Osman misreads some English words)
SAY={'dumbbell':'dambel','workout':'wekaut','train':'trein','biceps':'baiseps'}
BACK={v:k for k,v in SAY.items()}
async def one(i,t,r,p):
    show=t
    for k,v in SAY.items(): t=t.replace(k,v)
    c=edge_tts.Communicate(t,V,rate=r,pitch=p,boundary="WordBoundary"); w=[]
    with open(f'{A}/vo_{i+1:02d}.mp3','wb') as f:
        async for ch in c.stream():
            if ch['type']=='audio': f.write(ch['data'])
            elif ch['type']=='WordBoundary': w.append([BACK.get(ch['text'],ch['text']),ch['offset']/1e7,(ch['offset']+ch['duration'])/1e7])
    return dict(text=show,words=w)
async def main():
    json.dump(await asyncio.gather(*[one(i,*l) for i,l in enumerate(L)]),open(f'{A}/words.json','w'),ensure_ascii=False,indent=0)
asyncio.run(main())
