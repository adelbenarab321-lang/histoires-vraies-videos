# Musique et bruitages originaux, entièrement synthétisés. usage : son.py <timing.json> <out.wav>
import sys,json,zlib,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;J=json.load(open(sys.argv[1]));D=J['D'];N=int((D+.05)*SR);R=np.random.default_rng(zlib.crc32(sys.argv[2].encode()))
mus=np.zeros(N+SR*4);fx=np.zeros(N+SR*4)
def T(d):return np.arange(int(d*SR))/SR
def put(b,s,t,g=1):
    i=int(t*SR)
    if i<0 or i>=len(b):return
    n=min(len(s),len(b)-i);b[i:i+n]+=s[:n]*g
hz=lambda m:440*2**((m-69)/12)
def filt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
def bruit(d):return R.standard_normal(int(d*SR))
def piano(m,d=2.2):
    t=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(1.3+.9*k))/k**1.5 for k in range(1,7))*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.08)
def celesta(m,d=1.8):
    t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*2.6)+.45*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*7)+.2*np.sin(2*np.pi*f*6.9*t)*np.exp(-t*14))*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.05)
def pluck(m,d=.7):
    t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*8)+.3*np.sin(6*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*6.5)*np.minimum(1,t/.003)
def nappe(ms,d):
    t=T(d);x=sum(np.sin(2*np.pi*hz(m)*(1+q)*t+R.random()*6)+.35*np.sin(4*np.pi*hz(m)*(1+q)*t) for m in ms for q in(-.0022,.0022));return x/len(ms)/2*np.minimum(1,t/.7)*np.minimum(1,(d-t)/.7)
def kick():t=T(.3);return np.sin(2*np.pi*(48*t+26*(1-np.exp(-t*28))/28*4))*np.exp(-t*13)
def clap():return filt(bruit(.16),[900,5000],'band')*np.exp(-T(.16)*30)
def shaker():return filt(bruit(.06),6000,'high')*np.exp(-T(.06)*60)
m=J['musique'];ton=int(R.integers(-3,4))
if m=='triste':
    b=60/72;seq=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]];mel=[76,74,72,71,69,72,71,67]
    for c in range(int(D/(4*b))+1):
        a=[x+ton for x in seq[c%4]];t0=c*4*b;put(mus,nappe([x for x in a[1:]],4*b+.6),t0,.3);put(mus,piano(a[0],3.5),t0,.5)
        for i,k in enumerate([1,2,3,2,1,2,3,2]):put(mus,piano(a[k]),t0+i*b/2,.26*(1+.15*R.standard_normal()))
        if c%2 or c>1:put(mus,piano(mel[(2*c)%8]+ton,3),t0,.42);put(mus,piano(mel[(2*c+1)%8]+ton,3),t0+2.5*b,.36)
elif m=='mystere':
    b=60/96;seq=[[50,62,65,69],[46,58,62,65],[43,58,62,67],[45,57,61,64]];gam=[74,77,79,81,82,86,84,81]
    for c in range(int(D/(4*b))+1):
        a=[x+ton for x in seq[c%4]];t0=c*4*b;put(mus,nappe([a[0],a[0]+12]+a[1:],4*b+.6),t0,.42);put(mus,pluck(a[0]-12,1.2),t0,.6);put(mus,pluck(a[0]-12,1.2),t0+2.5*b,.4)
        for i in range(8):
            if R.random()<.78:put(mus,celesta((a[1+int(R.integers(3))]+(12 if R.random()<.6 else 24))),t0+i*b/2,.17+.08*(i%4==0))
elif m=='joyeux':
    b=60/116;seq=[[48,60,64,67],[43,59,62,67],[45,60,64,69],[41,60,65,69]];pen=[72,74,76,79,81,84];last=2
    for c in range(int(D/(4*b))+1):
        a=[x+ton for x in seq[c%4]];t0=c*4*b
        for i in range(8):
            if i in(0,3,4,6,7):
                for k in a[1:]:put(mus,pluck(k),t0+i*b/2+R.random()*.012,.17)
            put(mus,shaker(),t0+i*b/2,.16)
        for i in(0,2):put(mus,kick(),t0+i*b,.75);put(mus,pluck(a[0]-12+(7 if i else 0),.9),t0+i*b,.7);put(mus,clap(),t0+(i+1)*b,.4)
        for i in(0,1.5,2.5,3):
            if R.random()<.8:last=int(np.clip(last+R.integers(-2,3),0,5));put(mus,celesta(pen[last]+ton,.8),t0+i*b,.26)
else:
    b=60/84
    for c in range(int(D/(4*b))+1):
        t0=c*4*b;r=[38,38,36,37][c%4]+ton;put(mus,nappe([r,r+7,r+12],4*b+.8),t0,.75);put(mus,nappe([r+24,r+25],4*b+.8),t0,.16)
        for i in range(8):put(mus,pluck(r+(12 if i%2 else 0),.3),t0+i*b/2,.42)
        for i in(0,2):put(mus,kick(),t0+i*b,.9)
