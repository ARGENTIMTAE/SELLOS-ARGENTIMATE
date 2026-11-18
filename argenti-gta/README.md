# Argentimate × Mate City — historia IG 3D (Remotion + React Three Fiber)

Video vertical 1080×1920, 30 fps, 14 s, con sonido. Argenti (la mascota, modelada en 3D con
geometrías de Three.js) corre por una calle estilo Miami al atardecer, junta los 5 mates de la
marca como pickups y cierra con "¡MISIÓN CUMPLIDA!" + placa final con los productos.

Escena original inspirada en la estética de una ciudad costera al atardecer: no usa logos,
tipografías, personajes ni assets de Rockstar/GTA.

## Comandos

```bash
npm i
npx remotion studio                       # preview
npx remotion render ArgentiMateCity out/argenti-mate-city.mp4 --codec=h264 --crf=16
npx remotion still ArgentiMateCity out/f.png --frame=150     # un frame
python3 scripts/make_audio.py src/timeline.json public/audio/soundtrack.wav   # regenerar audio
```

`remotion.config.ts` apunta al Chromium headless del contenedor y usa WebGL por software
(`swangle`). En otra máquina borrá `setBrowserExecutable(...)` y, si tenés GPU, usá `angle`.

## Estructura

| Archivo | Qué hace |
|---|---|
| `src/timeline.json` | Tiempos (frames) compartidos entre video y audio: carrera, pickups, banner, placa final |
| `src/scene/Argenti.tsx` | Personaje: cuerpo-mate (lathe), cara con textura (ojo + guiño), virola metálica PBR, bombilla, brazos/piernas de goma, guantes, zapatos, rim azul #1E4FD8 |
| `src/scene/World.tsx` | Cielo atardecer (shader), calle, veredas, edificios art déco con neones, palmeras instanciadas, faroles, autos, carteles |
| `src/scene/Pickups.tsx` | Los 5 mates como pickups (foto real sin fondo, sin tone mapping ni niebla para no alterarlos) |
| `src/scene/PostFX.tsx` | Post: SMAA, profundidad de campo, bloom, tone mapping Neutral, viñeta |
| `src/lib/camera.ts` | Cámara en tercera persona (intro → seguimiento tipo GTA → plano final) |
| `src/hud/Hud.tsx` | HUD HTML: minimapa cuadrado, estrellas, dinero, contador, avisos, subtítulos, títulos, placa final |
| `scripts/make_audio.py` | Banda sonora y SFX 100% sintetizados (sin samples ni música de terceros) |

## Assets

- `assets-src/` — originales recibidos (mascota y fotos de mates).
- `public/mates/mate1..5.png` — los mismos píxeles de las fotos; solo se quitó el fondo (rembg/isnet) y se recortó.
- `public/fonts/` — Anton, Barlow Condensed y Baloo 2 (Google Fonts, SIL OFL), locales para render offline.
- Si agregás `public/argenti.glb`, se puede reemplazar el personaje procedural por el modelo (ver `Argenti.tsx`).
