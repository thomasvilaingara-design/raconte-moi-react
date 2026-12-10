import {Kit} from "./kit.js";
import {FALLBACK_SVG} from "./data.js";
var STYLE_NAMES={aquarelle:"Aquarelle",gouache:"Gouache",feutre:"Feutre","3d":"3D",flat:"Aplats",crayon:"Crayonné"};
function svgUri(svg){return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)}
export {svgUri};
export function sceneSvg(s,k){var sc=s.scenes[k];if(sc&&sc.svg)return sc.svg;if(!s.heros)return FALLBACK_SVG;try{return Kit.render(s,k,s.style)}catch(e){return FALLBACK_SVG}}
function slug(s){
  var t=s.titre.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
  return t||"histoire";
}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
function metaLine(s){return [s.prenom?"Avec "+s.prenom:"",s.age,s.duree,s.theme,s.heros?STYLE_NAMES[s.style||"3d"]:""].filter(Boolean).join(" · ")}
/* ---------- Export PDF (généré dans la page, sans bibliothèque) ---------- */
function makePdf(imgs){
  var enc=new TextEncoder(),parts=[],offs=[],len=0,PW=595.28,PH=841.89;
  function push(x){var b=typeof x==="string"?enc.encode(x):x;parts.push(b);len+=b.length}
  function obj(n,body){offs[n]=len;push(n+" 0 obj\n"+body+"\nendobj\n")}
  function stream(n,dict,bytes){offs[n]=len;push(n+" 0 obj\n<< "+dict+" /Length "+bytes.length+" >>\nstream\n");push(bytes);push("\nendstream\nendobj\n")}
  push("%PDF-1.4\n%âãÏÓ\n");
  var kids=imgs.map(function(_,i){return (5+3*i)+" 0 R"}).join(" ");
  obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
  obj(2,"<< /Type /Pages /Kids ["+kids+"] /Count "+imgs.length+" >>");
  imgs.forEach(function(im,i){
    var a=3+3*i;
    stream(a,"/Type /XObject /Subtype /Image /Width "+im.w+" /Height "+im.h+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode",im.data);
    stream(a+1,"",enc.encode("q "+PW+" 0 0 "+PH+" 0 0 cm /Im0 Do Q"));
    obj(a+2,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+PW+" "+PH+"] /Resources << /XObject << /Im0 "+a+" 0 R >> >> /Contents "+(a+1)+" 0 R >>");
  });
  var n=3+3*imgs.length,xr=len,x="xref\n0 "+n+"\n0000000000 65535 f \n";
  for(var k=1;k<n;k++)x+=("0000000000"+offs[k]).slice(-10)+" 00000 n \n";
  push(x+"trailer\n<< /Size "+n+" /Root 1 0 R >>\nstartxref\n"+xr+"\n%%EOF");
  return new Blob(parts,{type:"application/pdf"});
}
async function buildPdf(s){
  var W=1240,H=1754,M=90,cvs=[];
  try{await Promise.race([Promise.all([document.fonts.load('40px "Bagel Fat One"'),document.fonts.load('30px "Lexend"')]),new Promise(function(r){setTimeout(r,2500)})])}catch(e){}
  var DISP='"Bagel Fat One","Arial Rounded MT Bold",system-ui,sans-serif',BODY='"Lexend",system-ui,-apple-system,"Segoe UI",sans-serif',INK="#1B1A3F";
  function page(bg){var c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");x.fillStyle=bg||"#fff";x.fillRect(0,0,W,H);x.textBaseline="alphabetic";cvs.push(c);return x}
  function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
  function wrap(x,t,maxW){var out=[],cur="";String(t).split(/\s+/).forEach(function(w){var test=cur?cur+" "+w:w;if(x.measureText(test).width>maxW&&cur){out.push(cur);cur=w}else cur=test});if(cur)out.push(cur);return out}
  function loadImg(svg){return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=svgUri(svg.replace(/<svg/i,'<svg width="800" height="520"'))})}
  /* couverture */
  var x=page("#3B5BFF");
  x.fillStyle="#fff";x.font="96px "+DISP;
  var tl=wrap(x,s.titre,W-2*M-40),y=420;
  tl.forEach(function(l){x.fillText(l,M+20,y);y+=116});
  x.font="34px "+BODY;
  var tags=[s.prenom?"Avec "+s.prenom:"",s.age,s.duree,s.theme,s.notion?"Tu vas découvrir : "+s.notion:""].filter(Boolean),tx=M+20;y+=30;
  tags.forEach(function(t){var w=x.measureText(t).width+44;if(tx+w>W-M){tx=M+20;y+=76}rr(x,tx,y-40,w,60,30);x.fillStyle="#fff";x.fill();x.fillStyle=INK;x.fillText(t,tx+22,y);tx+=w+14});
  x.fillStyle="rgba(255,255,255,.85)";x.font="30px "+BODY;x.fillText("Raconte-moi une histoire",M+20,H-M);
  /* scènes */
  var chipCols=["#FFCF33","#FF7FB0","#2BD1A8","#A68BFF","#FF8A3D","#9BE04A"];
  for(var k=0;k<s.scenes.length;k++){
    var sc=s.scenes[k];x=page("#fff");
    var cl="Scène "+(k+1)+" sur "+s.scenes.length;x.font="600 28px "+BODY;
    var cw=x.measureText(cl).width+40;rr(x,M,M-10,cw,52,26);x.fillStyle=chipCols[k%6];x.fill();x.fillStyle=INK;x.fillText(cl,M+20,M+27);
    var iw=W-2*M,ih=Math.round(iw*260/400),iy=M+60;
    var im=await loadImg(sceneSvg(s,k));
    x.save();rr(x,M,iy,iw,ih,36);x.clip();x.fillStyle="#DDE6FF";x.fillRect(M,iy,iw,ih);if(im)x.drawImage(im,M,iy,iw,ih);x.restore();
    x.fillStyle=INK;x.font="36px "+BODY;y=iy+ih+80;
    sc.texte.forEach(function(p){
      wrap(x,p,iw).forEach(function(l){
        if(y>H-M){x=page("#fff");x.fillStyle=INK;x.font="36px "+BODY;y=M+50}
        x.fillText(l,M,y);y+=58});
      y+=26});
  }
  /* fin, savais-tu, quiz */
  x=page("#fff");
  rr(x,M,M,W-2*M,150,40);x.fillStyle="#E8458C";x.fill();x.fillStyle="#fff";x.font="84px "+DISP;x.textAlign="center";x.fillText("Fin",W/2,M+104);x.textAlign="left";
  y=M+210;
  function box(color,title,paras){
    x.font="34px "+BODY;
    var ls=[];paras.forEach(function(p){wrap(x,p,W-2*M-80).forEach(function(l){ls.push(l)});ls.push("")});ls.pop();
    var h=110+ls.length*52+30;
    rr(x,M,y,W-2*M,h,40);x.fillStyle=color;x.fill();
    x.fillStyle=INK;x.font="56px "+DISP;x.fillText(title,M+40,y+76);
    x.font="34px "+BODY;var yy=y+130;ls.forEach(function(l){x.fillText(l,M+40,yy);yy+=52});
    y+=h+40;
  }
  if(s.savais_tu)box("#FFCF33","Le savais-tu ?",[s.savais_tu]);
  if(s.quiz){
    var qp=[s.quiz.question];
    s.quiz.choix.forEach(function(c,i){qp.push((i+1)+". "+c)});
    qp.push("Réponse : "+s.quiz.choix[s.quiz.bonne]+(s.quiz.explication?". "+s.quiz.explication:""));
    box("#2BD1A8","Petit quiz",qp);
  }
  var imgs=[];
  for(var i=0;i<cvs.length;i++){
    var b64=cvs[i].toDataURL("image/jpeg",.9).split(",")[1],bin=atob(b64),u=new Uint8Array(bin.length);
    for(var q=0;q<bin.length;q++)u[q]=bin.charCodeAt(q);
    imgs.push({data:u,w:W,h:H});
  }
  return makePdf(imgs);
}

