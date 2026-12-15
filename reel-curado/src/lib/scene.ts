import {useCurrentFrame} from 'remotion';
import {SCENES, SceneKey} from '../timeline';

/** frame local + frame global de la escena */
export const useScene = (key: SceneKey) => {
  const f = useCurrentFrame();
  return {f, g: f + SCENES[key].from};
};
