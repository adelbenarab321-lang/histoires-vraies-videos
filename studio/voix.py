# Voix du narrateur, gratuite : Piper fr_FR-tom-medium (modèle libre, tourne sur place, aucun crédit).
# usage : voix.py <out/ID_voix.json>   ({"id":..., "lignes":[...]}) → out/voix/ID_k.wav + durées (JSON, dernière ligne)
import sys,os,re,json,subprocess,numpy as np
SR=44100
EQ="highpass=f=70,equalizer=f=180:t=q:w=1:g=3,equalizer=f=3500:t=q:w=1:g=2,acompressor=threshold=-18dB:ratio=3"
# Prononciations à corriger (vérifiées avec le phonémiseur). Ajouter ici les noms propres mal lus.
DIRE=[(r"longyearbyen","longue-yirbiène"),(r"monowi","monowaï"),(r"nebraska","nébraska"),(r"\b21 ?h\b","vingt et une heures"),(r"\b1 ?h\b","une heure"),(r"les chats aussi","les chats, aussi,"),(r"\belsie\b","elsi"),(r"\brudy\b","roudi"),(r"\bkm\b","kilomètres"),(r"(\d+) ?h\b",r"\1 heures"),(r"\bhp\b","harry potter"),(r"\bharry\b","ari"),(r"\bpotter\b","potteur"),(r"\bgrint\b","grinnte"),(r"kanakuri","kanakouri"),(r"\bron\b","ronne"),(r"oregon","orégon"),(r"coober pedy","koubeur pédi"),(r"flitwick","flitouik")]
def modele():
    nom="vits-piper-fr_FR-tom-medium"
    for d in [os.environ.get("VOIX_DIR",""),os.path.expanduser("~/voices/"+nom),"/home/claude/voices/"+nom,os.path.join(os.path.dirname(os.path.abspath(__file__)),".voix",nom)]:
        if d and os.path.exists(os.path.join(d,"fr_FR-tom-medium.onnx")):return d
    d=os.path.join(os.path.dirname(os.path.abspath(__file__)),".voix");os.makedirs(d,exist_ok=True)
    subprocess.run(f"curl -sL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/{nom}.tar.bz2 | tar xj -C '{d}'",shell=True,check=True)
    return os.path.join(d,nom)
def propre(t):
    t=re.sub(r"(?<=\d) (?=\d{3}\b)","",t)
    t=t.replace("*","").replace("«","").replace("»","").replace("…","... ").replace(" : ",", ").replace("’","'")
    t=re.sub(r"[^\w\s.,;:!?'\-()%]","§",t,flags=re.U);t=re.sub(r"\s*§[§\s]*(?=[A-ZÀ-ÖØ-Þ])",". ",t).replace("§","");t=re.sub(r"([.!?,;:])\s*\.",r"\1",t).lower()
    for a,b in DIRE:t=re.sub(a,b,t)
    return re.sub(r"\s+"," ",t).strip(" ,")
def coupe(s):
    w=int(.02*SR);env=np.sqrt(np.convolve(s.astype(np.float64)**2,np.ones(w)/w,mode="same"));nz=np.where(env>env.max()*.012)[0]
    s=s[max(0,nz[0]-int(.03*SR)):min(len(s),nz[-1]+int(.16*SR))].copy();n=int(.01*SR);s[:n]*=np.linspace(0,1,n);s[-n*6:]*=np.linspace(1,0,n*6);return s
if __name__=="__main__":
    J=json.load(open(sys.argv[1]));os.makedirs("out/voix",exist_ok=True)
    if "--texte" in sys.argv:
        for l in J["lignes"]:print(propre(l))
        sys.exit()
    try:import sherpa_onnx,soundfile as sf
    except ImportError:
        subprocess.run([sys.executable,"-m","pip","install","-q","--break-system-packages","sherpa-onnx<2","soundfile"],check=True);import sherpa_onnx,soundfile as sf
    d=modele();tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f"{d}/fr_FR-tom-medium.onnx",lexicon="",tokens=f"{d}/tokens.txt",data_dir=f"{d}/espeak-ng-data"),provider="cpu",num_threads=2)))
    du=[]
    for k,l in enumerate(J["lignes"]):
        t=propre(l);f=f"out/voix/{J['id']}_{k}.wav"
        if os.path.exists(f):os.remove(f)
        if not re.search(r"\w",t):du.append(0);continue
        au=tts.generate(t,sid=0,speed=float(J.get("vitesse") or 1.05));tmp=f"/tmp/_voix_{os.getpid()}.wav";sf.write(tmp,np.array(au.samples,np.float32),au.sample_rate)
        raw=subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-i",tmp,"-af",EQ,"-ac","1","-ar",str(SR),"-f","f32le","-"],stdout=subprocess.PIPE,check=True).stdout
        os.remove(tmp);s=coupe(np.frombuffer(raw,np.float32).copy());assert len(s)/SR>.035*len(t),f"voix trop courte : {t}";s*=.16/(np.sqrt((s**2).mean())+1e-9);sf.write(f,np.clip(s,-1,1),SR);du.append(round(len(s)/SR,3))
    print(json.dumps(du))