function buildTxt(s){
  var out=[s.titre,"",metaLine(s),""];
  s.scenes.forEach(function(sc){sc.texte.forEach(function(p){out.push(p,"")})});
  out.push("Fin","");
  if(s.savais_tu)out.push("Le savais-tu ?",s.savais_tu,"");
  if(s.quiz){
    out.push("Petit quiz",s.quiz.question);
    s.quiz.choix.forEach(function(c,i){out.push((i+1)+". "+c)});
    out.push("Réponse : "+s.quiz.choix[s.quiz.bonne]+(s.quiz.explication?". "+s.quiz.explication:""));
  }
  return out.join("\n");
}
function buildHtml(s){
  var css="body{margin:0;background:#F6F7FF;font-family:Lexend,system-ui,sans-serif;line-height:1.8;color:#1B1A3F}"+
    "main{max-width:640px;margin:0 auto;padding:16px 16px 48px}"+
    "header{background:#3B5BFF;color:#fff;border-radius:28px;padding:28px 22px}"+
    "h1{font-family:'Bagel Fat One','Arial Rounded MT Bold',system-ui,sans-serif;font-weight:400;font-size:2.1rem;line-height:1.05;margin:0}"+
    ".meta{margin:10px 0 0;opacity:.9;font-size:.9rem}"+
    "section{background:#fff;border-radius:28px;padding:12px 12px 14px;margin-top:14px}"+
    "figure{margin:0 0 14px}img{width:100%;height:auto;border-radius:20px;display:block}"+
    "p{font-size:1.12rem;margin:0 10px 1em}"+
    ".know{margin-top:14px;background:#FFCF33;border-radius:28px;padding:18px 20px}.know h3,.quiz h3{font-family:'Bagel Fat One',system-ui,sans-serif;font-weight:400;font-size:1.5rem;margin:0 0 6px}.know p{margin:0}"+
    ".quiz{margin-top:14px;background:#2BD1A8;border-radius:28px;padding:18px 20px}.quiz p{margin:0 0 .5em}.quiz li{font-size:1.05rem}.quiz .rep{font-weight:600}"+
    ".fin{margin-top:14px;background:#E8458C;color:#fff;border-radius:28px;padding:20px;text-align:center;font-family:'Bagel Fat One',system-ui,sans-serif;font-size:2rem}"+
    "@media print{body{background:#fff}header,.fin{background:#fff;color:#000}section{padding:0;break-inside:avoid}}";
  var h='<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>'+esc(s.titre)+'</title>'+
    '<link href="https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Lexend:wght@400;500&display=swap" rel="stylesheet">'+
    '<style>'+css+'</style></head><body><main><header><h1>'+esc(s.titre)+'</h1><p class="meta">'+esc(metaLine(s))+'</p></header>';
  s.scenes.forEach(function(sc,k){
    h+='<section>';
    h+='<figure><img alt="Illustration" src="'+svgUri(sceneSvg(s,k))+'"></figure>';
    sc.texte.forEach(function(p){h+='<p>'+esc(p)+'</p>'});
    h+='</section>';
  });
  h+='<div class="fin">Fin</div>';
  if(s.savais_tu)h+='<section class="know"><h3>Le savais-tu ?</h3><p>'+esc(s.savais_tu)+'</p></section>';
  if(s.quiz){
    h+='<section class="quiz"><h3>Petit quiz</h3><p>'+esc(s.quiz.question)+'</p><ol>'+s.quiz.choix.map(function(c){return '<li>'+esc(c)+'</li>'}).join("")+'</ol><p class="rep">Réponse : '+esc(s.quiz.choix[s.quiz.bonne])+'. '+esc(s.quiz.explication||"")+'</p></section>';
  }
  h+='</main></body></html>';
  return h;
}

export {buildPdf,buildTxt,buildHtml,slug};
