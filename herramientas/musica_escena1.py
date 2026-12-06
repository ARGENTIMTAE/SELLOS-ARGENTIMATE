# Piano de apertura (Fa mayor, 72 bpm). Melodía original. Genera MIDI → WAV con FluidSynth.
import mido, subprocess, sys
out=sys.argv[1]
bpm=72; tpb=480; mid=mido.MidiFile(ticks_per_beat=tpb); tr=mido.MidiTrack(); mid.tracks.append(tr)
tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)))
tr.append(mido.Message('program_change',program=0,channel=0))
tr.append(mido.Message('control_change',control=91,value=70,channel=0))  # reverb
ev=[]  # (tick, type, note, vel)
def n(beat,dur,note,vel):
    ev.append((int(beat*tpb),'on',note,vel)); ev.append((int((beat+dur)*tpb)-4,'off',note,0))
N=lambda s: {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[s[0]]+(1 if '#' in s else -1 if 'b' in s[1:2] else 0)+12*(int(s[-1])+1)
# mano izquierda: bajo + arpegio suave en corcheas (con pedal)
chords=[('F2',['C3','A3','C4','F3']),('E2',['C3','G3','C4','G3']),('D2',['A2','F3','A3','D4']),('Bb1',['F2','D3','F3','Bb3']),('F2',['C3','A3','C4','F3'])]
for b,(bass,arp) in enumerate(chords):
    t0=b*4; n(t0,4,N(bass),40)
    for i in range(8):
        n(t0+0.5*i+0.5,0.5 if i<7 else 1,N(arp[i%4]),30+(4 if i%4==0 else 0))
# mano derecha: melodía (entra en el compás 1, tiempo 2)
mel=[(1,1,'A4'),(2,1,'C5'),(3,1.0,'A4'),(4,2.5,'G4'),(6.5,0.5,'A4'),(7,1,'E4'),
     (8,1,'F4'),(9,1,'A4'),(10,2,'D5'),(12,2,'C5'),(14,1,'A4'),(15,1,'Bb4'),(16,4,'A4')]
for b,d,p in mel: n(b,d,N(p),52 if d>=2 else 46)
# pedal por compás
for b in range(5):
    ev.append((b*4*tpb+2,'cc64',127,0)); ev.append(((b+1)*4*tpb-10,'cc64',0,0))
ev.sort(key=lambda e:(e[0],0 if e[1]=='off' else 1)); last=0
for t,ty,a,v in ev:
    d=t-last; last=t
    if ty=='on': tr.append(mido.Message('note_on',note=a,velocity=v,time=d))
    elif ty=='off': tr.append(mido.Message('note_off',note=a,velocity=0,time=d))
    else: tr.append(mido.Message('control_change',control=64,value=a,time=d))
mid.save(out.replace('.wav','.mid'))
subprocess.run(['fluidsynth','-ni','-q','-g','0.7','-r','48000','-R','1','-C','0','-F',out,'/usr/share/sounds/sf2/FluidR3_GM.sf2',out.replace('.wav','.mid')],check=True)
print('ok',out)
