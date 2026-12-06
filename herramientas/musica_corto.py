# Banda sonora original del corto (Fa mayor, 72 bpm, 18 compases ≈ 60 s). MIDI → WAV con FluidSynth.
import mido, subprocess, sys
out=sys.argv[1]; bpm=72; tpb=480
mid=mido.MidiFile(ticks_per_beat=tpb)
N=lambda s: {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[s[0]]+(1 if s[1:2]=='#' else -1 if s[1:2]=='b' else 0)+12*(int(s[-1])+1)
ev={}  # canal -> lista
def n(ch,beat,dur,note,vel):
    ev.setdefault(ch,[]).append((int(beat*tpb),'on',N(note) if isinstance(note,str) else note,int(vel)))
    ev[ch].append((int((beat+dur)*tpb)-6,'off',N(note) if isinstance(note,str) else note,0))
def cc(ch,beat,c,v): ev.setdefault(ch,[]).append((int(beat*tpb),'cc',c,int(v)))
# acordes por compás: (bajo, arpegio/voicing)
CH=[('F2',['C3','A3','C4','F3']),('E2',['C3','G3','C4','G3']),('D2',['A2','F3','A3','D4']),('Bb1',['F2','D3','F3','Bb3']),
    ('F2',['C3','A3','C4','F3']),('E2',['C3','G3','C4','G3']),('D2',['A2','F3','A3','D4']),('C2',['G2','E3','G3','C4']),
    ('Bb1',['F2','D3','F3','Bb3']),('A1',['F2','C3','F3','A3']),('G1',['D3','G3','Bb3','D4']),('C2',['G2','E3','G3','C4']),
    ('D2',['A2','F3','A3','D4']),('Bb1',['F2','D3','F3','Bb3']),('F2',['C3','A3','C4','F3']),('C2',['G2','E3','G3','C4']),
    ('Bb1',['F2','D3','F3','Bb3']),('F2',['C3','A3','C4','F3'])]
# dinámica por compás (piano izquierda, cuerdas, chelo)
PV=[30,32,34,34,34,32,26,26,30,32,36,38,40,42,44,42,38,32]
SV=[0,0,34,40,46,44,22,22,34,40,54,62,70,80,88,84,74,62]
CV=[0,0,0,0,0,0,0,0,40,44,52,58,64,72,78,74,66,56]
# canales: 0 piano, 1 cuerdas (acordes), 2 chelo, 3 cuerdas (melodía), 4 glockenspiel
for ch,prog in [(0,0),(1,48),(2,42),(3,49),(4,9)]:
    ev.setdefault(ch,[]).append((0,'pc',prog,0)); cc(ch,0,91,72); cc(ch,0,93,30)
cc(1,0,10,50); cc(2,0,10,58); cc(3,0,10,70); cc(4,0,10,64); cc(0,0,10,64)
for b,(bass,arp) in enumerate(CH):
    t0=b*4
    last=(b==17)
    n(0,t0,4 if not last else 6,bass,PV[b]+8)
    if not last:
        for i in range(8): n(0,t0+0.5*i+0.5,0.5 if i<7 else 1,arp[i%4],PV[b]+(4 if i%4==0 else 0))
    else:
        for i,nt in enumerate(arp): n(0,t0+i*0.25,6,nt,PV[b])
    if SV[b]:
        if b in (6,7):   # Madrid: las cuerdas quedan en una sola nota aguda, muy suave
            n(1,t0,4,arp[2][:-1]+str(int(arp[2][-1])+2),SV[b])
        else:
            for nt in arp[1:]: n(1,t0,4 if not last else 6,nt[:-1]+str(int(nt[-1])+1),SV[b])
    if CV[b]: n(2,t0,4 if not last else 6,bass[:-1]+str(int(bass[-1])+1),CV[b])
    # pedal del piano
    ev[0].append((t0*tpb+3,'cc',64,127)); ev[0].append(((t0+4)*tpb-12,'cc',64,0))
# entrada suave de las cuerdas a mitad del compás 2 (familia)
# melodía (piano hasta el compás 9; cuerdas desde el 10)
MEL=[(1,1,'A4'),(2,1,'C5'),(3,1,'A4'),(4,2.5,'G4'),(6.5,.5,'A4'),(7,1,'E4'),(8,1,'F4'),(9,1,'A4'),(10,2,'D5'),
     (12,2,'C5'),(14,1,'A4'),(15,1,'Bb4'),(16,3,'A4'),(19,1,'C5'),(20,2,'G4'),(22,1,'E4'),(23,1,'G4'),
     (24,3,'F4'),(27,1,'A4'),(28,2,'G4'),(30,2,'E4'),(32,1,'D4'),(33,1,'F4'),(34,2,'Bb4'),(36,2,'A4'),(38,1,'C5'),(39,1,'F5'),
     (40,2,'D5'),(42,1,'C5'),(43,1,'Bb4'),(44,2,'C5'),(46,1,'E5'),(47,1,'G5'),(48,3,'F5'),(51,1,'E5'),
     (52,2,'D5'),(54,1,'C5'),(55,1,'D5'),(56,2,'C5'),(58,1,'A5'),(59,1,'G5'),(60,3,'G5'),(63,1,'F5'),(64,2,'F5'),(66,2,'E5'),(68,6,'F5')]
for b,d,p in MEL:
    bar=int(b//4)
    if bar<10: n(0,b,d,p,(52 if d>=2 else 46) if bar not in (6,7) else 40)
    else:
        n(3,b,d,p,min(100,SV[bar]+18)); n(0,b,d,p,40)  # cuerdas cantan, el piano dobla suave
# glockenspiel navideño en la placa final
for b,p in [(64.5,'A5'),(65.5,'C6'),(66.5,'F6'),(68,'A6'),(68.5,'F6'),(69,'C6')]: n(4,b,1.5,p,42)
for ch,lst in ev.items():
    tr=mido.MidiTrack(); mid.tracks.append(tr)
    if ch==0: tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)))
    lst.sort(key=lambda e:(e[0],0 if e[1] in('off','pc') else 1)); last=0
    for t,ty,a,v in lst:
        d=max(0,t-last); last=max(last,t)
        if ty=='on': tr.append(mido.Message('note_on',channel=ch,note=a,velocity=v,time=d))
        elif ty=='off': tr.append(mido.Message('note_off',channel=ch,note=a,velocity=0,time=d))
        elif ty=='pc': tr.append(mido.Message('program_change',channel=ch,program=a,time=d))
        else: tr.append(mido.Message('control_change',channel=ch,control=a,value=v,time=d))
mid.save(out.replace('.wav','.mid'))
subprocess.run(['fluidsynth','-ni','-q','-g','0.55','-r','48000','-R','1','-C','1','-F',out,'/usr/share/sounds/sf2/FluidR3_GM.sf2',out.replace('.wav','.mid')],check=True)
print('ok',out)
