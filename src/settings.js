/* Paramètres de l'appli, gardés sur l'appareil. */
const KEY="millefable_settings";
const reduced=()=>{try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
export const DEFAULTS={pageTurn:!reduced(),uiAnim:!reduced()};
export function loadSettings(){
  try{return {...DEFAULTS,...(JSON.parse(localStorage.getItem(KEY))||{})}}catch(e){return {...DEFAULTS}}
}
export function saveSettings(s){
  try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}
  applySettings(s);
  return s;
}
export function applySettings(s){
  document.body.classList.toggle("no-anim",!s.uiAnim);
}
