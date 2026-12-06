# ARGENTIMATE · «Hay muchas formas de vivir la Navidad»
## Etapas 4 a 6: producción, montaje y entrega

*06/12/2026 · 9:16 · 1080×1920 · 24 fps · 59 s · H.264 + AAC · ≈ −12 LUFS*

### Entregable
- **`produccion/final/argentimate_navidad_9x16.mp4`**: el corto completo, para Reels, TikTok e Historias.
- **`produccion/final/escenas/`**: cada escena por separado, sin sonido, por si se quieren armar recortes.
- **`produccion/placa-final/placa_final.mp4`**: la placa del logo sola.

### Cómo se hizo
- **Ilustración y animación:** dibujo vectorial propio en capas, con filtros de pintura (gouache, grano de papel y bordes vivos), profundidad 2.5D, cámara, partículas (polvo, vapor, nieve, gotas, burbujas, luces de guirnalda) y animación de personajes. No se usó ninguna IA generativa de imagen.
- **Mates y productos:** son ilustraciones **derivadas de las fotos originales** de la tienda (`herramientas/ilustrar_producto.py`). Conservan silueta, proporciones, la guarda griega de la virola, costuras, bombilla, termo y caja; solo cambia el acabado pictórico. Esto se hizo por decisión del cliente.
  - Esc. 1 y 6: Imperial Suela
  - Esc. 2: Imperial Negro + bombilla + termo media manija
  - Esc. 3: Imperial Borravino
  - Esc. 4: Torpedo en caja de regalo y bombilla grabada
  - Esc. 6: Torpedo
- **Música original** (`herramientas/musica_corto.py`): Fa mayor, 72 bpm, con piano, cuerdas, chelo y glockenspiel, sintetizados con FluidSynth (banco de sonidos FluidR3 GM). Arco emocional: piano solo → entran las cuerdas en la familia → se vacía en Madrid → crece en el montaje → llega al punto más alto en el cierre → resuelve en la placa.
- **Ambiente sintetizado** (`herramientas/ambiente_corto.py`): chicharras, gorriones, la pava que silba, el agua sobre la yerba, el patio (chapoteos, murmullo, cubiertos), el viento de Madrid, el tono de videollamada, papel kraft, tijera, lápiz, el brindis, el golpe en la puerta y la bisagra.
- **Montaje** (`herramientas/montaje_final.sh`): fundidos de 0,4 s entre escenas. En la escena 5, los cortes van cada dos tiempos de la música.

### Estructura
| Escena | Tiempo | Planos |
|---|---|---|
| 1 · Tranquila | 0:00–0:08 | Cocina · Imperial Suela en la mesa · Tito al sol |
| 2 · En familia | 0:08–0:17 | Patio · La tía riendo · Imperial Negro con termo en la mesa |
| 3 · A la distancia | 0:17–0:26 | Madrid nevando · Borravino junto a la ventana · Videollamada con la familia |
| 4 · Para regalar | 0:26–0:34 | Manos con kraft · Caja con el torpedo · Bombilla grabada · Tarjeta «Para la próxima ronda. T.» |
| 5 · Un mismo compañero | 0:34–0:44 | Pava · Mate · Brindis · Lucía · Moño · La tía |
| 6 · Compartir | 0:44–0:53 | Tomás llega · Los dos mates en la mesa, abuelo y nieto charlando |
| Placa | 0:53–0:59 | Logo · «Esta Navidad, que nunca te falte un motivo para compartir.» · Feliz Navidad |

### Pendiente: voz en off
El corto funciona con música y ambiente, **pero todavía no tiene voz en off**. En este entorno no hay ninguna voz argentina natural, y una voz sintética rompería el tono. Cuando tengas la grabación (con el celular alcanza, en un lugar silencioso, siguiendo el texto y los tiempos del documento 01), yo la limpio, la ecualizo, la sincronizo y bajo la música debajo de la voz.

### Volver a renderizar
```bash
pip install scipy mido opencv-python-headless "rembg[cpu]"   # + apt: fluidsynth fluid-soundfont-gm
node herramientas/render_html.js produccion/escenas/e2.html salida/e2.mp4      # una escena
python3 herramientas/musica_corto.py produccion/audio/musica_corto.wav
python3 herramientas/ambiente_corto.py produccion/audio/ambiente_corto.wav produccion/audio/ambiente_escena1.wav
herramientas/montaje_final.sh salida/ produccion/ produccion/final/argentimate_navidad_9x16.mp4
```
