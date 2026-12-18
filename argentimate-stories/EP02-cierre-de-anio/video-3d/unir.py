"""Une los clips de Canva en el Reel final (1080x1920), con fundidos cortos y la placa final."""
import subprocess
# (archivo, desde, hasta): cortes elegidos según dónde termina el habla de cada clip
CLIPS = [('clips/clip1.mp4', 0.0, 13.8), ('clips/clip2.mp4', 0.0, 13.5), ('clips/clip3.mp4', 0.0, 11.0),
         ('clips/clip4.mp4', 0.0, 13.5), ('clips/clip5.mp4', 0.0, 13.2), ('clips/clip6.mp4', 0.0, 11.0),
         ('clips/clip7.mp4', 0.0, 15.08)]
ENDCARD = ('../video/EP02-esto-recien-empieza.mp4', 72.9, 76.6)  # placa final del Ep. 2 (logo + "ESTO RECIÉN EMPIEZA.")
XF = 0.25
inputs, fc = [], []
items = CLIPS + [ENDCARD]
for i, (f, a, b) in enumerate(items):
    inputs += ['-i', f]
    fc.append(f'[{i}:v]trim={a}:{b},setpts=PTS-STARTPTS,scale=-2:1920:flags=lanczos,crop=1080:1920,fps=30,format=yuv420p,setsar=1[v{i}]')
    fc.append(f'[{i}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-1.5:LRA=11[a{i}]')
dur = [b - a for _, a, b in items]
cur_v, cur_a, t = 'v0', 'a0', dur[0]
for i in range(1, len(items)):
    off = t - XF
    fc.append(f'[{cur_v}][v{i}]xfade=transition=fade:duration={XF}:offset={off:.3f}[x{i}]')
    fc.append(f'[{cur_a}][a{i}]acrossfade=d={XF}[y{i}]')
    cur_v, cur_a, t = f'x{i}', f'y{i}', t + dur[i] - XF
cmd = ['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(fc), '-map', f'[{cur_v}]', '-map', f'[{cur_a}]',
       '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', 'EP02-esto-recien-empieza-3D.mp4']
subprocess.run(cmd, check=True)
print('duración aprox. %.1f s' % t)