def aboie():
    o=[]
    t=T(.17);f=420+260*np.sin(np.pi*t/.17);p=2*np.pi*np.cumsum(f)/SR;return filt(np.tanh(3*(np.sin(p)+.6*np.sin(2*p)+.4*np.sin(3*p)))+.3*bruit(.17),2600)*np.sin(np.pi*t/.17)**.6
def grogne(f0,d=.6):t=T(d);p=2*np.pi*np.cumsum(f0*(1+.15*np.sin(2*np.pi*2.2*t)))/SR;return filt(np.tanh(2.5*np.sin(p)+1.2*np.sin(2*p)+.4*bruit(d)),900)*np.sin(np.pi*t/d)*(.7+.3*np.sin(2*np.pi*26*t))
def boucle(x,g,rest):return x*g
def sfx(n,rest):
    d=max(.4,rest)
    if n=='whoosh':t=T(.34);return filt(bruit(.34),[500,3500],'band')*np.sin(np.pi*t/.34)**2*.5
    if n=='pop':t=T(.09);return np.sin(2*np.pi*(420*t+2600*t*t))*np.exp(-t*34)*.7
    if n=='ding':return celesta(88,1.2)*.5
    if n=='cristal':
        x=np.zeros(SR);[put(x,celesta(q,.7),i*.055,.35) for i,q in enumerate([84,88,91,96])];return x
    if n=='magie':
        x=np.zeros(int(1.5*SR));[put(x,celesta(q,.8),i*.05,.26) for i,q in enumerate([76,79,83,86,88,91,95,98,100])];return x
    if n=='snap':x=bruit(.12)*np.exp(-T(.12)*70);t=T(.2);y=np.zeros(int(.2*SR));y[:len(x)]+=filt(x,1200,'high')*1.2;return y+np.sin(2*np.pi*170*t)*np.exp(-t*30)*.8
    if n=='meche':t=T(1.4);return filt(bruit(1.4),4500,'high')*(.3+.7*(np.interp(t,np.linspace(0,1.4,60),R.random(60))))*.35*np.minimum(1,t/.2)
    if n=='choc':t=T(.3);return (np.sin(2*np.pi*120*t)*np.exp(-t*22)+filt(bruit(.3),1800)*np.exp(-t*35)*.8)*.7
    if n=='boom':t=T(1.3);return np.tanh(2*(np.sin(2*np.pi*(38*t+9*(1-np.exp(-t*8))))*np.exp(-t*3)+filt(bruit(1.3),420)*np.exp(-t*4)*1.6))*.8
    if n=='tampon':t=T(.35);return np.tanh(3*(np.sin(2*np.pi*75*t)*np.exp(-t*16)+filt(bruit(.35),900)*np.exp(-t*28)))*.9
    if n=='page':t=T(.25);return filt(bruit(.25),[1800,8000],'band')*np.sin(np.pi*t/.25)*.4
    if n=='galet':t=T(.1);return (np.sin(2*np.pi*900*t)+np.sin(2*np.pi*1370*t))*np.exp(-t*70)*.4
    if n=='craie':t=T(.7);return filt(bruit(.7),[2500,6000],'band')*(np.sin(2*np.pi*7*t)>0)*.2
    if n=='porte':t=T(.4);return (np.sin(2*np.pi*95*t)*np.exp(-t*14)+filt(bruit(.4),700)*np.exp(-t*20))*.6
    if n=='glou':t=T(.14);return np.sin(2*np.pi*(260*t+1100*t*t))*np.sin(np.pi*t/.14)*.6
    if n=='goutte':t=T(.35);return np.sin(2*np.pi*(1250*t-900*t*t))*np.exp(-t*17)*.4
    if n=='coeur':
        x=np.zeros(int(d*SR));[put(x,kick(),q+e,g) for q in np.arange(0,d-.4,.85) for e,g in((0,.9),(.2,.6))];return x
    if n=='bulles':
        x=np.zeros(int(1.3*SR));[put(x,sfx('glou',1),R.random()*1,.35) for _ in range(9)];return x
    if n=='aboie':return aboie()*.55
    if n=='grogne':return grogne(85,.8)*.7
    if n=='grogne_petit':return grogne(210,.45)*.45
    if n=='corne':t=T(1.3);return filt(np.sign(np.sin(2*np.pi*92*t))+np.sign(np.sin(2*np.pi*117*t)),600)*np.minimum(1,t/.1)*np.minimum(1,(1.3-t)/.3)*.35
    if n=='mouette':
        x=np.zeros(int(.9*SR))
        for i in range(3):t=T(.22);f=1500-900*t/.22*.5;put(x,np.sin(2*np.pi*np.cumsum(f)/SR+2*np.sin(2*np.pi*38*t))*np.sin(np.pi*t/.22),i*.27,.22)
        return x
    if n=='clap':return sfx('snap',1)
    if n=='caisse':
        x=np.zeros(SR);put(x,celesta(93,.8),.0,.5);put(x,celesta(98,.9),.09,.5);put(x,clap(),0,.5);return x
    if n=='rire':
        x=np.zeros(SR)
        for i in range(5):t=T(.11);put(x,filt(np.sign(np.sin(2*np.pi*(560-i*35)*t)),2200)*np.sin(np.pi*t/.11),i*.15,.2)
        return x
    if n=='tambour':
        x=np.zeros(int(1.3*SR));[put(x,(np.sin(2*np.pi*210*T(.09))*np.exp(-T(.09)*45)+.4*filt(bruit(.09),3000)*np.exp(-T(.09)*60)),q,.6+.3*(i%4==0)) for i,q in enumerate(np.arange(0,1.15,.0717))];return x
    if n in('foule','foule_joie'):
        e=1.6;x=np.zeros(int(e*SR));t=T(e)
        for _ in range(16):
            f=R.uniform(260,620)*(1+.25*np.sin(np.pi*t/e))*(1+.03*np.sin(2*np.pi*R.uniform(4,7)*t+R.random()*6));p=2*np.pi*np.cumsum(f)/SR;x+=filt(np.tanh(2*np.sin(p)),[500,2600],'band')*np.sin(np.pi*t/e)*.05
        return x+filt(bruit(e),[700,3000],'band')*np.sin(np.pi*t/e)*.1
    if n=='train':
        e=min(d,3.2);x=np.zeros(int(e*SR));t=T(e);x+=filt(bruit(e),260)*np.sin(np.pi*t/e)*1.6
        for q in np.arange(.1,e-.2,.42):put(x,sfx('choc',1),q,.3);put(x,sfx('choc',1),q+.11,.25)
        return x*.8
    if n=='mer':t=T(d);return filt(bruit(d),900)*(.45+.4*np.sin(2*np.pi*t/3.4))*np.minimum(1,t/.2)*np.minimum(1,(d-t)/.2)*.3
    if n=='vent':t=T(d);return filt(bruit(d),[200,800],'band')*(.6+.4*np.sin(2*np.pi*t/2.3))*np.minimum(1,t/.3)*np.minimum(1,(d-t)/.3)*.35
    if n=='pluie':t=T(d);return filt(bruit(d),[1200,7000],'band')*np.minimum(1,t/.2)*np.minimum(1,(d-t)/.2)*.13
    if n=='horloge':
        x=np.zeros(int(d*SR));[put(x,filt(bruit(.03),2500,'high')*np.exp(-T(.03)*160),q,.7) for q in np.arange(.05,d-.1,.25)];return x
    print('bruitage inconnu',n);return np.zeros(10)
