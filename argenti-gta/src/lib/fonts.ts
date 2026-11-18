import { staticFile } from "remotion";

// Fonts are bundled locally (public/fonts, SIL Open Font License) so renders work offline.
const FACES: [string, string, string, string][] = [
  ["Anton", "Anton-400.woff2", "400", "normal"],
  ["Barlow Condensed", "BarlowCondensed-600.woff2", "600", "normal"],
  ["Barlow Condensed", "BarlowCondensed-800.woff2", "800", "normal"],
  ["Barlow Condensed", "BarlowCondensed-800i.woff2", "800", "italic"],
  ["Baloo 2", "Baloo2-800.woff2", "700 800", "normal"],
];

export const FONT_TITLE = "Anton";
export const FONT_HUD = "Barlow Condensed";
export const FONT_ROUND = "Baloo 2";

export const fontsReady = Promise.all(
  FACES.map(async ([family, file, weight, style]) => {
    const f = new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format("woff2")`, { weight, style });
    await f.load();
    document.fonts.add(f);
  }),
);
