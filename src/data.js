export const THEME_ART={"Dragons": "<path d=\"M6 44c0-14 8-22 20-24l6-12 6 10c12 0 20 8 20 20 0 10-6 16-16 16H20C12 54 6 52 6 44z\" fill=\"#1B1A3F\"/><path d=\"M40 12l8-6-2 12z\" fill=\"#1B1A3F\"/><circle cx=\"38\" cy=\"28\" r=\"4.5\" fill=\"#fff\"/><circle cx=\"39\" cy=\"28\" r=\"2.2\" fill=\"#1B1A3F\"/><path d=\"M12 46l4 6 4-6 4 6 4-6\" fill=\"#fff\"/><circle cx=\"12\" cy=\"38\" r=\"1.8\" fill=\"#fff\"/><path d=\"M58 36c3-2 4 1 5 4-3 0-5-1-5-4z\" fill=\"#1B1A3F\"/>", "Voyage dans l’espace": "<path d=\"M32 4c9 8 11 20 8 36H24C21 24 23 12 32 4z\" fill=\"#1B1A3F\"/><circle cx=\"32\" cy=\"22\" r=\"5\" fill=\"#fff\"/><path d=\"M24 34L14 46l10-2zM40 34l10 12-10-2z\" fill=\"#1B1A3F\"/><path d=\"M28 44h8l-4 14z\" fill=\"#fff\"/><circle cx=\"52\" cy=\"12\" r=\"2\" fill=\"#1B1A3F\"/><circle cx=\"10\" cy=\"20\" r=\"1.6\" fill=\"#1B1A3F\"/>", "Pirates": "<path d=\"M6 40h52l-8 14H14z\" fill=\"#1B1A3F\"/><path d=\"M32 8v32\" stroke=\"#1B1A3F\" stroke-width=\"3\"/><path d=\"M34 10l16 22H34z\" fill=\"#fff\"/><path d=\"M30 14L16 32h14z\" fill=\"#1B1A3F\"/><path d=\"M32 8l9 3-9 3z\" fill=\"#1B1A3F\"/>", "Dinosaures": "<path d=\"M6 42c8 0 10-4 16-4h20c4-14 4-26 12-26 4 0 6 3 4 6l-6 2c-2 6-2 14 0 22h-6v8h-6l-2-8H26l-2 8h-6l-2-8c-4 0-8 2-10 2z\" fill=\"#1B1A3F\"/><circle cx=\"54\" cy=\"14\" r=\"1.8\" fill=\"#fff\"/><path d=\"M26 34l3-4 3 4 3-4 3 4\" stroke=\"#fff\" stroke-width=\"2\" fill=\"none\"/>", "Châteaux et chevaliers": "<path d=\"M8 56V24h8v-6h6v6h6v-6h8v6h6v-6h6v6h8v32z\" fill=\"#1B1A3F\"/><path d=\"M26 56V42a6 6 0 0 1 12 0v14z\" fill=\"#fff\"/><path d=\"M32 18V6l10 4-10 4\" fill=\"#1B1A3F\"/><rect x=\"14\" y=\"30\" width=\"5\" height=\"8\" rx=\"2\" fill=\"#fff\"/><rect x=\"45\" y=\"30\" width=\"5\" height=\"8\" rx=\"2\" fill=\"#fff\"/>", "Sous la mer": "<path d=\"M8 32c8-14 26-16 38-2l10-10v24L46 34C34 48 16 46 8 32z\" fill=\"#1B1A3F\"/><circle cx=\"20\" cy=\"29\" r=\"3\" fill=\"#fff\"/><path d=\"M30 28c3 3 3 7 0 10\" stroke=\"#fff\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"14\" cy=\"12\" r=\"3\" fill=\"none\" stroke=\"#1B1A3F\" stroke-width=\"2\"/><circle cx=\"22\" cy=\"6\" r=\"2\" fill=\"none\" stroke=\"#1B1A3F\" stroke-width=\"2\"/>", "Super-héros": "<path d=\"M14 10h36l-4 30c-1 6-8 12-14 14-6-2-13-8-14-14z\" fill=\"#1B1A3F\"/><path d=\"M32 18l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z\" fill=\"#fff\"/>", "Princes et princesses": "<path d=\"M8 46L6 18l14 14 12-20 12 20 14-14-2 28z\" fill=\"#1B1A3F\"/><rect x=\"8\" y=\"48\" width=\"48\" height=\"8\" rx=\"3\" fill=\"#1B1A3F\"/><circle cx=\"6\" cy=\"16\" r=\"3\" fill=\"#1B1A3F\"/><circle cx=\"32\" cy=\"10\" r=\"3\" fill=\"#1B1A3F\"/><circle cx=\"58\" cy=\"16\" r=\"3\" fill=\"#1B1A3F\"/><circle cx=\"20\" cy=\"52\" r=\"2\" fill=\"#fff\"/><circle cx=\"32\" cy=\"52\" r=\"2\" fill=\"#fff\"/><circle cx=\"44\" cy=\"52\" r=\"2\" fill=\"#fff\"/>"};
export const THEMES=[
  {n:"Dragons",c:"#FF8A3D"},{n:"Voyage dans l’espace",c:"#A68BFF"},
  {n:"Pirates",c:"#FFCF33"},{n:"Dinosaures",c:"#9BE04A"},
  {n:"Châteaux et chevaliers",c:"#FF7FB0"},{n:"Sous la mer",c:"#5AC8FF"},
  {n:"Super-héros",c:"#FF6B6B"},{n:"Princes et princesses",c:"#F5B942"}
];
export const AGES=["3-4 ans","5-6 ans","7-9 ans","10-12 ans"];
export const DUREES=[
  {n:"2 minutes",mots:450,scenes:4,d:"Une courte histoire, 4 dessins"},
  {n:"5 minutes",mots:1000,scenes:6,d:"Le bon format du soir, 6 dessins"},
  {n:"10 minutes",mots:1800,scenes:8,d:"Une grande aventure, 8 dessins"}
];
/* couleur de fond et couleur du texte pour chaque étape */
export const STEPS=[
  {bg:"#3B5BFF",on:"#fff",t:"De quoi parle l’histoire ?",h:"Choisis un thème dans la liste."},
  {bg:"#E8458C",on:"#fff",t:"Quel âge a l’enfant ?",h:"Les mots et les phrases s’adaptent à son âge."},
  {bg:"#8B5CF6",on:"#fff",t:"Comment s’appelle le héros ?",h:"Étape facultative. Le prénom apparaît dans l’histoire."},
  {bg:"#FFCF33",on:"#1B1A3F",t:"Combien de temps ?",h:"Plus l’histoire est longue, plus il y a de dessins."},
  {bg:"#2BD1A8",on:"#1B1A3F",t:"Sous quelle forme ?",h:"Pour l’instant, on lit. L’audio et la vidéo arrivent."}
];
export const KEYS=["theme","age",null,"duree","format"];
export const CHIPS=["#FFCF33","#FF7FB0","#2BD1A8","#A68BFF","#FF8A3D","#9BE04A"];
export const PHRASES=[
  "Les personnages se réveillent…",
  "L’auteur cherche les premiers mots…",
  "Le décor se met en place…",
  "Les crayons de couleur sont sortis…"
];
export const SHAPES=[
  '<circle cx="32" cy="32" r="26" fill="#fff"/>',
  '<path d="M32 6 58 56H6z" fill="#fff"/>',
  '<rect x="8" y="8" width="48" height="48" rx="10" fill="#fff"/>',
  '<path d="M6 40a13 13 0 0 1 26 0 13 13 0 0 1 26 0v6H6z" fill="#fff"/>',
  '<path d="M32 4 39 25 60 25 43 38 50 59 32 46 14 59 21 38 4 25 25 25z" fill="#fff"/>',
  '<path d="M32 4 60 32 32 60 4 32z" fill="#fff"/>'
];
export const DECO='<svg class="deco" viewBox="0 0 170 150" aria-hidden="true">'+
  '<circle cx="120" cy="52" r="46" fill="#fff" opacity=".22"/>'+
  '<path d="M60 128 100 60 140 128z" fill="#1B1A3F" opacity=".14"/>'+
  '<rect x="128" y="96" width="34" height="34" rx="9" fill="#fff" opacity=".3"/></svg>';
export const FALLBACK_SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#DDE6FF"/><circle cx="300" cy="80" r="40" fill="#FFCF33"/><circle cx="90" cy="60" r="18" fill="#fff"/><circle cx="112" cy="66" r="14" fill="#fff"/><path d="M0 190q90-70 190-10t210-20v100H0z" fill="#2BD1A8"/><path d="M0 225q120-55 230-5t170-15v55H0z" fill="#3B5BFF"/></svg>';
