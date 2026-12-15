import '@fontsource/glacial-indifference/latin-400.css';
import '@fontsource/glacial-indifference/latin-700.css';
import {continueRender, delayRender} from 'remotion';

const handle = delayRender('Cargando Glacial Indifference');
const sample = 'Primer mate ¿¡áéíóúñ° 24';
Promise.all([
  document.fonts.load(`400 40px "Glacial Indifference"`, sample),
  document.fonts.load(`700 40px "Glacial Indifference"`, sample),
])
  .then(() => continueRender(handle))
  .catch(() => continueRender(handle));
