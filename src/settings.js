/* Paramètres de l'appli, gardés sur l'appareil. */
const KEY="millefable_settings";
const reduced=()=>{try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
export const DEFAULTS={anim:!reduced()};
export function loadSettings(){
  try{const o=JSON.parse(localStorage.getItem(KEY))||{};
    // anciens réglages (deux interrupteurs) : on garde les animations si l'un des deux était actif
    if(o.anim===undefined&&(o.pageTurn!==undefined||o.uiAnim!==undefined))o.anim=o.pageTurn!==false||o.uiAnim!==false;
    return {anim:o.anim===undefined?DEFAULTS.anim:!!o.anim}}catch(e){return {...DEFAULTS}}
}
export function saveSettings(s){
  try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}
  applySettings(s);
  return s;
}
export function applySettings(s){
  document.body.classList.toggle("no-anim",!s.anim);
}
