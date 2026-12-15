/* Couleurs et motifs de couverture : une base par thème, nuancée par l'histoire
   (teinte dominante du premier dessin + graine tirée du titre). */
const BASE={
  "dragons":{a:"#E8590C",b:"#8A2A0B",acc:"#FFD166",m:"flame"},
  "voyage dans l'espace":{a:"#3B3FA8",b:"#12104A",acc:"#FFD166",m:"star"},
  "pirates":{a:"#12809E",b:"#0A3F57",acc:"#FFCF33",m:"wave"},
  "dinosaures":{a:"#3F9D3C",b:"#1F5A2A",acc:"#E9F57A",m:"leaf"},
  "châteaux et chevaliers":{a:"#C2457F",b:"#6E1D49",acc:"#FFE08A",m:"flag"},
  "sous la mer":{a:"#1597D8",b:"#07507F",acc:"#BFF2FF",m:"bubble"},
  "super-héros":{a:"#E5484D",b:"#7A1B2B",acc:"#FFD84D",m:"bolt"},
  "princes et princesses":{a:"#B9770E",b:"#6B3F05",acc:"#FFF1B8",m:"gem"}
};
const FALL={a:"#3B5BFF",b:"#1B2A8F",acc:"#FFCF33",m:"star"};
const norm=t=>(t||"").toLowerCase().replace(/[’‘]/g,"'").trim();

function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rgb(hex){const n=parseInt(hex.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
function toHsl(hex){let[r,g,b]=rgb(hex).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}
  return[h,s,l]}
const css=(h,s,l)=>"hsl("+Math.round((h%360+360)%360)+" "+Math.round(s*100)+"% "+Math.round(l*100)+"%)";

/* teinte dominante (couleurs vives) du premier dessin, ou null */
function storyHue(svg){
  if(!svg)return null;const m=svg.match(/#[0-9a-fA-F]{6}\b/g);if(!m)return null;
  const w={};m.forEach(c=>{const[h,s,l]=toHsl(c);if(s<.35||l<.2||l>.85)return;const k=Math.round(h/20)*20;w[k]=(w[k]||0)+1});
  const ks=Object.keys(w);if(!ks.length)return null;return+ks.sort((x,y)=>w[y]-w[x])[0]}

export function coverTheme(s,svg){
  const base=BASE[norm(s.theme)]||FALL;
  const seed=hash((s.titre||"")+"|"+(s.notion||""));
  let[h,sat,l]=toHsl(base.a);const[h2,s2,l2]=toHsl(base.b);
  const sh=storyHue(svg);let dh=((seed%25)-12);
  if(sh!=null){let d=((sh-h+540)%360)-180;dh+=d*0.3}
  dh=Math.max(-35,Math.min(35,dh));
  return{
    "--cv-a":css(h+dh,sat,l),"--cv-b":css(h2+dh,s2,l2),"--cv-acc":base.acc,
    "--cv-ang":(150+(seed%5)*15)+"deg",
    motif:base.m,seed
  };
}

/* petits motifs décoratifs semés dans les coins, jamais au centre */
export function motifSvg(kind,seed){
  const P={
    star:'<path d="M0-9 2.6-2.8 9-2.5 4 1.6 5.6 8 0 4.4-5.6 8-4 1.6-9-2.5-2.6-2.8z"/>',
    flame:'<path d="M0-10C5-4 7 0 5 5 3 9-3 9-5 5-7 1-3-2 0-10z"/>',
    wave:'<path d="M-9 0q4.5-7 9 0t9 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    leaf:'<path d="M-8 6C-8-4 0-9 8-8 9 0 4 8-8 6z"/>',
    flag:'<path d="M-6-9v18" stroke="currentColor" stroke-width="2" fill="none"/><path d="M-6-9 8-4-6 1z"/>',
    bubble:'<circle r="6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="-2" cy="-2" r="1.4"/>',
    bolt:'<path d="M2-10-6 2h5l-3 8 9-12H0z"/>',
    gem:'<path d="M-8-3-4-8h8l4 5L0 9z"/>'
  }[kind]||"";
  const pos=[[14,84],[206,92],[10,150],[210,170],[12,214],[208,222]];
  let out="";
  pos.forEach((p,i)=>{const r=(seed>>(i*3))&7;const sc=.8+(r%4)*.25,rot=(r*47)%360,op=.16+(r%3)*.07;
    out+='<g transform="translate('+p[0]+' '+p[1]+') rotate('+rot+') scale('+sc+')" opacity="'+op+'" fill="currentColor">'+P+'</g>'});
  return '<svg class="cv-motif" viewBox="0 0 220 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+out+'</svg>';
}