for i,b in enumerate(J['beats']):
    if i:put(fx,sfx('whoosh',1),b['t0']-.12,.55)
    put(fx,sfx('pop',1),b['t0']+.04,.5)
    for n,o in b['sfx']:put(fx,sfx(n,b['d']-o),b['t0']+o,.85)
    if b['say'] and not b.get('vd'):
        for q in np.arange(b['t0']+.3,b['t0']+b['d']*.7,.105):t=T(.075);f=R.choice([330,370,415,440,494]);put(fx,filt(np.sign(np.sin(2*np.pi*f*t)),1800)*np.sin(np.pi*t/.075),q,.16)
ir=bruit(1.6)*np.exp(-T(1.6)*3.8);ir/=np.sqrt((ir**2).sum());wet=fftconvolve(mus,ir)[:len(mus)]
mus=(mus*.8+wet*.35);mus/=np.abs(mus).max()+1e-9;rms=np.sqrt((mus[:N]**2).mean());mus*=.105/rms
vx=np.zeros(len(mus));duck=np.ones(len(mus))
for k,b in enumerate(J['beats']):
    if b.get('vd'):
        import soundfile as sf
        s,_=sf.read(f"out/voix/{J['id']}_{k}.wav",dtype='float64');i=int((b['t0']+.22)*SR);put(vx,s,b['t0']+.22);duck[max(0,i-int(.1*SR)):i+len(s)+int(.15*SR)]=.36
if vx.any():k=int(.12*SR);duck=np.convolve(duck,np.ones(k)/k,mode='same')
x=np.tanh((mus*duck+fx*.55*(.55+.45*duck)+vx*1.25)[:N]*1.15);x*=.89/max(.89,np.abs(x).max());f=int(.6*SR);x[-f:]*=np.linspace(1,.0,f)**.7
d=int(.012*SR);st=np.stack([x,np.concatenate([np.zeros(d),x[:-d]])*.35+x*.65],1);wavfile.write(sys.argv[2],SR,(st*32000).astype(np.int16))
