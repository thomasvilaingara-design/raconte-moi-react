export const Kit=(function(){
"use strict";

/* ---------- Couleurs ---------- */
function hex2rgb(h){h=String(h).replace("#","");if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");var n=parseInt(h,16);return [(n>>16)&255,(n>>8)&255,n&255]}
function rgb2hex(a){return "#"+a.map(function(v){return ("0"+Math.max(0,Math.min(255,Math.round(v))).toString(16)).slice(-2)}).join("")}
function mix(a,b,t){var A=hex2rgb(a),B=hex2rgb(b);return rgb2hex([0,1,2].map(function(i){return A[i]+(B[i]-A[i])*t}))}
function lighten(c,t){return mix(c,"#ffffff",t)}
function darken(c,t){return mix(c,"#000000",t)}
function okHex(c,def){return (typeof c==="string"&&/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(c))?c:def}
function pick(v,list,def){return list.indexOf(v)>=0?v:def}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){var h=7;s=String(s);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)}
function tint(c,h){return adj(tint0(c,h))}
function tint0(c,h){if(h==="nuit")return mix(darken(c,.12),"#2a3a8f",.45);if(h==="soir")return mix(c,"#ff8a5b",.22);return c}
function f(n){return Math.round(n*10)/10}

var STYLE="3d",GLOWS={},BASE={};
function adj(c){return STYLE==="aquarelle"?mix(c,"#fff6ea",.2):c}
function pen(fill,x,small){
  if(STYLE==="3d"||small)return "";
  x=x||"";
  if(/stroke|opacity|filter/.test(x)||fill==="none")return "";
  var m=/^url\(#(.+)\)$/.exec(fill);if(m&&GLOWS[m[1]])return "";
  if(STYLE==="feutre")return ' stroke="#2a1f3d" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round"';
  var base=BASE[fill]||(/^#/.test(fill)?fill:null),dk=base?darken(base,.34):"#3a2f55";
  return ' stroke="'+dk+'" stroke-opacity="'+(STYLE==="aquarelle"?.6:.5)+'" stroke-width="'+(STYLE==="aquarelle"?1.7:1.4)+'" stroke-linejoin="round"';
}
/* ---------- Contexte (dégradés, filtres) ---------- */
function newCtx(){return {defs:'<filter id="bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>',id:0,cache:{}}}
function nid(ctx){return "k"+(ctx.id++)}
function ball(ctx,c){
  c=adj(c);
  if(STYLE==="feutre")return c;
  var key="b"+c;if(ctx.cache[key])return ctx.cache[key];
  var id=nid(ctx),lo=STYLE==="3d"?.5:STYLE==="aquarelle"?.34:.22,hi=STYLE==="3d"?.32:STYLE==="aquarelle"?.14:.2;
  ctx.defs+='<radialGradient id="'+id+'" cx=".34" cy=".28" r=".9"><stop offset="0" stop-color="'+lighten(c,lo)+'"/><stop offset=".45" stop-color="'+c+'"/><stop offset="1" stop-color="'+darken(c,hi)+'"/></radialGradient>';
  ctx.cache[key]="url(#"+id+")";BASE[ctx.cache[key]]=c;
  return ctx.cache[key];
}
function vgrad(ctx,top,bottom,mid){
  if(STYLE==="feutre")return mid||mix(top,bottom,.5);
  var key="v"+top+bottom+(mid||"");if(ctx.cache[key])return ctx.cache[key];
  var id=nid(ctx);
  ctx.defs+='<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+top+'"/>'+(mid?'<stop offset=".55" stop-color="'+mid+'"/>':"")+'<stop offset="1" stop-color="'+bottom+'"/></linearGradient>';
  ctx.cache[key]="url(#"+id+")";BASE[ctx.cache[key]]=mid||mix(top,bottom,.5);
  return ctx.cache[key];
}
function glow(ctx,c,op){
  var key="g"+c+op;if(ctx.cache[key])return ctx.cache[key];
  var id=nid(ctx);GLOWS[id]=1;
  ctx.defs+='<radialGradient id="'+id+'"><stop offset="0" stop-color="'+c+'" stop-opacity="'+(op||1)+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';
  return ctx.cache[key]="url(#"+id+")";
}

/* ---------- Primitives ---------- */
function ell(cx,cy,rx,ry,fill,x){return '<ellipse cx="'+f(cx)+'" cy="'+f(cy)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+fill+'" '+(x||"")+pen(fill,x,rx<3.5||ry<3.5)+'/>'}
function cir(cx,cy,r,fill,x){return '<circle cx="'+f(cx)+'" cy="'+f(cy)+'" r="'+f(r)+'" fill="'+fill+'" '+(x||"")+pen(fill,x,r<3.5)+'/>'}
function pth(d,fill,x){return '<path d="'+d+'" fill="'+fill+'" '+(x||"")+pen(fill,x)+'/>'}
function rct(x,y,w,h,r,fill,ex){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" rx="'+f(r)+'" fill="'+fill+'" '+(ex||"")+pen(fill,ex)+'/>'}
function grp(tr,inner){return '<g transform="'+tr+'">'+inner+'</g>'}
function shine(cx,cy,rx,ry,rot,op){if(STYLE==="feutre")return "";return ell(cx,cy,rx,ry,"#fff",'opacity="'+(op||.4)+'" transform="rotate('+(rot||0)+' '+cx+' '+cy+')"')}
function star5(cx,cy,r,fill,x){
  var p=[];for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p.push(f(cx+Math.cos(a)*rr)+","+f(cy+Math.sin(a)*rr))}
  return '<polygon points="'+p.join(" ")+'" fill="'+fill+'" '+(x||"")+' stroke-linejoin="round"/>'}

/* ---------- Visage ---------- */
var INK="#2a1f3d";
function eye(ctx,x,y,emo,iris,sc,look){
  sc=sc||1;look=look||0;
  if(emo==="endormi")return '<path d="M'+f(x-11*sc)+' '+f(y)+' Q'+f(x)+' '+f(y+9*sc)+' '+f(x+11*sc)+' '+f(y)+'" fill="none" stroke="'+INK+'" stroke-width="3.2" stroke-linecap="round"/>';
  var k=(emo==="surpris"?1.15:1)*sc,dx=look*2.6*k;
  return ell(x,y,11*k,13*k,"#fff",'stroke="'+INK+'" stroke-width="1.4"')+
    cir(x+1+dx,y+1.5*k,7.6*k,ball(ctx,iris))+cir(x+1+dx,y+1.5*k,3.9*k,"#150f24")+
    pth("M"+f(x-10.5*k)+" "+f(y-3*k)+" Q"+f(x)+" "+f(y-17*k)+" "+f(x+10.5*k)+" "+f(y-3*k)+" Q"+f(x)+" "+f(y-9*k)+" "+f(x-10.5*k)+" "+f(y-3*k)+"Z","#2a1f3d",'opacity=".2"')+
    cir(x-2.4*k+dx,y-3.6*k,3.2*k,"#fff")+cir(x+3.4*k+dx,y+3.8*k,1.6*k,"#fff",'opacity=".85"');
}
function brows(x,y,emo){
  var st='fill="none" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"';
  if(emo==="endormi")return "";
  if(emo==="surpris")return '<path d="M'+(x-26)+' '+(y-4)+' Q'+(x-18)+' '+(y-12)+' '+(x-8)+' '+(y-5)+'" '+st+'/><path d="M'+(x+8)+' '+(y-5)+' Q'+(x+18)+' '+(y-12)+' '+(x+26)+' '+(y-4)+'" '+st+'/>';
  if(emo==="courageux")return '<path d="M'+(x-26)+' '+(y-6)+' L'+(x-8)+' '+(y+1)+'" '+st+'/><path d="M'+(x+8)+' '+(y+1)+' L'+(x+26)+' '+(y-6)+'" '+st+'/>';
  if(emo==="curieux")return '<path d="M'+(x-26)+' '+(y-1)+' Q'+(x-18)+' '+(y-5)+' '+(x-8)+' '+(y-1)+'" '+st+'/><path d="M'+(x+8)+' '+(y-5)+' Q'+(x+18)+' '+(y-13)+' '+(x+26)+' '+(y-5)+'" '+st+'/>';
  return '<path d="M'+(x-26)+' '+(y-2)+' Q'+(x-18)+' '+(y-8)+' '+(x-8)+' '+(y-3)+'" '+st+'/><path d="M'+(x+8)+' '+(y-3)+' Q'+(x+18)+' '+(y-8)+' '+(x+26)+' '+(y-2)+'" '+st+'/>';
}
function mouth(x,y,emo){
  if(emo==="surpris")return ell(x,y+5,5.5,7.5,"#6b1d2d")+ell(x,y+8,3.4,3,"#ff8fa3");
  if(emo==="endormi")return '<path d="M'+(x-6)+' '+(y+2)+' Q'+x+' '+(y+7)+' '+(x+6)+' '+(y+2)+'" fill="none" stroke="'+INK+'" stroke-width="2.6" stroke-linecap="round"/>'+ell(x+22,y+14,5,3.4,"#8fd3ff",'opacity=".0"');
  if(emo==="courageux")return '<path d="M'+(x-11)+' '+(y+1)+' Q'+x+' '+(y+10)+' '+(x+12)+' '+(y-2)+'" fill="none" stroke="'+INK+'" stroke-width="2.8" stroke-linecap="round"/>';
  if(emo==="curieux")return '<path d="M'+(x-7)+' '+(y+3)+' Q'+(x+2)+' '+(y+9)+' '+(x+9)+' '+(y+1)+'" fill="none" stroke="'+INK+'" stroke-width="2.8" stroke-linecap="round"/>';
  return '<path d="M'+(x-13)+' '+y+' Q'+x+' '+(y+19)+' '+(x+13)+' '+y+' Z" fill="#6b1d2d" stroke="'+INK+'" stroke-width="1.6" stroke-linejoin="round"/>'+
    '<path d="M'+(x-7)+' '+(y+10)+' Q'+x+' '+(y+5)+' '+(x+7)+' '+(y+10)+' Q'+x+' '+(y+16)+' '+(x-7)+' '+(y+10)+'Z" fill="#ff7d98"/>';
}
function arm(ctx,side,ang,fill,hand,toes){
  var sx=36*side,sy=-68;
  var g=rct(sx-9.5,sy-4,19,42,9.5,fill)+cir(sx,sy+40,11,hand)+shine(sx-3,sy+8,3,10,0,.35);
  if(toes)g+='<path d="M'+f(sx-4.5)+' '+f(sy+44)+' l0 4.5 M'+f(sx)+' '+f(sy+46)+' l0 5 M'+f(sx+4.5)+' '+f(sy+44)+' l0 4.5" stroke="#000" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round" fill="none"/>';
  return '<g transform="rotate('+ang+' '+sx+' '+sy+')">'+g+'</g>';
}
function armAngles(emo,act){
  if(act==="saute")return [155,-155];
  if(act==="danse")return [150,-50];
  if(act==="pointe")return [14,-100];
  if(act==="court")return [60,-120];
  if(emo==="joyeux")return [14,-155];
  if(emo==="courageux")return [14,-12];
  if(emo==="surpris")return [60,-60];
  if(emo==="curieux")return [12,-30];
  return [10,-10];
}

/* ---------- Accessoires ---------- */
function accBack(ctx,acc,t){
  if(acc!=="cape")return "";
  return pth("M-26 -82 Q-52 -40 -47 -6 Q0 6 47 -6 Q52 -40 26 -82 Z",vgrad(ctx,lighten(t,.15),darken(t,.25)));
}
function accFront(ctx,acc,t,hy,hr){
  var BT=ball(ctx,t),s="";
  if(acc==="casque"){
    s+=pth("M-"+(hr+3)+" "+(hy-31)+" Q-"+(hr+3)+" "+(hy-72)+" 0 "+(hy-74)+" Q"+(hr+3)+" "+(hy-72)+" "+(hr+3)+" "+(hy-31)+" Q0 "+(hy-41)+" -"+(hr+3)+" "+(hy-31)+" Z",BT);
    s+=shine(-16,hy-60,14,6,-22,.45);
    s+=ell(0,hy-31,hr+6,7,darken(t,.2));
    s+=cir(0,hy-54,8,ball(ctx,"#ffd23f"))+star5(0,hy-54,5,"#fff",'opacity=".85"');
  }else if(acc==="chapeau"){
    s+=ell(0,hy-31,hr+4,9,darken(t,.25));
    s+=pth("M-"+(hr-12)+" "+(hy-31)+" Q-8 "+(hy-50)+" 10 "+(hy-98)+" Q22 "+(hy-52)+" "+(hr-10)+" "+(hy-31)+" Z",BT);
    s+=shine(-8,hy-58,6,16,-16,.4)+star5(-2,hy-50,6,"#ffd23f")+star5(14,hy-64,4,"#ffd23f");
  }else if(acc==="lunettes"){
    var st='fill="rgba(170,225,255,.28)" stroke="#1b1a3f" stroke-width="3.2"';
    s+='<circle cx="-18" cy="'+(hy-6)+'" r="15" '+st+'/><circle cx="18" cy="'+(hy-6)+'" r="15" '+st+'/><path d="M-3 '+(hy-8)+' Q0 '+(hy-12)+' 3 '+(hy-8)+'" fill="none" stroke="#1b1a3f" stroke-width="3"/>';
    s+=shine(-23,hy-12,5,2.5,-30,.7)+shine(13,hy-12,5,2.5,-30,.7);
  }else if(acc==="cape"){
    s+=cir(0,-76,6.5,ball(ctx,"#ffd23f"));
  }
  return s;
}

/* ---------- Personnages ---------- */
var IRIS={chat:"#3aa66b",dragon:"#e0a020",renard:"#b5651d",enfant:"#3b6fd4"};
function animal(ctx,sp,o){
  var c=o.c,c2=o.c2,t=o.t,emo=o.emo,B=ball(ctx,c),B2=ball(ctx,c2),BT=ball(ctx,t),DK=ball(ctx,darken(c,.15));
  var s="";
  s+=ell(0,3,42,8,"#000",'opacity=".28" filter="url(#bl)"');
  s+=accBack(ctx,o.acc,t);
  /* queues et ailes */
  if(sp==="chien")s+='<path d="M26 -26 Q62 -38 54 -76" fill="none" stroke="'+c+'" stroke-width="13" stroke-linecap="round"/>';
  if(sp==="chat")s+='<path d="M28 -22 Q76 -8 68 -62 Q66 -74 56 -68" fill="none" stroke="'+c+'" stroke-width="11" stroke-linecap="round"/>';
  if(sp==="renard")s+=ell(52,-34,17,36,B,'transform="rotate(38 52 -34)"')+ell(66,-60,10,13,"#fff",'transform="rotate(38 66 -60)"');
  if(sp==="lapin")s+=cir(30,-16,12,ball(ctx,"#ffffff"));
  if(sp==="ours"||sp==="panda")s+=cir(28,-14,10,sp==="panda"?ball(ctx,"#222233"):B);
  if(sp==="souris")s+='<path d="M26 -14 Q74 4 76 -44" fill="none" stroke="#ffb3c1" stroke-width="5" stroke-linecap="round"/>';
  if(sp==="dragon"){
    s+=pth("M-26 -74 Q-84 -112 -70 -48 Q-56 -60 -30 -46 Z",ball(ctx,darken(c,.1)));
    s+=pth("M26 -74 Q84 -112 70 -48 Q56 -60 30 -46 Z",ball(ctx,darken(c,.1)));
    s+='<path d="M28 -22 Q82 -16 74 -62" fill="none" stroke="'+c+'" stroke-width="15" stroke-linecap="round"/>'+pth("M74 -62 L58 -76 L84 -78 Z",ball(ctx,"#ffb347"),'stroke="#ffb347" stroke-width="5" stroke-linejoin="round"');
  }
  s+=backExtras(ctx,sp,o,c,c2,t);
  /* oreilles derrière la tête */
  if(sp==="chien"){s+=ell(-45,-102,15,27,DK,'transform="rotate(16 -45 -102)"')+ell(45,-102,15,27,DK,'transform="rotate(-16 45 -102)"')}
  if(sp==="chat"){
    s+=pth("M-40 -118 L-36 -158 L-10 -136 Z",B,'stroke="'+c+'" stroke-width="8" stroke-linejoin="round"')+pth("M-35 -124 L-33 -148 L-18 -134 Z","#ffb3c1",'stroke="#ffb3c1" stroke-width="4" stroke-linejoin="round"');
    s+=pth("M40 -118 L36 -158 L10 -136 Z",B,'stroke="'+c+'" stroke-width="8" stroke-linejoin="round"')+pth("M35 -124 L33 -148 L18 -134 Z","#ffb3c1",'stroke="#ffb3c1" stroke-width="4" stroke-linejoin="round"');
  }
  if(sp==="renard"){
    s+=pth("M-42 -112 L-38 -168 L-6 -136 Z",B,'stroke="'+c+'" stroke-width="8" stroke-linejoin="round"')+pth("M-38 -146 L-37 -162 L-26 -150 Z","#3a2a2a",'stroke="#3a2a2a" stroke-width="5" stroke-linejoin="round"');
    s+=pth("M42 -112 L38 -168 L6 -136 Z",B,'stroke="'+c+'" stroke-width="8" stroke-linejoin="round"')+pth("M38 -146 L37 -162 L26 -150 Z","#3a2a2a",'stroke="#3a2a2a" stroke-width="5" stroke-linejoin="round"');
  }
  if(sp==="lapin"){
    s+=ell(-20,-162,11.5,36,B,'transform="rotate(-7 -20 -162)"')+ell(-20,-160,6,27,"#ffb3c1",'transform="rotate(-7 -20 -160)"');
    s+=ell(20,-162,11.5,36,B,'transform="rotate(7 20 -162)"')+ell(20,-160,6,27,"#ffb3c1",'transform="rotate(7 20 -160)"');
  }
  if(sp==="ours"){s+=cir(-33,-132,14,B)+cir(-33,-131,7.5,B2)+cir(33,-132,14,B)+cir(33,-131,7.5,B2)}
  if(sp==="panda"){s+=cir(-33,-132,14,ball(ctx,"#222233"))+cir(33,-132,14,ball(ctx,"#222233"))}
  if(sp==="souris"){s+=cir(-39,-128,20,B)+cir(-39,-128,12.5,"#ffb3c1")+cir(39,-128,20,B)+cir(39,-128,12.5,"#ffb3c1")}
  if(sp==="dragon"){
    s+=pth("M-28 -136 L-36 -166 L-14 -140 Z",ball(ctx,"#ffe08a"),'stroke="#ffe08a" stroke-width="5" stroke-linejoin="round"')+pth("M28 -136 L36 -166 L14 -140 Z",ball(ctx,"#ffe08a"),'stroke="#ffe08a" stroke-width="5" stroke-linejoin="round"');
    s+=pth("M-8 -139 L0 -156 L8 -139 Z",ball(ctx,"#ffb347"),'stroke="#ffb347" stroke-width="4" stroke-linejoin="round"');
  }
  /* pieds, corps, ventre, gilet */
  var feet=sp==="panda"?ball(ctx,"#222233"):sp==="pingouin"?ball(ctx,"#ff9f43"):DK;
  s+=ell(-17,-6,16,10,feet)+ell(17,-6,16,10,feet);
  s+=ell(0,-46,33,40,sp==="panda"?ball(ctx,"#ffffff"):B);
  s+=(sp==="pingouin"||sp==="hibou")?ell(0,-46,25,34,B2):ell(0,-60,21,19,B2);
  s+=outfit(ctx,o.v,t,sp)+bodyMarks(ctx,sp,c);
  /* bras */
  var ang=armAngles(emo,o.act),armc=sp==="panda"?ball(ctx,"#222233"):B,hand=sp==="panda"?ball(ctx,"#222233"):B;
  s+=arm(ctx,-1,ang[0],armc,hand,true)+arm(ctx,1,ang[1],armc,hand,true);
  /* tête */
  s+='<g transform="rotate('+(o.tilt||0)+' 0 -70)">';
  s+=ell(0,-70,26,9,"#000",'opacity=".18"');
  s+=ell(0,-100,47,41,sp==="panda"?ball(ctx,"#ffffff"):B);
  if(sp==="renard")s+=pth("M-43 -95 L-32 -77 L-45 -82 Z","#fff",'stroke="#fff" stroke-width="5" stroke-linejoin="round"')+pth("M43 -95 L32 -77 L45 -82 Z","#fff",'stroke="#fff" stroke-width="5" stroke-linejoin="round"');
  if(sp==="chien")s+=ell(-21,-108,17,19,ball(ctx,darken(c,.28)),'opacity=".95"');
  if(sp==="panda")s+=ell(-19,-104,13,17,ball(ctx,"#222233"),'transform="rotate(20 -19 -104)"')+ell(19,-104,13,17,ball(ctx,"#222233"),'transform="rotate(-20 19 -104)"');
  s+=shine(-18,-128,16,7,-22,.38);
  /* museau et nez */
  var mw=sp==="chat"||sp==="lapin"?18:24,mh=sp==="chat"||sp==="lapin"?13:17;
  s+=muzzle(ctx,sp,c,c2,mw,mh);
  /* yeux */
  var iris=IRIS[sp]||"#5a3b1e";
  var ey=sp==="grenouille"?-127:-106,ex=sp==="grenouille"?26:18;
  s+=eye(ctx,-ex,ey,emo,iris,1,o.look)+eye(ctx,ex,ey,emo,iris,1,o.look);
  if(sp!=="grenouille")s+=brows(0,-122,emo);
  if(["elephant","hibou","pingouin"].indexOf(sp)<0)s+=mouth(0,-84,emo);
  s+=ell(-33,-90,7.5,5,"#ff7da0",'opacity=".4"')+ell(33,-90,7.5,5,"#ff7da0",'opacity=".4"');
  if(sp==="chat"||sp==="souris"){
    var w='stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".85"';
    s+='<path d="M-24 -88 L-46 -92 M-24 -84 L-46 -82 M24 -88 L46 -92 M24 -84 L46 -82" '+w+'/>';
  }
  s+=accFront(ctx,o.acc,t,-100,47);
  s+='</g>';
  return s;
}

function child(ctx,o){
  var hair=o.c,skin=o.c2,t=o.t,emo=o.emo,BS=ball(ctx,skin),BT=ball(ctx,t),BH=ball(ctx,hair);
  var s=ell(0,3,38,8,"#000",'opacity=".28" filter="url(#bl)"');
  s+=accBack(ctx,o.acc,t);
  s+=rct(-23,-36,19,32,9,ball(ctx,"#3a56a8"))+rct(4,-36,19,32,9,ball(ctx,"#3a56a8"));
  s+=ell(-14,-5,15,9,ball(ctx,"#2b2b44"))+ell(14,-5,15,9,ball(ctx,"#2b2b44"));
  s+=rct(-29,-88,58,58,22,BT);
  s+=shine(-14,-66,5,16,10,.3);
  var ang=armAngles(emo,o.act);
  s+=arm(ctx,-1,ang[0],BT,BS,false)+arm(ctx,1,ang[1],BT,BS,false);
  s+='<g transform="rotate('+(o.tilt||0)+' 0 -80)">';
  s+=ell(-39,-106,8,10,BS)+ell(39,-106,8,10,BS);
  s+=ell(0,-108,40,40,BS);
  s+=pth("M-43 -110 Q-50 -158 0 -154 Q50 -158 43 -110 Q36 -132 14 -134 Q4 -122 -8 -134 Q-34 -130 -43 -110 Z",BH);
  s+=cir(8,-156,9,BH)+shine(-14,-144,14,5,-12,.35);
  s+=eye(ctx,-15,-106,emo,IRIS.enfant,.92,o.look)+eye(ctx,15,-106,emo,IRIS.enfant,.92,o.look);
  s+=brows(0,-121,emo);
  s+=ell(0,-96,2.6,2,darken(skin,.2),'opacity=".7"');
  s+=mouth(0,-90,emo);
  s+=ell(-26,-94,7,4.5,"#ff7da0",'opacity=".4"')+ell(26,-94,7,4.5,"#ff7da0",'opacity=".4"');
  s+=accFront(ctx,o.acc,t,-108,40);
  s+='</g>';
  return s;
}

function robot(ctx,o){
  var c=o.c,t=o.t,emo=o.emo,B=ball(ctx,c),BD=ball(ctx,darken(c,.2));
  var s=ell(0,3,40,8,"#000",'opacity=".28" filter="url(#bl)"');
  s+=accBack(ctx,o.acc,t);
  s+=rct(-32,-16,26,18,8,ball(ctx,"#3c4261"))+rct(6,-16,26,18,8,ball(ctx,"#3c4261"));
  s+=rct(-32,-78,64,64,20,B);
  s+=rct(-19,-64,38,28,7,"#16213e")+cir(-9,-54,4.5,"#ff5c7a")+cir(2,-54,4.5,"#ffd23f")+cir(13,-54,4.5,"#2bd1a8")+'<path d="M-13 -43 L13 -43" stroke="'+t+'" stroke-width="5" stroke-linecap="round"/>';
  s+=shine(-20,-60,5,16,8,.35);
  var ang=armAngles(emo,o.act);
  s+=arm(ctx,-1,ang[0],BD,ball(ctx,"#3c4261"))+arm(ctx,1,ang[1],BD,ball(ctx,"#3c4261"));
  s+='<g transform="rotate('+(o.tilt||0)+' 0 -74)">';
  s+='<path d="M0 -140 L0 -162" stroke="#8892b0" stroke-width="4" stroke-linecap="round"/>'+cir(0,-166,7,ball(ctx,"#ff5c7a"));
  s+=rct(-45,-138,90,66,26,B)+shine(-22,-126,18,6,-12,.4);
  s+=rct(-36,-128,72,48,18,"#16213e");
  var e="#7fffd4";
  if(emo==="endormi"){s+='<path d="M-26 -104 Q-17 -98 -8 -104 M8 -104 Q17 -98 26 -104" fill="none" stroke="'+e+'" stroke-width="4" stroke-linecap="round"/>'}
  else{var r=emo==="surpris"?11:9;s+=cir(-17,-106,r,e)+cir(17,-106,r,e)+cir(-20,-110,3,"#fff")+cir(14,-110,3,"#fff")}
  s+='<path d="M-9 -91 Q0 '+(emo==="surpris"?-86:-85)+' 9 -91" fill="none" stroke="'+e+'" stroke-width="3.4" stroke-linecap="round"/>';
  s+=ell(-33,-96,5,3.4,"#ff7da0",'opacity=".5"')+ell(33,-96,5,3.4,"#ff7da0",'opacity=".5"');
  s+=accFront(ctx,o.acc==="cape"?"aucun":o.acc,t,-104,45);
  s+='</g>';
  if(o.acc==="cape")s+=cir(0,-76,6.5,ball(ctx,"#ffd23f"));
  return s;
}

var SPECIES=["chien","chat","renard","lapin","ours","panda","souris","dragon","robot","enfant","grenouille","hibou","elephant","pingouin","tortue","lion","girafe","licorne"];
var DEF={chien:"#c98a4b",chat:"#8e8e9a",renard:"#f07a2b",lapin:"#f1ede8",ours:"#9a6a3e",panda:"#f6f6f6",souris:"#b9b6c8",dragon:"#3fc380",robot:"#9bb3d9",enfant:"#5a3b1e",grenouille:"#6fcf4f",hibou:"#a67c52",elephant:"#9fb0c8",pingouin:"#2f3350",tortue:"#5fbf5a",lion:"#f2b441",girafe:"#f5c04a",licorne:"#ffffff"};
var TENUES=["#e8458c","#3b5bff","#ff8a3d","#2bd1a8","#8b5cf6"];
function normChar(h,idx){
  h=h||{};
  var sp=pick(h.espece,SPECIES,"chien"),c=okHex(h.couleur,DEF[sp]);
  var c2=okHex(h.couleur2,sp==="enfant"?"#f2c29b":lighten(c,.62));
  if(sp==="panda"){c="#f6f6f6";c2="#ffffff"}
  if(sp==="pingouin"&&!h.couleur2)c2="#ffffff";
  return {sp:sp,c:c,c2:c2,t:okHex(h.tenue,TENUES[idx%TENUES.length]),acc:pick(h.accessoire,["casque","chapeau","cape","lunettes","aucun"],"aucun"),v:pick(h.vetement,VETS,"gilet")};
}
function character(ctx,h,emo,x,y,scale,look,tilt,act){
  act=pick(act,ACTIONS,"debout");
  var o={c:h.c,c2:h.c2,t:h.t,acc:h.acc,v:h.v,emo:emo,look:look||0,tilt:tilt||0,act:act};
  if(act==="court")o.tilt=(tilt||0)+(look>=0?6:-6);
  var inner=h.sp==="enfant"?child(ctx,o):h.sp==="robot"?robot(ctx,o):animal(ctx,h.sp,o);
  var sc=scale*(h.sp==="lapin"?.88:1),yy=y,pre="",rot="";
  if(act==="saute"){yy=y-34*scale;pre=ell(x,y+2,36*scale,7*scale,"#000",'opacity=".26" filter="url(#bl)"')}
  if(act==="court")rot=" rotate("+(look>=0?-7:7)+")";
  if(act==="danse")rot=" rotate("+(look>=0?5:-5)+")";
  return pre+grp("translate("+f(x)+" "+f(yy)+") scale("+f(sc)+")"+rot,inner);
}

/* ---------- Objets ---------- */
var OBJETS=["aucun","coffre","carte","lanterne","ballon","fusee","bateau","livre","etoile","cadeau","telescope","clef","gateau","oeuf","couronne","potion"];
function objet(ctx,name){
  var s="";
  s+=ell(0,2,26,5,"#000",'opacity=".25" filter="url(#bl)"');
  if(name==="coffre"){
    s+=rct(-26,-30,52,30,5,ball(ctx,"#9a5b2e"))+pth("M-26 -30 Q-26 -56 0 -56 Q26 -56 26 -30 Z",ball(ctx,"#b36a35"))+rct(-27,-34,54,7,3,ball(ctx,"#ffd23f"))+rct(-5,-38,10,14,3,ball(ctx,"#ffd23f"))+cir(0,-31,2.5,"#7a4a10")+shine(-12,-46,8,3,-20,.4);
    s+=star5(8,-62,5,"#fff8c0",'opacity=".9"')+star5(-14,-66,3.5,"#fff8c0",'opacity=".8"');
  }else if(name==="carte"){
    s+=pth("M-24 -4 L-20 -48 L24 -52 L22 -8 Z",ball(ctx,"#f3dfac"))+'<path d="M-12 -14 Q-2 -34 8 -22 T16 -40" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="4 3" stroke-linecap="round"/>'+'<path d="M12 -44 L20 -34 M20 -44 L12 -34" stroke="#c0392b" stroke-width="3.5" stroke-linecap="round"/>';
  }else if(name==="lanterne"){
    s+=rct(-12,-6,24,6,3,ball(ctx,"#555a7a"))+rct(-14,-50,28,8,3,ball(ctx,"#555a7a"))+rct(-11,-43,22,38,8,glow(ctx,"#fff3a8",1))+ell(0,-24,30,30,glow(ctx,"#ffe27a",.55))+'<path d="M-8 -52 Q0 -68 8 -52" fill="none" stroke="#555a7a" stroke-width="3"/>'+rct(-11,-43,22,38,8,"none",'stroke="#555a7a" stroke-width="2"');
  }else if(name==="ballon"){
    s+='<path d="M0 -44 Q-8 -20 2 0" fill="none" stroke="#fff" stroke-width="1.8" opacity=".85"/>'+ell(0,-66,19,23,ball(ctx,"#ff4d6d"))+pth("M-4 -44 L4 -44 L0 -39 Z","#d63a58")+shine(-7,-76,5,9,-20,.55);
  }else if(name==="fusee"){
    s+=pth("M-9 -10 L-24 4 L-8 -4 Z",ball(ctx,"#ff4d6d"))+pth("M9 -10 L24 4 L8 -4 Z",ball(ctx,"#ff4d6d"))+ell(0,-36,14,34,ball(ctx,"#f4f4ff"))+pth("M-13 -50 Q0 -88 13 -50 Z",ball(ctx,"#ff4d6d"))+cir(0,-38,7,ball(ctx,"#7fd6ff"),'stroke="#9aa0c8" stroke-width="2.5"')+pth("M-6 -4 L0 14 L6 -4 Z","#ffb347");
  }else if(name==="bateau"){
    s+=pth("M-30 -16 L30 -16 L20 0 L-20 0 Z",ball(ctx,"#c0762f"))+'<path d="M0 -16 L0 -58" stroke="#6b4423" stroke-width="3.5"/>'+pth("M2 -56 L26 -22 L2 -22 Z","#fff")+pth("M-3 -50 L-20 -22 L-3 -22 Z","#ffd8e0")+pth("M0 -58 L12 -62 L0 -66 Z","#ff4d6d");
  }else if(name==="livre"){
    s+=pth("M0 -6 L-28 -12 L-28 -42 L0 -36 Z",ball(ctx,"#fff3d6"))+pth("M0 -6 L28 -12 L28 -42 L0 -36 Z",ball(ctx,"#ffe9b8"))+'<path d="M0 -36 L0 -6" stroke="#b36a35" stroke-width="2.5"/>'+'<path d="M-22 -34 L-6 -30 M-22 -27 L-6 -23 M6 -30 L22 -34 M6 -23 L22 -27" stroke="#c9b27c" stroke-width="2" stroke-linecap="round"/>'+star5(0,-52,6,"#ffd23f");
  }else if(name==="etoile"){
    s+=ell(0,-34,36,36,glow(ctx,"#ffe27a",.7))+star5(0,-36,24,ball(ctx,"#ffd23f"),'stroke="#ffb347" stroke-width="3"')+cir(-4,-42,3,"#fff",'opacity=".8"');
  }else if(name==="cadeau"){
    s+=rct(-24,-30,48,30,4,ball(ctx,"#3b5bff"))+rct(-27,-42,54,14,4,ball(ctx,"#5a78ff"))+rct(-5,-42,10,42,0,"#ffd23f")+pth("M0 -42 Q-22 -66 -14 -46 Z","#ffd23f")+pth("M0 -42 Q22 -66 14 -46 Z","#ffd23f")+cir(0,-44,4.5,"#ffb347");
  }else return objet2(ctx,name);
  return s;
}

/* ---------- Décors ---------- */
var DECORS=["foret","espace","mer","chateau","montagne","ville","desert","chambre","jungle","banquise","sousmarin","ferme","grotte","fete","savane","jardin"];
function sky(ctx,heure,decor,r){
  var s="";
  if(decor==="espace"){
    s+='<rect x="-20" y="-20" width="440" height="300" fill="'+vgrad(ctx,"#080720","#2c1b6b","#1a1255")+'"/>';
    s+=ell(90,70,120,70,glow(ctx,"#8b5cf6",.45))+ell(320,120,130,70,glow(ctx,"#e8458c",.3))+ell(210,40,100,40,glow(ctx,"#3b5bff",.35));
    return s+stars(r,70,"#fff");
  }
  var pal={jour:["#58b8ff","#d7f3ff",null],soir:["#5b4b9a","#ffd27a","#ff8fa3"],nuit:["#0d1747","#3b3e91","#26307a"]}[heure];
  s+='<rect x="-20" y="-20" width="440" height="300" fill="'+vgrad(ctx,pal[0],pal[1],pal[2])+'"/>';
  if(heure==="nuit"){
    s+=stars(r,46,"#fff");
    s+=ell(320,52,48,48,glow(ctx,"#fff3b0",.55))+cir(320,52,23,ball(ctx,"#fff0b3"))+cir(313,46,4,"#f0dc90",'opacity=".7"')+cir(327,58,3,"#f0dc90",'opacity=".7"');
  }else if(heure==="soir"){
    s+=ell(290,150,90,90,glow(ctx,"#ffd27a",.6))+cir(290,150,30,ball(ctx,"#ffb347"));
    s+=cloud(ctx,60,60,.9,"#ffc2cf")+cloud(ctx,210,40,.7,"#ffd9b8");
  }else{
    s+=ell(320,50,70,70,glow(ctx,"#fff6b0",.7))+cir(320,50,26,ball(ctx,"#ffd84a"));
    s+=cloud(ctx,70,55,1,"#ffffff")+cloud(ctx,200,35,.75,"#ffffff")+cloud(ctx,350,110,.6,"#ffffff");
  }
  return s;
}
function stars(r,n,col){
  var s="";for(var i=0;i<n;i++){var x=r()*400,y=r()*170,k=r();
    if(k>.9)s+=star5(x,y,3+r()*2.5,"#fff8c0",'opacity=".9"');
    else s+=cir(x,y,.6+r()*1.3,col,'opacity="'+f(.5+r()*.5)+'"')}
  return s;
}
function cloud(ctx,x,y,sc,col){
  return grp("translate("+x+" "+y+") scale("+sc+")",ell(0,6,38,12,col,'opacity=".95"')+cir(-14,-2,15,col,'opacity=".95"')+cir(6,-8,19,col,'opacity=".95"')+cir(24,0,13,col,'opacity=".95"')+ell(-4,0,26,8,"#fff",'opacity=".5"')+ell(0,12,34,5,darken(col,.18),'opacity=".35"'));
}
function hills(ctx,col,base,amp,r,h){
  var d="M-10 270 L-10 "+base,x=-10;
  while(x<410){var nx=x+70+r()*60;d+=" Q"+f(x+(nx-x)/2)+" "+f(base-amp*(.5+r()*.8))+" "+f(nx)+" "+f(base+(r()-.5)*amp*.7);x=nx}
  d+=" L"+f(x)+" 270 Z";
  var c=tint(col,h);
  return pth(d,vgrad(ctx,lighten(c,.18),darken(c,.08)));
}
function tree(ctx,x,y,sc,col,h){
  var c=tint(col,h);
  return grp("translate("+f(x)+" "+f(y)+") scale("+f(sc)+")",ell(4,2,30,6,"#000",'opacity=".18"')+rct(-5,-30,10,32,3,ball(ctx,tint("#8a5a2b",h)))+cir(0,-52,24,ball(ctx,c))+cir(-17,-36,17,ball(ctx,c))+cir(17,-36,17,ball(ctx,c))+shine(-8,-62,10,5,-30,.25));
}
function pine(ctx,x,y,sc,col,h){
  var c=tint(col,h),B=ball(ctx,c);
  return grp("translate("+f(x)+" "+f(y)+") scale("+f(sc)+")",rct(-4,-12,8,14,2,ball(ctx,tint("#7a4a22",h)))+pth("M-26 -10 L0 -46 L26 -10 Z",B,'stroke="'+c+'" stroke-width="5" stroke-linejoin="round"')+pth("M-22 -34 L0 -68 L22 -34 Z",B,'stroke="'+c+'" stroke-width="5" stroke-linejoin="round"')+pth("M-17 -56 L0 -88 L17 -56 Z",B,'stroke="'+c+'" stroke-width="5" stroke-linejoin="round"'));
}
function flowers(ctx,r,n,y0,y1,h){
  var s="",cols=["#ff7fb0","#ffd23f","#ffffff","#a68bff"];
  for(var i=0;i<n;i++){var x=r()*400,y=y0+r()*(y1-y0),c=tint(cols[i%cols.length],h);
    s+=cir(x,y,3.2,ball(ctx,c))+cir(x,y,1.2,"#ffb347")}
  return s;
}
function windowLights(h){return h==="jour"?"#a9d8ff":"#ffe27a"}

function background(ctx,decor,h,r,i){
  if(["jungle","banquise","sousmarin","ferme","grotte","fete","savane","jardin"].indexOf(decor)>=0)return background2(ctx,decor,h,r,i);
  var s=sky(ctx,h,decor,r);
  if(decor==="foret"){
    s+=hills(ctx,"#5fbf8f",168,26,r,h)+hills(ctx,"#46b06a",190,22,r,h);
    for(var k=0;k<5;k++)s+=tree(ctx,30+k*85+r()*30,182,.55+r()*.15,"#3fa05a",h);
    s+=hills(ctx,"#7fd05a",218,18,r,h);
    s+=tree(ctx,24,236,1.15,"#2f9650",h)+tree(ctx,382,240,1.3,"#37a05a",h);
    s+=flowers(ctx,r,18,222,256,h);
    s+=grp("translate(300 248)",cir(0,-8,9,ball(ctx,tint("#ff4d6d",h)))+rct(-3,-2,6,10,2,"#f4ecd8")+cir(-3,-10,1.6,"#fff")+cir(3,-6,1.4,"#fff"));
  }else if(decor==="espace"){
    s+=cir(70,62,34,ball(ctx,"#ff9a4d"))+ell(70,62,58,12,"none",'stroke="#ffd9a8" stroke-width="5" opacity=".9" transform="rotate(-18 70 62)"')+cir(70,62,34,"none",'stroke="none"');
    s+=cir(330,90,15,ball(ctx,"#5ac8ff"))+cir(250,38,8,ball(ctx,"#ff7fb0"));
    s+=pth("M-10 270 L-10 214 Q70 196 150 212 T290 206 T410 214 L410 270 Z",vgrad(ctx,"#b7a9e6","#6a5aa8"));
    s+=ell(60,236,24,6,"#8f80cf",'opacity=".8"')+ell(250,242,30,7,"#8f80cf",'opacity=".8"')+ell(340,228,16,4,"#8f80cf",'opacity=".8"');
    s+='<path d="M120 20 L190 44" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>';
  }else if(decor==="mer"){
    s+='<rect x="0" y="150" width="400" height="80" fill="'+vgrad(ctx,tint("#3fc5e8",h),tint("#1f7fc4",h))+'"/>';
    for(var w=0;w<7;w++){var wy=158+w*10,wx=r()*60;s+='<path d="M'+wx+' '+wy+' q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="#fff" stroke-width="2" opacity="'+f(.5-w*.05)+'"/>'}
    s+=grp("translate(80 160)",pth("M-16 0 L16 0 L10 8 L-10 8 Z",ball(ctx,tint("#c0762f",h)))+'<path d="M0 0 L0 -26" stroke="#6b4423" stroke-width="2"/>'+pth("M1 -25 L14 -4 L1 -4 Z","#fff"));
    s+=pth("M-10 270 L-10 222 Q90 204 200 220 T410 214 L410 270 Z",vgrad(ctx,tint("#ffe8b0",h),tint("#e8c47a",h)));
    s+=grp("translate(34 230)",'<path d="M0 0 Q-6 -40 6 -64" fill="none" stroke="'+tint("#8a5a2b",h)+'" stroke-width="8" stroke-linecap="round"/>'+[-50,-20,10,40,70].map(function(a){return '<path d="M6 -64 Q'+f(6+Math.cos((a-90)*Math.PI/180)*26)+' '+f(-64+Math.sin((a-90)*Math.PI/180)*26-10)+' '+f(6+Math.cos((a-90)*Math.PI/180)*44)+' '+f(-64+Math.sin((a-90)*Math.PI/180)*44+10)+'" fill="none" stroke="'+tint("#3fa05a",h)+'" stroke-width="9" stroke-linecap="round"/>'}).join("")+cir(6,-62,4,ball(ctx,"#8a5a2b")));
    s+=pth("M340 246 q8 -12 16 0 q-8 4 -16 0Z",ball(ctx,tint("#ff9ab0",h)))+pth("M300 240 q6 -9 12 0 q-6 3 -12 0Z",ball(ctx,tint("#fff",h)));
  }else if(decor==="chateau"){
    s+=hills(ctx,"#6cc07a",176,24,r,h);
    var cs=function(x,w,hh,roof){return rct(x,176-hh,w,hh,4,vgrad(ctx,tint("#f1e6ff",h),tint("#c9b8f0",h)))+pth("M"+(x-4)+" "+(176-hh)+" L"+(x+w/2)+" "+(176-hh-34)+" L"+(x+w+4)+" "+(176-hh)+" Z",ball(ctx,tint(roof,h)))+rct(x+w/2-4,176-hh+12,8,14,4,tint("#5b4b9a",h))+'<path d="M'+(x+w/2)+' '+(176-hh-34)+' L'+(x+w/2)+' '+(176-hh-48)+'" stroke="#6b4423" stroke-width="2"/>'+pth("M"+(x+w/2)+" "+(176-hh-48)+" l12 4 l-12 4Z",tint("#ff4d6d",h))};
    s+=cs(282,26,78,"#e8458c")+cs(352,26,70,"#e8458c")+rct(300,112,54,66,4,vgrad(ctx,tint("#f6edff",h),tint("#cdbdf4",h)))+cs(316,22,96,"#3b5bff");
    s+=pth("M318 178 L318 156 Q327 144 336 156 L336 178 Z",tint("#5b4b9a",h));
    s+=hills(ctx,"#7fd05a",212,16,r,h);
    s+='<path d="M170 262 Q210 230 262 214" fill="none" stroke="'+tint("#f3dfac",h)+'" stroke-width="16" stroke-linecap="round"/>';
    s+=tree(ctx,28,238,1.1,"#37a05a",h)+tree(ctx,110,214,.7,"#46b06a",h)+flowers(ctx,r,12,224,256,h);
  }else if(decor==="montagne"){
    var mt=function(x,w,hh,col){var c=tint(col,h);return pth("M"+x+" 200 L"+(x+w/2)+" "+(200-hh)+" L"+(x+w)+" 200 Z",vgrad(ctx,lighten(c,.15),darken(c,.1)),'stroke="'+c+'" stroke-width="4" stroke-linejoin="round"')+pth("M"+(x+w/2)+" "+(200-hh)+" L"+(x+w/2+hh*.22)+" "+(200-hh+hh*.28)+" L"+(x+w/2+hh*.08)+" "+(200-hh+hh*.22)+" L"+(x+w/2-hh*.06)+" "+(200-hh+hh*.3)+" L"+(x+w/2-hh*.22)+" "+(200-hh+hh*.28)+" Z",tint("#ffffff",h==="nuit"?"nuit":"jour"),'stroke="#fff" stroke-width="3" stroke-linejoin="round"')};
    s+=mt(-30,200,120,"#7a8fd6")+mt(120,230,150,"#6a7fc9")+mt(260,190,110,"#8a9be0");
    s+=hills(ctx,"#58b878",206,16,r,h);
    for(var p=0;p<7;p++)s+=pine(ctx,20+p*60+r()*20,216,.5+r()*.2,"#2f8f5a",h);
    s+=hills(ctx,"#7fd05a",232,12,r,h);
    s+=pine(ctx,18,250,1.2,"#2a8553",h)+pine(ctx,386,252,1.35,"#2f8f5a",h)+flowers(ctx,r,10,236,256,h);
  }else if(decor==="ville"){
    var cols=["#7d8bd8","#a68bff","#5fa8d3","#ff9a8a","#8fd0b0"];
    for(var b=0;b<9;b++){var bx=b*46-6,bh=60+r()*80,bw=40,c=tint(cols[b%5],h);
      s+=rct(bx,200-bh,bw,bh,3,vgrad(ctx,lighten(c,.15),darken(c,.12)));
      for(var wy=206-bh+8;wy<190;wy+=16)for(var wx=bx+6;wx<bx+bw-8;wx+=14)s+=rct(wx,wy,8,9,2,r()>.35?windowLights(h):tint("#33407a",h),'opacity=".9"')}
    s+=rct(-10,200,420,60,0,vgrad(ctx,tint("#6a6f8f",h),tint("#464b6a",h)));
    s+=rct(-10,200,420,10,0,tint("#b8bcd6",h));
    s+='<path d="M0 236 L400 236" stroke="#ffe27a" stroke-width="4" stroke-dasharray="22 16" opacity=".9"/>';
    s+=grp("translate(380 214)",rct(-3,-80,6,82,2,tint("#3a3f5e",h))+rct(-18,-86,26,8,4,tint("#3a3f5e",h))+ell(-8,-76,16,12,glow(ctx,"#ffe27a",.9)));
  }else if(decor==="desert"){
    s+=pth("M60 190 L110 120 L160 190 Z",vgrad(ctx,tint("#f0c27a",h),tint("#d9a65a",h)))+pth("M110 120 L135 156 L110 190 Z",tint("#c9964a",h),'opacity=".5"');
    s+=pth("M-10 270 L-10 190 Q80 168 170 192 T330 186 T410 196 L410 270 Z",vgrad(ctx,tint("#ffd98a",h),tint("#e8b25a",h)));
    s+=pth("M-10 270 L-10 224 Q110 206 220 226 T410 222 L410 270 Z",vgrad(ctx,tint("#ffe29e",h),tint("#f0bd6a",h)));
    var cac=function(x,y,sc){var g=tint("#3fa05a",h),B=ball(ctx,g);return grp("translate("+x+" "+y+") scale("+sc+")",rct(-9,-62,18,64,9,B)+rct(-30,-44,12,24,6,B)+rct(-30,-30,24,10,5,B)+rct(18,-52,12,28,6,B)+rct(10,-34,20,10,5,B)+shine(-3,-48,2.5,10,0,.3))};
    s+=cac(340,244,1)+cac(40,236,.7);
    s+=ell(250,246,16,7,tint("#b98a4a",h))+ell(246,242,10,6,ball(ctx,tint("#c9964a",h)));
  }else if(decor==="chambre"){
    s+='<rect x="-20" y="-20" width="440" height="300" fill="'+vgrad(ctx,tint("#ffd9e8",h),tint("#d9d0ff",h))+'"/>';
    s+=rct(-10,190,420,80,0,vgrad(ctx,tint("#e8b87a",h),tint("#c98a4b",h)));
    for(var pl=0;pl<5;pl++)s+='<path d="M-10 '+(200+pl*14)+' L410 '+(200+pl*14)+'" stroke="'+tint("#b87a3a",h)+'" stroke-width="1.5" opacity=".5"/>';
    s+=rct(22,34,84,92,8,vgrad(ctx,"#0d1747","#3b3e91"),'stroke="#fff" stroke-width="5"')+[[40,52],[56,84],[90,96],[44,106],[76,48]].map(function(p){return star5(p[0],p[1],4,"#fff8c0")}).join("")+cir(84,60,12,ball(ctx,"#fff0b3"))+rct(60,32,6,92,0,"#fff",'opacity=".8"');
    s+=pth("M14 30 Q30 80 14 134 L36 134 Q50 80 36 30 Z",ball(ctx,tint("#ff7fb0",h)))+pth("M114 30 Q98 80 114 134 L92 134 Q78 80 92 30 Z",ball(ctx,tint("#ff7fb0",h)));
    s+=grp("translate(300 196)",rct(-70,-54,140,56,10,ball(ctx,tint("#8b5cf6",h)))+rct(-70,-30,140,34,10,ball(ctx,tint("#3b5bff",h)))+rct(-68,-70,34,24,12,ball(ctx,tint("#fff",h)))+star5(0,-14,8,"#ffd23f",'opacity=".9"')+star5(36,-10,5,"#ffd23f",'opacity=".9"'));
    s+=ell(130,244,70,12,ball(ctx,tint("#ff9a8a",h)))+ell(130,244,46,7,ball(ctx,tint("#ffd23f",h)))+ell(130,244,22,4,ball(ctx,tint("#2bd1a8",h)));
    s+=rct(150,60,70,70,6,tint("#a86a3a",h))+rct(156,66,58,26,3,tint("#7a4a22",h));
    var bk=["#ff4d6d","#ffd23f","#2bd1a8","#3b5bff","#a68bff"];bk.forEach(function(c,q){s+=rct(160+q*10,70,8,18,2,tint(c,h))});
    s+='<path d="M0 12 Q100 30 200 14 T400 18" fill="none" stroke="#6b4423" stroke-width="1.8"/>';
    for(var gl=0;gl<9;gl++){var gx=20+gl*44;s+=star5(gx,24+(gl%2)*6,6,gl%2?"#ffd23f":"#ff7fb0")}
  }
  return s;
}

function haze(ctx,h){
  var id=nid(ctx),col=h==="jour"?"#ffffff":h==="soir"?"#ffb3a0":"#6a7bd6",op=h==="jour"?.34:h==="soir"?.3:.22;
  ctx.defs+='<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+col+'" stop-opacity="0"/><stop offset=".5" stop-color="'+col+'" stop-opacity="'+op+'"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></linearGradient>';
  return '<rect x="0" y="116" width="400" height="86" fill="url(#'+id+')"/>';
}
function sparkles(ctx,r,h,n){
  var col=h==="jour"?"#fff6b0":h==="soir"?"#ffd27a":"#c8ffb0",s="";
  for(var i=0;i<n;i++){var x=10+r()*380,y=60+r()*150,k=2.5+r()*4;
    s+=cir(x,y,k*2.4,glow(ctx,col,.55))+cir(x,y,k*.45,"#fff",'opacity=".9"')}
  return s;
}
function tufts(ctx,r,h){
  var s="",c=tint("#3fa05a",h),d=tint("#2c8a4a",h);
  for(var i=0;i<30;i++){var x=r()*410-5,y=252+r()*10,k=.7+r()*.7;
    s+=pth("M"+f(x)+" "+f(y)+" Q"+f(x-3*k)+" "+f(y-12*k)+" "+f(x-7*k)+" "+f(y-16*k)+" Q"+f(x+1*k)+" "+f(y-9*k)+" "+f(x+3*k)+" "+f(y)+" Z"+" M"+f(x+2)+" "+f(y)+" Q"+f(x+4*k)+" "+f(y-14*k)+" "+f(x+9*k)+" "+f(y-18*k)+" Q"+f(x+6*k)+" "+f(y-8*k)+" "+f(x+8)+" "+f(y)+" Z",i%2?c:d,'stroke="none"')}
  return s;
}
function splatter(r){
  var cols=["#ff7fb0","#ffd23f","#2bd1a8","#a68bff","#ff8a3d","#5ac8ff"],s="";
  for(var i=0;i<16;i++){var edge=r()<.5,x=edge?(r()<.5?r()*70:330+r()*70):r()*400,y=edge?r()*260:(r()<.5?r()*35:225+r()*35);
    s+=cir(x,y,1+r()*3.2,adj(cols[i%6]),'opacity="'+f(.35+r()*.3)+'"')}
  return s;
}
function paintFilter(st){
  var T=function(freq,seed,lo,hi,res,oct){
    var a=f((hi-lo)*2.2),b=f(lo-0.2*a);
    return '<feTurbulence type="fractalNoise" baseFrequency="'+freq+'" numOctaves="'+(oct||2)+'" seed="'+seed+'" result="t'+res+'"/>'+
      '<feColorMatrix in="t'+res+'" type="matrix" values="'+a+' 0 0 0 '+b+'  '+a+' 0 0 0 '+b+'  '+a+' 0 0 0 '+b+'  0 0 0 0 1" result="x'+res+'"/>'};
  var open='<filter id="pf" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">';
  if(st==="aquarelle")return open+
    '<feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="3" result="n"/>'+
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d"/>'+
    '<feGaussianBlur in="d" stdDeviation="0.6" result="b"/>'+
    T("0.012 0.015",11,.82,1,1,2)+T("0.65",5,.9,1,2,3)+
    '<feBlend in="b" in2="x1" mode="multiply" result="m1"/><feBlend in="m1" in2="x2" mode="multiply" result="m2"/>'+
    '<feColorMatrix in="m2" type="matrix" values="1.1 0 0 0 0  0 1.1 0 0 0  0 0 1.1 0 0  0 0 0 1 0"/></filter>';
  if(st==="feutre")return open+
    '<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" result="n"/>'+
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/>'+
    T("0.012 0.4",4,.87,1,1,2)+T("0.9",9,.93,1,2,2)+
    '<feBlend in="d" in2="x1" mode="multiply" result="m1"/><feBlend in="m1" in2="x2" mode="multiply" result="m2"/>'+
    '<feColorMatrix in="m2" type="matrix" values="1.08 0 0 0 0  0 1.08 0 0 0  0 0 1.08 0 0  0 0 0 1 0"/></filter>';
  return open+
    '<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="6" result="n"/>'+
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="3.6" xChannelSelector="R" yChannelSelector="G" result="d"/>'+
    T("0.03 0.22",8,.88,1,1,3)+T("0.8",2,.92,1,2,2)+
    '<feBlend in="d" in2="x1" mode="multiply" result="m1"/><feBlend in="m1" in2="x2" mode="multiply" result="m2"/>'+
    '<feColorMatrix in="m2" type="matrix" values="1.09 0 0 0 0  0 1.09 0 0 0  0 0 1.09 0 0  0 0 0 1 0"/></filter>';
}
/* ===== Ajouts v8 : espèces, tenues, poses, décors, éléments, ambiances ===== */
var VETS=["gilet","pull","robe","salopette","echarpe","aucun"];
var ACTIONS=["debout","saute","court","danse","pointe"];
var AMBIANCES=["aucun","papillons","oiseaux","poissons","lucioles","neige","pluie","bulles","feuilles"];
var ELEMENTS=["arcenciel","montgolfiere","maison","tente","moulin","phare","volcan","igloo","champignons","ovni","cerfvolant","pont"];
var NEWSP=["grenouille","hibou","elephant","pingouin","tortue","lion","girafe","licorne"];

/* ---------- Tenues ---------- */
function outfit(ctx,kind,t,sp){
  var dt=darken(t,.3),BT=ball(ctx,t),vid=nid(ctx),s="";
  ctx.defs+='<clipPath id="'+vid+'"><ellipse cx="0" cy="-46" rx="33.8" ry="40.8"/></clipPath>';
  var cl=function(inner){return '<g clip-path="url(#'+vid+')">'+inner+'</g>'};
  if(kind==="aucun")return "";
  if(kind==="pull"){
    var st="";for(var y=-60;y<8;y+=15)st+=rct(-40,y,80,6.5,0,lighten(t,.72),'opacity=".9"');
    return cl(rct(-40,-72,80,90,0,BT)+st+shine(-15,-34,5,13,12,.3))+ell(0,-66,19,7,darken(t,.12));
  }
  if(kind==="robe"){
    s+=pth("M-30 -46 Q-54 -20 -46 -6 Q0 6 46 -6 Q54 -20 30 -46 Z",BT);
    for(var d=0;d<6;d++)s+=cir(-30+d*12,-14+(d%2)*-10,2.6,lighten(t,.7),'opacity=".85"');
    s+=cl(pth("M-40 -70 L40 -70 L40 -44 L-40 -44 Z",BT));
    s+=rct(-31,-52,62,8,3,ball(ctx,lighten(t,.45)))+pth("M0 -48 L-9 -58 L-9 -40 Z M0 -48 L9 -58 L9 -40 Z",ball(ctx,"#ffd23f"))+cir(0,-48,3.4,"#ffb347");
    return s;
  }
  if(kind==="salopette"){
    s+=cl(rct(-40,-76,80,30,0,ball(ctx,lighten(t,.78)))+rct(-40,-50,80,70,0,BT)+rct(-24,-76,9,34,0,BT)+rct(15,-76,9,34,0,BT)+rct(-13,-46,26,18,4,darken(t,.14)));
    s+=cir(-19.5,-50,3.4,ball(ctx,"#ffd23f"))+cir(19.5,-50,3.4,ball(ctx,"#ffd23f"))+shine(-18,-30,4,11,10,.3);
    return s;
  }
  if(kind==="echarpe"){
    s+=ell(0,-68,31,10,BT);
    for(var q=-2;q<=2;q++)s+=rct(q*11-3,-77,6,17,2,lighten(t,.7),'opacity=".9"');
    s+=rct(14,-68,15,40,5,BT)+rct(14,-50,15,6,0,lighten(t,.7))+rct(14,-38,15,6,0,lighten(t,.7))+rct(14,-31,15,4,2,lighten(t,.3));
    return s;
  }
  /* gilet */
  s+=cl(
    pth("M-40 -66 L-9 -67 L0 -48 L9 -67 L40 -66 L40 10 L-40 10 Z",BT)+
    rct(-40,-26,80,7,0,"#ffe27a",'opacity=".92"')+
    pth("M-9 -67 L-21 -62 L-7 -49 Z",dt)+pth("M9 -67 L21 -62 L7 -49 Z",dt)+
    '<path d="M0 -48 L0 -6" stroke="'+dt+'" stroke-width="2.4" stroke-linecap="round"/>'+
    shine(-15,-34,5,13,12,.3));
  s+=cir(-16,-40,8,ball(ctx,"#ffd23f"))+star5(-16,-40,5.2,"#fff",'opacity=".9"');
  return s;
}

/* ---------- Éléments derrière le corps / la tête des nouvelles espèces ---------- */
function backExtras(ctx,sp,o,c,c2,t){
  var B=ball(ctx,c),B2=ball(ctx,c2),DK=ball(ctx,darken(c,.2)),s="";
  if(sp==="lion"){
    s+='<path d="M28 -22 Q66 -10 60 -54" fill="none" stroke="'+c+'" stroke-width="9" stroke-linecap="round"/>'+cir(60,-58,10,ball(ctx,"#a85a1a"));
    var mane=ball(ctx,"#b8651b");
    s+=cir(0,-100,60,mane);
    for(var k=0;k<12;k++){var a=k*Math.PI/6;s+=cir(Math.cos(a)*54,-100+Math.sin(a)*50,19,mane)}
    s+=cir(-34,-132,13,B)+cir(34,-132,13,B)+cir(-34,-132,6.5,"#ffb3c1")+cir(34,-132,6.5,"#ffb3c1");
  }
  if(sp==="licorne"){
    s+='<path d="M26 -30 Q72 -26 62 -70" fill="none" stroke="'+t+'" stroke-width="11" stroke-linecap="round"/>'+'<path d="M30 -26 Q56 -22 56 -52" fill="none" stroke="#ff7fb0" stroke-width="6" stroke-linecap="round"/>';
    var mn=ball(ctx,t);
    s+=cir(-48,-118,15,mn)+cir(-52,-98,15,ball(ctx,"#ff7fb0"))+cir(-48,-78,13,mn)+cir(-34,-136,15,ball(ctx,"#ff7fb0"));
    s+=pth("M-30 -128 L-26 -158 L-8 -136 Z",B,'stroke="'+c+'" stroke-width="7" stroke-linejoin="round"')+pth("M30 -128 L26 -158 L8 -136 Z",B,'stroke="'+c+'" stroke-width="7" stroke-linejoin="round"');
    s+=pth("M-9 -138 L0 -190 L9 -138 Z",ball(ctx,"#ffd23f"),'stroke="#ffd23f" stroke-width="4" stroke-linejoin="round"')+'<path d="M-6 -150 L6 -154 M-5 -162 L5 -166 M-3 -174 L3 -176" stroke="#ff9f43" stroke-width="2.2" stroke-linecap="round"/>';
  }
  if(sp==="elephant"){
    s+=ell(-56,-104,28,34,B,'transform="rotate(14 -56 -104)"')+ell(-55,-102,17,24,"#ffb3c1",'transform="rotate(14 -55 -102)"');
    s+=ell(56,-104,28,34,B,'transform="rotate(-14 56 -104)"')+ell(55,-102,17,24,"#ffb3c1",'transform="rotate(-14 55 -102)"');
    s+='<path d="M28 -22 Q40 -16 38 -4" fill="none" stroke="'+c+'" stroke-width="6" stroke-linecap="round"/>';
  }
  if(sp==="hibou"){
    s+=pth("M-40 -122 L-46 -160 L-12 -138 Z",DK,'stroke="'+darken(c,.2)+'" stroke-width="7" stroke-linejoin="round"')+pth("M40 -122 L46 -160 L12 -138 Z",DK,'stroke="'+darken(c,.2)+'" stroke-width="7" stroke-linejoin="round"');
    s+=pth("M-34 -60 Q-70 -50 -62 -14 Q-46 -30 -34 -22 Z",DK)+pth("M34 -60 Q70 -50 62 -14 Q46 -30 34 -22 Z",DK);
  }
  if(sp==="girafe"){
    s+=rct(-24,-152,7,26,3.5,B)+cir(-20.5,-153,7,ball(ctx,darken(c,.4)))+rct(17,-152,7,26,3.5,B)+cir(20.5,-153,7,ball(ctx,darken(c,.4)));
    s+=ell(-52,-112,15,8,B,'transform="rotate(-22 -52 -112)"')+ell(52,-112,15,8,B,'transform="rotate(22 52 -112)"');
    s+='<path d="M28 -22 Q54 -20 52 -46" fill="none" stroke="'+c+'" stroke-width="7" stroke-linecap="round"/>'+cir(52,-50,6,ball(ctx,darken(c,.4)));
  }
  if(sp==="grenouille"){
    s+=cir(-26,-128,20,B)+cir(26,-128,20,B);
  }
  if(sp==="tortue"){
    var sh=ball(ctx,"#8a5a2b");
    s+=ell(0,-50,49,46,sh)+ell(0,-50,49,46,"none",'stroke="#5a3a1a" stroke-width="3"');
    s+='<path d="M-18 -78 L0 -66 L18 -78 M0 -66 L0 -44 M-40 -50 L-24 -48 L0 -44 L24 -48 L40 -50 M-24 -48 L-30 -22 M24 -48 L30 -22" fill="none" stroke="#5a3a1a" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>';
    s+=ell(-22,-72,10,5,"#fff",'opacity=".25" transform="rotate(-25 -22 -72)"');
  }
  return s;
}

/* ---------- Museau / nez / bec selon l'espèce ---------- */
function muzzle(ctx,sp,c,c2,mw,mh){
  var B=ball(ctx,c),B2=ball(ctx,c2),s="";
  if(sp==="pingouin"){
    s+=ell(0,-98,38,31,B2)+ell(-20,-106,15,15,"#fff",'opacity=".0"');
    s+=pth("M-11 -90 Q0 -78 11 -90 Q0 -99 -11 -90 Z",ball(ctx,"#ff9f43"),'stroke="#ff9f43" stroke-width="3" stroke-linejoin="round"');
    return s;
  }
  if(sp==="hibou"){
    s+=ell(-20,-104,23,23,B2)+ell(20,-104,23,23,B2);
    s+=pth("M0 -98 L-8 -84 L0 -72 L8 -84 Z",ball(ctx,"#ff9f43"),'stroke="#ff9f43" stroke-width="3" stroke-linejoin="round"');
    return s;
  }
  if(sp==="elephant"){
    s+=ell(0,-88,22,18,B2);
    s+='<path d="M0 -96 Q-4 -72 8 -64 Q20 -58 22 -72" fill="none" stroke="'+darken(c,.12)+'" stroke-width="19" stroke-linecap="round"/>'+'<path d="M0 -96 Q-4 -72 8 -64 Q20 -58 22 -72" fill="none" stroke="'+c+'" stroke-width="15" stroke-linecap="round"/>'+'<path d="M-2 -92 Q-5 -74 4 -68" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>';
    s+=cir(20,-70,2.4,darken(c,.5))+cir(25,-72,2,darken(c,.5));
    return s;
  }
  if(sp==="grenouille"){
    s+=ell(0,-86,34,16,B2)+cir(-6,-96,2,darken(c,.45))+cir(6,-96,2,darken(c,.45));
    return s;
  }
  if(sp==="tortue"){
    s+=ell(0,-86,22,15,B2)+cir(-5,-92,2,darken(c,.45))+cir(5,-92,2,darken(c,.45));
    return s;
  }
  if(sp==="lion"){
    s+=ell(0,-86,26,18,ball(ctx,"#fde3b0"))+ell(0,-93,8,5.5,ball(ctx,"#7a3a1a"))+cir(-2,-94.5,2,"#fff",'opacity=".8"');
    return s;
  }
  if(sp==="girafe"){
    s+=ell(0,-86,26,18,ball(ctx,"#fbe3a0"))+cir(-9,-93,2.4,darken(c,.5))+cir(9,-93,2.4,darken(c,.5));
    s+=cir(-30,-120,6.5,ball(ctx,darken(c,.4)))+cir(32,-112,5,ball(ctx,darken(c,.4)))+cir(-36,-100,4,ball(ctx,darken(c,.4)));
    return s;
  }
  if(sp==="licorne"){
    s+=ell(0,-86,22,15,ball(ctx,"#ffe6f2"))+cir(-6,-92,2.4,"#d66a9a")+cir(6,-92,2.4,"#d66a9a");
    return s;
  }
  s+=ell(0,-86,mw,mh,B2);
  if(sp==="dragon")s+=cir(-6,-92,2.4,darken(c,.45))+cir(6,-92,2.4,darken(c,.45));
  else s+=ell(0,-93,7.5,5.5,ball(ctx,sp==="chat"||sp==="souris"||sp==="lapin"?"#ff8fa3":"#2a1f3d"))+cir(-2,-94.5,2,"#fff",'opacity=".8"');
  return s;
}
function bodyMarks(ctx,sp,c){
  if(sp==="girafe"){var d=ball(ctx,darken(c,.4));return cir(-24,-46,7,d)+cir(22,-30,6,d)+cir(26,-62,5,d)+cir(-14,-18,5,d)}
  if(sp==="hibou"){var p='stroke="'+darken(c,.3)+'" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"';return '<path d="M-14 -50 q4 5 8 0 M-2 -50 q4 5 8 0 M10 -50 q4 5 8 0 M-8 -38 q4 5 8 0 M4 -38 q4 5 8 0 M-14 -26 q4 5 8 0 M-2 -26 q4 5 8 0 M10 -26 q4 5 8 0" '+p+'/>'}
  return "";
}

/* ---------- Objets supplémentaires ---------- */
function objet2(ctx,name){
  var s=ell(0,2,26,5,"#000",'opacity=".25" filter="url(#bl)"');
  if(name==="telescope"){
    s+=pth("M-12 0 L-2 -34 L2 -34 L-8 0 Z",ball(ctx,"#7a5a3a"))+pth("M12 0 L2 -34 L-2 -34 L8 0 Z",ball(ctx,"#7a5a3a"))+'<g transform="rotate(-35 0 -38)">'+rct(-32,-48,52,18,5,ball(ctx,"#3b5bff"))+rct(-40,-52,14,26,4,ball(ctx,"#ffd23f"))+rct(16,-45,10,12,3,ball(ctx,"#ff4d6d"))+shine(-10,-44,12,3,0,.5)+'</g>';
  }else if(name==="clef"){
    s+=cir(0,-52,15,ball(ctx,"#ffd23f"))+cir(0,-52,6.5,"#fff7c9")+rct(-4,-38,8,40,3,ball(ctx,"#ffd23f"))+rct(4,-12,12,6,2,ball(ctx,"#ffd23f"))+rct(4,-24,9,6,2,ball(ctx,"#ffd23f"))+star5(18,-70,5,"#fff8c0")+star5(-18,-72,3.5,"#fff8c0");
  }else if(name==="gateau"){
    s+=rct(-30,-24,60,24,5,ball(ctx,"#ffb3c8"))+rct(-24,-46,48,24,5,ball(ctx,"#fff3d6"))+rct(-30,-28,60,7,3,ball(ctx,"#ff7fb0"))+rct(-1.5,-62,3,16,1,"#ffffff");
    s+=pth("M0 -66 Q-5 -72 0 -78 Q5 -72 0 -66 Z","#ffb347")+cir(-14,-50,3.2,ball(ctx,"#ff4d6d"))+cir(14,-50,3.2,ball(ctx,"#ff4d6d"));
  }else if(name==="oeuf"){
    s+=ell(0,-34,22,30,ball(ctx,"#8be0c8"))+'<path d="M-20 -28 l7 -7 l7 7 l7 -7 l7 7 l7 -7 l7 7" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>'+cir(-8,-36,4,"#ffd23f",'opacity=".9"')+cir(10,-22,5,"#ff7fb0",'opacity=".9"')+shine(-9,-50,5,10,-15,.5);
  }else if(name==="couronne"){
    s+=pth("M-26 0 L-30 -36 L-14 -20 L0 -44 L14 -20 L30 -36 L26 0 Z",ball(ctx,"#ffd23f"))+rct(-27,-8,54,8,3,ball(ctx,"#ffb347"))+cir(-30,-38,4,ball(ctx,"#ff4d6d"))+cir(0,-47,4.5,ball(ctx,"#3b5bff"))+cir(30,-38,4,ball(ctx,"#2bd1a8"))+cir(0,-18,4,ball(ctx,"#ff4d6d"));
  }else if(name==="potion"){
    s+=ell(0,-22,22,22,ball(ctx,"#8b5cf6"))+rct(-7,-56,14,20,3,ball(ctx,"#cdbdf4"))+rct(-9,-62,18,8,3,ball(ctx,"#9a6a3e"))+ell(0,-22,17,16,ball(ctx,"#c77dff"),'opacity=".8"')+cir(-5,-30,3.4,"#fff",'opacity=".7"')+cir(6,-20,2.4,"#fff",'opacity=".7"')+cir(10,-70,3,"#c77dff",'opacity=".7"')+cir(-4,-78,2.2,"#c77dff",'opacity=".7"');
  }else return "";
  return s;
}

/* ---------- Éléments de décor (arrière-plan) ---------- */
function elem(ctx,name,x,y,sc,h){
  var s="";
  if(name==="arcenciel"){
    ["#ff4d6d","#ff9f43","#ffd23f","#2bd1a8","#3b9cff","#8b5cf6"].forEach(function(c,k){var R=96-k*7.5;s+='<path d="M'+f(-R)+' 0 A'+R+' '+R+' 0 0 1 '+R+' 0" fill="none" stroke="'+tint(c,h)+'" stroke-width="8" opacity=".85"/>'});
    s+=cloud(ctx,-96,-2,.55,"#ffffff")+cloud(ctx,96,-2,.55,"#ffffff");
  }else if(name==="montgolfiere"){
    var cs=["#ff4d6d","#ffd23f","#3b5bff"];
    s+=ell(0,-44,28,34,ball(ctx,tint("#ff4d6d",h)))+ell(0,-44,13,34,ball(ctx,tint("#ffd23f",h)))+ell(-18,-40,8,30,ball(ctx,tint("#3b5bff",h)),'opacity=".85"')+pth("M-14 -12 L14 -12 L8 4 L-8 4 Z",ball(ctx,tint("#c0762f",h)))+'<path d="M-12 -12 L-7 6 M12 -12 L7 6" stroke="#6b4423" stroke-width="1.6"/>'+rct(-9,4,18,12,3,ball(ctx,tint("#a86a3a",h)))+shine(-10,-58,5,12,-15,.4);
  }else if(name==="maison"){
    s+=ell(0,2,42,6,"#000",'opacity=".18"')+rct(-32,-38,64,38,3,ball(ctx,tint("#fff3d6",h)))+pth("M-40 -36 L0 -76 L40 -36 Z",ball(ctx,tint("#e8458c",h)))+rct(-6,-24,14,24,4,tint("#7a4a22",h))+rct(-26,-30,14,14,2,tint(windowLights(h),h),'stroke="#7a4a22" stroke-width="2.4"')+rct(14,-30,14,14,2,tint(windowLights(h),h),'stroke="#7a4a22" stroke-width="2.4"')+rct(16,-72,9,18,2,tint("#b35a3a",h))+cir(20,-82,5,"#fff",'opacity=".7"')+cir(26,-92,7,"#fff",'opacity=".5"');
  }else if(name==="tente"){
    s+=ell(0,2,40,6,"#000",'opacity=".18"')+pth("M-38 0 L0 -62 L38 0 Z",ball(ctx,tint("#ff8a3d",h)))+pth("M0 -62 L12 0 L-12 0 Z",ball(ctx,tint("#ffd23f",h)))+pth("M-6 0 L0 -26 L6 0 Z",tint("#5b3a1a",h))+'<path d="M0 -62 L0 -80" stroke="#6b4423" stroke-width="2.4"/>'+pth("M0 -80 L16 -75 L0 -70 Z",tint("#3b5bff",h));
  }else if(name==="moulin"){
    s+=ell(0,2,30,5,"#000",'opacity=".18"')+pth("M-20 0 L-12 -64 L12 -64 L20 0 Z",ball(ctx,tint("#fff3d6",h)))+pth("M-16 -62 L0 -84 L16 -62 Z",ball(ctx,tint("#c0392b",h)))+rct(-5,-16,10,16,3,tint("#7a4a22",h));
    s+='<g transform="translate(0 -62) rotate(25)">'+[0,90,180,270].map(function(a){return '<g transform="rotate('+a+')">'+rct(-3,-50,6,50,2,tint("#7a4a22",h))+rct(3,-48,16,24,2,tint("#ffffff",h),'opacity=".9"')+'</g>'}).join("")+cir(0,0,5,ball(ctx,"#7a4a22"))+'</g>';
  }else if(name==="phare"){
    s+=ell(0,2,28,5,"#000",'opacity=".18"')+pth("M-16 0 L-10 -78 L10 -78 L16 0 Z",ball(ctx,tint("#ffffff",h)))+pth("M-14 -18 L-12 -34 L12 -34 L14 -18 Z",tint("#e8458c",h))+pth("M-11 -50 L-10 -64 L10 -64 L11 -50 Z",tint("#e8458c",h))+rct(-12,-90,24,12,3,tint("#ffe27a",h))+ell(0,-84,34,26,glow(ctx,"#ffe27a",h==="jour"?.4:.85))+pth("M-14 -90 L0 -106 L14 -90 Z",ball(ctx,tint("#c0392b",h)));
  }else if(name==="volcan"){
    s+=pth("M-60 0 L-18 -70 L18 -70 L60 0 Z",ball(ctx,tint("#8a5a3a",h)))+pth("M-18 -70 Q0 -60 18 -70 Q10 -52 0 -58 Q-8 -46 -18 -70 Z",ball(ctx,"#ff6a2b"))+ell(0,-76,30,24,glow(ctx,"#ff8a3d",.55))+cloud(ctx,6,-100,.7,"#9a9aa8")+cloud(ctx,22,-120,.5,"#b5b5c2");
  }else if(name==="igloo"){
    s+=ell(0,2,44,6,"#000",'opacity=".15"')+pth("M-40 0 Q-40 -50 0 -50 Q40 -50 40 0 Z",ball(ctx,tint("#f4fbff",h)))+'<path d="M-36 -18 L36 -18 M-28 -34 L28 -34 M-14 -50 L-14 -34 M14 -50 L14 -34 M-26 -18 L-26 -34 M26 -18 L26 -34 M0 -34 L0 -18" stroke="#b8d6ee" stroke-width="2" fill="none"/>'+pth("M-12 0 Q-12 -22 0 -22 Q12 -22 12 0 Z",tint("#5a7a9a",h));
  }else if(name==="champignons"){
    [[-30,0,.9,"#ff4d6d"],[4,4,1.25,"#e8458c"],[34,0,.7,"#ff9f43"]].forEach(function(m){
      s+=grp("translate("+m[0]+" "+m[1]+") scale("+m[2]+")",rct(-7,-34,14,34,6,ball(ctx,tint("#fff3d6",h)))+pth("M-34 -32 Q-34 -70 0 -70 Q34 -70 34 -32 Q0 -24 -34 -32 Z",ball(ctx,tint(m[3],h)))+cir(-14,-52,4.5,"#fff",'opacity=".95"')+cir(10,-60,5.5,"#fff",'opacity=".95"')+cir(20,-44,3.5,"#fff",'opacity=".95"')+shine(-14,-62,8,4,-20,.4));
    });
  }else if(name==="ovni"){
    s+=ell(0,6,40,16,glow(ctx,"#7fe9ff",.5))+ell(0,0,36,11,ball(ctx,"#c9d3ea"))+pth("M-17 -3 Q0 -34 17 -3 Z",ball(ctx,"#7fe9ff"),'opacity=".9"')+cir(-22,2,2.8,"#ffe27a")+cir(0,4,2.8,"#ff7fb0")+cir(22,2,2.8,"#ffe27a")+shine(-8,-16,5,3,-20,.6);
  }else if(name==="cerfvolant"){
    s+='<path d="M0 22 Q-14 44 6 60 T-6 96" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/>'+pth("M0 -26 L18 0 L0 24 L-18 0 Z",ball(ctx,tint("#ff4d6d",h)))+pth("M0 -26 L18 0 L0 24 Z",ball(ctx,tint("#ffd23f",h)))+'<path d="M0 -26 L0 24 M-18 0 L18 0" stroke="#fff" stroke-width="1.4" opacity=".8"/>'+cir(-4,32,3.4,tint("#3b5bff",h))+cir(6,48,3.4,tint("#2bd1a8",h))+cir(-2,66,3.4,tint("#ff7fb0",h));
  }else if(name==="pont"){
    s+=ell(0,6,64,6,"#000",'opacity=".15"')+'<path d="M-60 0 Q0 -46 60 0 L60 -9 Q0 -55 -60 -9 Z" fill="'+ball(ctx,tint("#a86a3a",h))+'" stroke="#5a3a1a" stroke-width="2"/>'+'<path d="M-58 -14 Q0 -64 58 -14" fill="none" stroke="'+tint("#7a4a22",h)+'" stroke-width="3.5" stroke-linecap="round"/>'+[-44,-24,0,24,44].map(function(px){var py=-9-(46*(1-(px/60)*(px/60)))*.98;return '<path d="M'+px+' '+f(py+2)+' L'+px+' '+f(py-12)+'" stroke="'+tint("#7a4a22",h)+'" stroke-width="3" stroke-linecap="round"/>'}).join("");
  }
  return grp("translate("+f(x)+" "+f(y)+") scale("+f(sc)+")",s);
}
var SKY_ELEMS={arcenciel:1,montgolfiere:1,ovni:1,cerfvolant:1};
var ELEM_DEF={
  foret:["champignons","maison","pont","cerfvolant"],espace:["ovni"],mer:["phare","montgolfiere","arcenciel"],chateau:["arcenciel","montgolfiere","moulin"],
  montagne:["tente","arcenciel","maison"],ville:["montgolfiere","cerfvolant","arcenciel"],desert:["tente","ovni","montgolfiere"],
  jungle:["champignons","pont","arcenciel"],banquise:["igloo","montgolfiere"],ferme:["moulin","maison","arcenciel"],
  fete:["montgolfiere","cerfvolant"],savane:["tente","arcenciel","montgolfiere"],jardin:["maison","cerfvolant","arcenciel","moulin"]
};
var AMB_DEF={foret:"papillons",mer:"oiseaux",montagne:"oiseaux",chateau:"oiseaux",jungle:"oiseaux",savane:"oiseaux",ferme:"oiseaux",jardin:"papillons",
  banquise:"neige",sousmarin:"bulles",grotte:"lucioles",desert:"aucun",ville:"oiseaux",fete:"aucun",espace:"aucun",chambre:"aucun"};

/* ---------- Ambiances (vie, météo) ---------- */
function ambiance(ctx,name,r,h,decor){
  var s="",k,x,y;
  if(name==="papillons"&&h==="nuit")name="lucioles";
  if(name==="oiseaux"&&h==="nuit")name="lucioles";
  if(name==="papillons"){
    var cs=["#ff7fb0","#ffd23f","#a68bff","#5ac8ff"];
    for(k=0;k<5;k++){x=20+r()*360;y=70+r()*120;var c=cs[k%4],sc=.8+r()*.6,rot=(r()-.5)*50;
      s+=grp("translate("+f(x)+" "+f(y)+") rotate("+f(rot)+") scale("+f(sc)+")",ell(-5,-2,6,8,c,'transform="rotate(-30 -5 -2)"')+ell(5,-2,6,8,c,'transform="rotate(30 5 -2)"')+ell(-3,5,4,5,lighten(c,.4),'transform="rotate(-20 -3 5)"')+ell(3,5,4,5,lighten(c,.4),'transform="rotate(20 3 5)"')+rct(-1,-6,2,14,1,"#3a2a3d",'stroke="none"'))}
  }else if(name==="oiseaux"){
    for(k=0;k<6;k++){x=30+r()*340;y=30+r()*90;var q=.8+r()*.9;
      s+='<path d="M'+f(x-8*q)+' '+f(y)+' q'+f(4*q)+' '+f(-8*q)+' '+f(8*q)+' '+f(-1*q)+' q'+f(4*q)+' '+f(-7*q)+' '+f(8*q)+' '+f(8*q)+'" fill="none" stroke="'+(h==="soir"?"#5b3a6a":"#33407a")+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'}
  }else if(name==="poissons"){
    var fc=["#ff9f43","#ff6f91","#ffd23f","#c77dff"];
    for(k=0;k<5;k++){x=30+r()*340;y=(decor==="mer"?170+r()*50:50+r()*140);var c2=fc[k%4],sc2=.8+r()*.8,dir=r()<.5?-1:1;
      s+=grp("translate("+f(x)+" "+f(y)+") scale("+f(dir*sc2)+" "+f(sc2)+")",pth("M-12 0 L-22 -8 L-22 8 Z",c2)+ell(0,0,14,9,ball(ctx,c2))+cir(6,-2,2.4,"#fff")+cir(6.6,-2,1.2,"#222")+'<path d="M-2 -8 Q-4 0 -2 8" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>')}
  }else if(name==="lucioles"){
    for(k=0;k<16;k++){x=r()*400;y=60+r()*170;var g=2+r()*3;s+=cir(x,y,g*3.2,glow(ctx,"#e9ff7a",.75))+cir(x,y,g*.45,"#fffbd0")}
  }else if(name==="neige"){
    for(k=0;k<46;k++){x=r()*400;y=r()*250;s+=cir(x,y,.9+r()*2.4,"#ffffff",'opacity="'+f(.55+r()*.4)+'"')}
  }else if(name==="pluie"){
    s+=rct(-10,-10,420,280,0,"#2a3a6a",'opacity=".18"');
    for(k=0;k<44;k++){x=r()*420;y=r()*250;s+='<path d="M'+f(x)+' '+f(y)+' l-4 14" stroke="#cfe6ff" stroke-width="1.6" stroke-linecap="round" opacity="'+f(.45+r()*.35)+'"/>'}
  }else if(name==="bulles"){
    for(k=0;k<16;k++){x=r()*400;y=r()*230;var br=2+r()*7;s+=cir(x,y,br,"#ffffff",'fill-opacity=".14" stroke="#fff" stroke-width="1.5" stroke-opacity=".7"')+cir(x-br*.3,y-br*.3,br*.22,"#fff",'opacity=".8"')}
  }else if(name==="feuilles"){
    var lc=["#ff8a3d","#e8458c","#ffd23f","#c0392b"];
    for(k=0;k<12;k++){x=r()*400;y=r()*230;s+=grp("translate("+f(x)+" "+f(y)+") rotate("+f(r()*360)+")",pth("M0 -7 Q7 -2 0 8 Q-7 -2 0 -7 Z",lc[k%4],'opacity=".9"')+'<path d="M0 -6 L0 7" stroke="#8a3a1a" stroke-width="1" opacity=".6"/>')}
  }
  return s;
}

/* ---------- Nouveaux décors ---------- */
function palm(ctx,x,y,sc,h){
  var s='<path d="M0 0 Q-14 -50 6 -96" fill="none" stroke="'+tint("#8a5a2b",h)+'" stroke-width="10" stroke-linecap="round"/>';
  [-70,-35,0,35,70,105,-105].forEach(function(a){var rad=(a-90)*Math.PI/180,ex=6+Math.cos(rad)*54,ey=-96+Math.sin(rad)*40+16;
    s+=pth("M6 -96 Q"+f(6+Math.cos(rad)*30)+" "+f(-96+Math.sin(rad)*30-20)+" "+f(ex)+" "+f(ey)+" Q"+f(6+Math.cos(rad)*28)+" "+f(-96+Math.sin(rad)*26-2)+" 6 -96 Z",ball(ctx,tint("#2fa85a",h)))});
  s+=cir(2,-92,5,ball(ctx,tint("#8a5a2b",h)))+cir(11,-90,5,ball(ctx,tint("#8a5a2b",h)));
  return grp("translate("+f(x)+" "+f(y)+") scale("+f(sc)+")",s);
}
function bigLeaf(ctx,x,y,rot,sc,col,h){
  var c=tint(col,h);
  return grp("translate("+f(x)+" "+f(y)+") rotate("+rot+") scale("+f(sc)+")",pth("M0 0 Q-34 -44 0 -100 Q34 -44 0 0 Z",ball(ctx,c))+'<path d="M0 -4 L0 -92 M0 -30 L-14 -48 M0 -30 L14 -48 M0 -54 L-12 -70 M0 -54 L12 -70" stroke="'+darken(c,.25)+'" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>');
}
function acacia(ctx,x,y,sc,h){
  return grp("translate("+f(x)+" "+f(y)+") scale("+f(sc)+")",'<path d="M0 0 Q-4 -30 -10 -54 M-6 -36 Q8 -48 20 -62" fill="none" stroke="'+tint("#6b4423",h)+'" stroke-width="7" stroke-linecap="round"/>'+ell(0,-62,44,13,ball(ctx,tint("#6fae3a",h)))+ell(26,-70,26,9,ball(ctx,tint("#7fc04a",h)))+ell(-12,-70,24,8,ball(ctx,tint("#5f9e30",h))));
}
function coral(ctx,x,y,sc,col,h){
  var c=tint(col,h),s='<path d="M0 0 L0 -34 M0 -14 L-16 -34 M0 -22 L16 -42 M-16 -34 L-20 -48 M16 -42 L22 -56" fill="none" stroke="'+c+'" stroke-width="9" stroke-linecap="round"/>'+cir(0,-36,5,ball(ctx,lighten(c,.3)))+cir(-20,-50,5,ball(ctx,lighten(c,.3)))+cir(22,-58,5,ball(ctx,lighten(c,.3)));
  return grp("translate("+f(x)+" "+f(y)+") scale("+f(sc)+")",s);
}
function crystal(ctx,x,y,sc,col){
  var B=ball(ctx,col);
  return grp("translate("+f(x)+" "+f(y)+") scale("+f(sc)+")",ell(0,-26,48,40,glow(ctx,col,.5))+pth("M-16 0 L-20 -30 L-12 -62 L-4 -30 Z",B)+pth("M-4 0 L-6 -48 L4 -84 L14 -48 L10 0 Z",ball(ctx,lighten(col,.2)))+pth("M10 0 L12 -26 L22 -50 L28 -22 L24 0 Z",B)+'<path d="M0 -40 L2 -76" stroke="#fff" stroke-width="2.4" opacity=".6" stroke-linecap="round"/>');
}
function background2(ctx,decor,h,r,i){
  var s="",k;
  if(decor==="sousmarin"){
    var top=h==="nuit"?"#0b2a5c":"#4fd0e8",bot=h==="nuit"?"#06163a":"#0b5fa8";
    s+='<rect x="-20" y="-20" width="440" height="300" fill="'+vgrad(ctx,top,bot)+'"/>';
    for(k=0;k<5;k++){var x0=10+k*85+r()*20;s+=pth("M"+f(x0)+" -10 L"+f(x0+28)+" -10 L"+f(x0+100)+" 230 L"+f(x0+34)+" 230 Z","#ffffff",'opacity=".09" stroke="none"')}
    s+=pth("M-10 270 L-10 222 Q80 204 170 224 T330 216 T410 226 L410 270 Z",vgrad(ctx,tint("#f3dc9a",h),tint("#d9b665",h)));
    for(k=0;k<9;k++){var ax=14+k*46+r()*18,hh=40+r()*50,cc=tint(["#2fbf71","#1f9d6a","#5fd18a"][k%3],h);
      s+='<path d="M'+f(ax)+' 242 q-14 '+f(-hh*.3)+' 0 '+f(-hh*.5)+' t0 '+f(-hh*.5)+'" fill="none" stroke="'+cc+'" stroke-width="7" stroke-linecap="round"/>'}
    s+=coral(ctx,64,246,1.1,"#ff6f91",h)+coral(ctx,334,244,1.3,"#ff9f43",h)+coral(ctx,236,254,.8,"#c77dff",h)+star5(150,252,9,ball(ctx,tint("#ff8a3d",h)))+star5(300,256,6,ball(ctx,tint("#ff6f91",h)));
    s+=cir(30,228,7,ball(ctx,"#fff3e6"))+cir(372,236,5,ball(ctx,"#fff3e6"));
    return s;
  }
  if(decor==="grotte"){
    s+='<rect x="-20" y="-20" width="440" height="300" fill="'+vgrad(ctx,"#3a2a6a","#120d2b","#241a4a")+'"/>';
    s+=ell(200,120,200,100,glow(ctx,"#7a5ad6",.28));
    for(k=0;k<9;k++){var sx=k*48+r()*18-8,w=11+r()*14,hg=34+r()*58;s+=pth("M"+f(sx-w)+" -10 L"+f(sx+w)+" -10 L"+f(sx+(r()-.5)*8)+" "+f(hg)+" Z",ball(ctx,"#4d3b86"))}
    s+=pth("M-10 270 L-10 214 Q70 200 150 216 T300 210 T410 218 L410 270 Z",vgrad(ctx,"#5a4694","#241a4a"));
    for(k=0;k<5;k++){var gx=20+k*85+r()*30,gw=10+r()*10,gh=18+r()*26;s+=pth("M"+f(gx-gw)+" 232 L"+f(gx)+" "+f(232-gh)+" L"+f(gx+gw)+" 232 Z",ball(ctx,"#4d3b86"))}
    s+=ell(300,246,48,8,"#7fe9ff",'opacity=".35"')+ell(300,246,28,4,"#c8fbff",'opacity=".35"');
    s+=crystal(ctx,52,238,1.2,"#7fe9ff")+crystal(ctx,352,232,1.5,"#ff7fb0")+crystal(ctx,250,246,.7,"#a68bff");
    return s;
  }
  if(decor==="savane"){
    var a=h==="nuit"?"#1c1f55":h==="soir"?"#ff7a59":"#ffd27a",b=h==="nuit"?"#4a3a8a":h==="soir"?"#ffd9a8":"#fff1c9";
    s+='<rect x="-20" y="-20" width="440" height="300" fill="'+vgrad(ctx,a,b)+'"/>';
    if(h==="nuit")s+=stars(r,50,"#fff")+ell(320,52,44,44,glow(ctx,"#fff3b0",.5))+cir(320,52,22,ball(ctx,"#fff0b3"));
    else s+=ell(250,150,110,110,glow(ctx,"#ffb347",.55))+cir(250,150,44,ball(ctx,h==="soir"?"#ff8a3d":"#ffb347"))+cloud(ctx,70,50,.8,"#ffffff")+cloud(ctx,330,40,.6,"#ffffff");
    s+=hills(ctx,"#e0a050",178,18,r,h)+hills(ctx,"#cf9040",200,16,r,h);
    s+=acacia(ctx,60,206,.9,h)+acacia(ctx,350,200,.75,h);
    s+=grp("translate(210 212)",rct(-16,-62,32,62,12,ball(ctx,tint("#9a6a4a",h)))+ell(0,-66,50,16,ball(ctx,tint("#6fae3a",h)))+ell(-10,-72,34,10,ball(ctx,tint("#7fc04a",h))));
    s+=hills(ctx,"#f0c070",230,12,r,h);
    for(k=0;k<26;k++){var gx2=r()*410,gy=246+r()*14,kk=.8+r()*.8;s+=pth("M"+f(gx2)+" "+f(gy)+" Q"+f(gx2-3*kk)+" "+f(gy-16*kk)+" "+f(gx2-8*kk)+" "+f(gy-22*kk)+" Q"+f(gx2+1*kk)+" "+f(gy-12*kk)+" "+f(gx2+3*kk)+" "+f(gy)+" Z",tint(k%2?"#c9a03a":"#a8832a",h),'stroke="none"')}
    return s;
  }
  var skyd=decor;
  s+=sky(ctx,h,skyd,r);
  if(decor==="jungle"){
    s+=hills(ctx,"#2f9e5a",166,24,r,h)+hills(ctx,"#238a4c",192,20,r,h);
    s+=palm(ctx,66,214,1,h)+palm(ctx,336,208,1.25,h)+palm(ctx,206,196,.7,h);
    s+=hills(ctx,"#3cbf62",228,14,r,h);
    for(k=0;k<5;k++){var vx=20+k*88+r()*30,vl=50+r()*60;s+='<path d="M'+f(vx)+' -10 q12 '+f(vl*.4)+' -6 '+f(vl)+'" fill="none" stroke="'+tint("#1f7a3a",h)+'" stroke-width="4.5" stroke-linecap="round"/>'+cir(vx-6,vl-10,4,ball(ctx,tint("#ff4d6d",h)))}
    s+=bigLeaf(ctx,16,268,-14,1.1,"#2fbf71",h)+bigLeaf(ctx,392,268,16,1.25,"#1f9d6a",h)+bigLeaf(ctx,120,274,-4,.7,"#5fd18a",h)+bigLeaf(ctx,300,276,8,.6,"#2fbf71",h);
    for(k=0;k<6;k++){var fx=30+r()*340,fy=236+r()*18;s+=cir(fx,fy,5,ball(ctx,tint(["#ff4d6d","#ff9f43","#ffd23f"][k%3],h)))+cir(fx,fy,1.8,"#fff3b0")}
  }else if(decor==="banquise"){
    if(h==="nuit")s+=ell(120,60,160,36,glow(ctx,"#3dffb0",.45))+ell(280,80,140,30,glow(ctx,"#a68bff",.45));
    s+=hills(ctx,"#cfe9ff",168,22,r,h);
    for(k=0;k<3;k++){var bx=20+k*140+r()*30,bh=40+r()*40;s+=pth("M"+f(bx)+" 204 L"+f(bx+14)+" "+f(204-bh)+" L"+f(bx+34)+" "+f(204-bh*.7)+" L"+f(bx+54)+" "+f(204-bh*1.2)+" L"+f(bx+80)+" 204 Z",vgrad(ctx,tint("#ffffff",h),tint("#9fd6ff",h)))+pth("M"+f(bx+54)+" "+f(204-bh*1.2)+" L"+f(bx+80)+" 204 L"+f(bx+46)+" 204 Z",tint("#7fbfee",h),'opacity=".55"')}
    s+=hills(ctx,"#e8f6ff",202,14,r,h);
    s+=pth("M-10 270 L-10 220 Q100 204 200 222 T410 216 L410 270 Z",vgrad(ctx,tint("#ffffff",h),tint("#d4e8fa",h)));
    s+=ell(310,246,56,9,tint("#9fd6ff",h))+ell(310,246,34,5,tint("#cfeaff",h),'opacity=".8"');
    s+=pine(ctx,30,236,1,"#2f8f5a",h)+pine(ctx,376,232,.8,"#2a8553",h);
    s+=ell(30,224,22,6,tint("#ffffff",h),'opacity=".9"')+ell(376,222,18,5,tint("#ffffff",h),'opacity=".9"');
  }else if(decor==="ferme"){
    s+=hills(ctx,"#8fd65a",176,20,r,h)+hills(ctx,"#6cc04a",202,16,r,h);
    s+=rct(282,128,92,68,3,ball(ctx,tint("#d6453a",h)))+pth("M272 132 L328 94 L384 132 Z",ball(ctx,tint("#8e2a24",h)))+rct(308,156,40,40,2,tint("#fff3e0",h))+'<path d="M308 156 L348 196 M348 156 L308 196" stroke="'+tint("#d6453a",h)+'" stroke-width="3.5"/>'+rct(308,156,40,40,2,"none",'stroke="'+tint("#d6453a",h)+'" stroke-width="3.5"')+cir(328,116,8,tint("#fff3e0",h))+rct(240,104,26,92,4,ball(ctx,tint("#c9d3e0",h)))+pth("M236 106 Q253 80 270 106 Z",ball(ctx,tint("#8a95a8",h)));
    s+=pth("M-10 270 L-10 214 Q100 200 200 216 T410 212 L410 270 Z",vgrad(ctx,tint("#8fd65a",h),tint("#5fb040",h)));
    for(k=0;k<4;k++)s+='<path d="M'+(-10+k*6)+' '+(236+k*8)+' Q200 '+(222+k*6)+' 410 '+(236+k*8)+'" stroke="'+tint("#4fa030",h)+'" stroke-width="2.2" fill="none" opacity=".4"/>';
    s+=rct(0,210,200,5,2,tint("#a86a3a",h))+rct(0,222,200,5,2,tint("#a86a3a",h));
    for(k=0;k<6;k++)s+=rct(8+k*36,200,7,34,2,ball(ctx,tint("#b87a44",h)));
    s+=ell(70,250,28,18,ball(ctx,tint("#ffd96a",h)))+'<path d="M48 246 L92 246 M50 254 L90 254" stroke="#d9a62a" stroke-width="2" opacity=".8"/>';
    for(k=0;k<4;k++){var sx2=250+k*40+r()*10,sy2=250;s+='<path d="M'+f(sx2)+' '+f(sy2)+' L'+f(sx2)+' '+f(sy2-26)+'" stroke="'+tint("#4fa030",h)+'" stroke-width="4"/>'+cir(sx2,sy2-30,10,ball(ctx,tint("#ffd23f",h)))+cir(sx2,sy2-30,5,ball(ctx,tint("#7a4a22",h)))}
  }else if(decor==="fete"){
    s+=hills(ctx,"#a8e07a",200,10,r,h);
    s+=grp("translate(300 190)",'<circle cx="0" cy="-70" r="60" fill="none" stroke="'+tint("#3b5bff",h)+'" stroke-width="5"/><circle cx="0" cy="-70" r="40" fill="none" stroke="'+tint("#8b5cf6",h)+'" stroke-width="3" opacity=".7"/>'+[0,45,90,135].map(function(a){return '<path d="M0 -70 L'+f(Math.cos(a*Math.PI/180)*60)+' '+f(-70+Math.sin(a*Math.PI/180)*60)+' M0 -70 L'+f(-Math.cos(a*Math.PI/180)*60)+' '+f(-70-Math.sin(a*Math.PI/180)*60)+'" stroke="'+tint("#3b5bff",h)+'" stroke-width="2.4"/>'}).join("")+[0,60,120,180,240,300].map(function(a,q){return cir(Math.cos(a*Math.PI/180)*60,-70+Math.sin(a*Math.PI/180)*60,7,ball(ctx,tint(["#ff4d6d","#ffd23f","#2bd1a8"][q%3],h)))}).join("")+pth("M-18 0 L0 -70 L18 0 Z",tint("#5a6aa8",h),'opacity=".9"'));
    var stripe=function(x,w,col){return rct(x,150,w,52,0,tint(col,h))};
    for(k=0;k<6;k++)s+=stripe(36+k*16,16,k%2?"#ffffff":"#e8458c");
    s+=pth("M24 152 L82 100 L140 152 Z",ball(ctx,tint("#e8458c",h)))+pth("M82 100 L110 152 L54 152 Z",ball(ctx,tint("#fff",h)),'opacity=".9"')+'<path d="M82 100 L82 80" stroke="#6b4423" stroke-width="2.4"/>'+pth("M82 80 L100 85 L82 90 Z",tint("#ffd23f",h))+pth("M72 202 L82 168 L92 202 Z",tint("#5a2a3a",h));
    s+=pth("M-10 270 L-10 222 Q100 212 200 224 T410 218 L410 270 Z",vgrad(ctx,tint("#d8c8ff",h),tint("#b8a4ee",h)));
    s+='<path d="M-10 30 Q100 66 200 36 T410 40" fill="none" stroke="#6b4423" stroke-width="1.8"/>';
    for(k=0;k<9;k++){var bx2=14+k*44,by2=34+(k%2)*8+Math.sin(k)*4;s+=pth("M"+f(bx2-9)+" "+f(by2)+" L"+f(bx2+9)+" "+f(by2)+" L"+f(bx2)+" "+f(by2+18)+" Z",ball(ctx,tint(["#ff4d6d","#ffd23f","#2bd1a8","#3b5bff","#ff9f43"][k%5],h)))}
    var bl=function(x,y,col){return '<path d="M'+x+' '+(y+24)+' Q'+(x+6)+' '+(y+50)+' 150 244" fill="none" stroke="#fff" stroke-width="1.4" opacity=".85"/>'+ell(x,y,13,16,ball(ctx,tint(col,h)))+shine(x-4,y-6,3,6,-20,.6)};
    s+=bl(150,160,"#ff4d6d")+bl(168,146,"#ffd23f")+bl(134,148,"#3b5bff")+bl(160,172,"#2bd1a8");
  }else if(decor==="jardin"){
    s+=hills(ctx,"#8fd65a",176,12,r,h);
    for(k=0;k<12;k++)s+=cir(10+k*36,186,21,ball(ctx,tint(k%2?"#3fa05a":"#2f9650",h)));
    s+=rct(-10,188,420,22,0,vgrad(ctx,tint("#3fa05a",h),tint("#2f9650",h)));
    for(k=0;k<12;k++)s+=pth("M"+(k*36+2)+" 232 L"+(k*36+2)+" 206 L"+(k*36+11)+" 196 L"+(k*36+20)+" 206 L"+(k*36+20)+" 232 Z",ball(ctx,tint("#ffffff",h)));
    s+=rct(-10,214,420,5,0,tint("#e6e6ee",h));
    s+=pth("M-10 270 L-10 232 Q100 222 200 234 T410 230 L410 270 Z",vgrad(ctx,tint("#7fd05a",h),tint("#4fb040",h)));
    for(k=0;k<7;k++)s+=ell(40+k*52,254+(k%2)*6,18,6,tint("#d9c9a0",h),'opacity=".9"');
    var tul=function(x,y,col){return '<path d="M'+x+' '+(y+18)+' L'+x+' '+y+'" stroke="'+tint("#2f9650",h)+'" stroke-width="3"/>'+pth("M"+(x-8)+" "+(y-10)+" Q"+(x-8)+" "+(y+6)+" "+x+" "+(y+6)+" Q"+(x+8)+" "+(y+6)+" "+(x+8)+" "+(y-10)+" L"+(x+4)+" "+(y-4)+" L"+x+" "+(y-12)+" L"+(x-4)+" "+(y-4)+" Z",ball(ctx,tint(col,h)))};
    for(k=0;k<14;k++)s+=tul(10+k*29+(k%3)*4,238+(k%2)*12,["#ff4d6d","#ffd23f","#ff7fb0","#a68bff","#ff9f43"][k%5]);
    s+=grp("translate(350 252)",'<path d="M0 0 L0 -70" stroke="'+tint("#2f9650",h)+'" stroke-width="5"/>'+cir(0,-76,20,ball(ctx,tint("#ffd23f",h)))+cir(0,-76,10,ball(ctx,tint("#7a4a22",h)))+ell(-14,-62,12,6,tint("#2f9650",h)));
    s+=grp("translate(40 232)",rct(-14,-20,28,20,4,ball(ctx,tint("#3b9cff",h)))+'<path d="M14 -14 L30 -26" stroke="'+tint("#3b9cff",h)+'" stroke-width="5" stroke-linecap="round"/>'+'<path d="M-14 -16 Q-26 -26 -16 -34" fill="none" stroke="'+tint("#3b9cff",h)+'" stroke-width="3"/>');
  }
  return s;
}

/* ---------- Scène complète ---------- */
function render(story,i,style){
  var sty=style||story.style;if(sty==="flat"||sty==="crayon")sty="feutre";
  STYLE=pick(sty,["3d","aquarelle","gouache","feutre"],"3d");GLOWS={};BASE={};
  var sc=story.scenes[i]||{},ctx=newCtx();
  var decor=pick(sc.decor,DECORS,"foret"),h=pick(sc.heure,["jour","soir","nuit"],"jour");
  if(decor==="espace")h="nuit";
  var emo=pick(sc.emotion,["joyeux","surpris","curieux","courageux","endormi"],"joyeux");
  var hs0=hash(story.titre),r=rng(hs0+i*7919+13);
  var body=background(ctx,decor,h,r,i);
  var hero=normChar(story.heros,0),comp=story.compagnon?normChar(story.compagnon,1):null;
  var even=i%2===0,show=comp&&sc.compagnon_present!==false;
  var obj=pick(sc.objet,OBJETS,"aucun");
  var far=["espace","chambre","ville","sousmarin","grotte"].indexOf(decor)<0;
  if(far)body+=haze(ctx,h);
  /* éléments de décor */
  var cp=(hs0%5+i*2)%5,P;
  if(cp===0)P={hs:.9,hX:even?150:250,hY:240,cs:.58,cX:even?330:70,cY:236,os:.95,oX:even?228:172};
  else if(cp===1)P={hs:.64,hX:even?130:270,hY:232,cs:.44,cX:even?290:110,cY:232,os:.68,oX:even?182:218};
  else if(cp===2)P={hs:1.12,hX:even?175:225,hY:254,cs:.6,cX:even?340:60,cY:250,os:.72,oX:even?279:121};
  else if(cp===3)P={hs:1.3,hX:even?112:288,hY:274,cs:.5,cX:even?290:110,cY:240,os:.9,oX:even?236:164};
  else P={hs:.5,hX:even?120:280,hY:214,cs:.38,cX:even?170:230,cY:216,os:.55,oX:even?80:320};
  var ex=P.hX<200?290+(r()-.5)*36:110+(r()-.5)*36;
  var noEl=["chambre","sousmarin","grotte"].indexOf(decor)>=0;
  var els=[];
  if(!noEl){
    var want=(Array.isArray(sc.elements)?sc.elements:[]).map(function(e){return pick(e,ELEMENTS,"")}).filter(Boolean).slice(0,2);
    if(decor==="espace")want=want.filter(function(e){return e==="ovni"});
    if(!want.length&&!(Array.isArray(sc.elements)&&sc.elements.length===0&&sc.ambiance)){var dl=ELEM_DEF[decor]||[];if(dl.length)want=[dl[(i+hs0)%dl.length]]}
    els=want;
  }
  var big=cp===4?1.35:1;
  els.forEach(function(e,q){
    var X=q?(P.hX<200?60+r()*30:340-r()*30):ex,sky=SKY_ELEMS[e],sc2=(q?.65:.95)*big;
    var Y=e==="arcenciel"?198:sky?(e==="cerfvolant"?58:e==="ovni"?64:78)+(q?-6:0):e==="pont"?232:210;
    if(e==="arcenciel")sc2*=.9;
    body+=elem(ctx,e,X,Y,sc2,h);
  });
  if(["sousmarin"].indexOf(decor)<0)body+=sparkles(ctx,r,h,decor==="chambre"?6:9);
  if(STYLE==="aquarelle")body+=splatter(r);
  /* ambiance */
  var amb=pick(sc.ambiance,AMBIANCES,"");
  if(!amb)amb=((i+hs0)%3!==2)?(AMB_DEF[decor]||"aucun"):"aucun";
  if(amb==="poissons"&&decor!=="mer"&&decor!=="sousmarin")amb="aucun";
  if(amb==="bulles"&&decor!=="mer"&&decor!=="sousmarin")amb="aucun";
  var weather=amb==="neige"||amb==="pluie"||amb==="bulles"||amb==="feuilles";
  if(amb!=="aucun"&&!weather)body+=ambiance(ctx,amb,r,h,decor);
  /* personnages */
  var act=pick(sc.action,ACTIONS,"");
  if(!act){act=emo==="joyeux"?["saute","danse","debout"][(i+hs0)%3]:emo==="courageux"||emo==="curieux"?["pointe","court","debout"][(i+hs0)%3]:"debout"}
  if(emo==="endormi")act="debout";
  var act2=["debout","danse","saute","pointe"][(i*3+hs0)%4];if(act2===act)act2="debout";
  body+=ell(P.hX,170,78*P.hs+10,96*P.hs+10,glow(ctx,"#ffffff",h==="nuit"||decor==="espace"?.14:.2));
  if(show)body+=character(ctx,comp,emo==="endormi"?"endormi":"joyeux",P.cX,P.cY,P.cs,even?-1:1,even?5:-5,act2);
  body+=character(ctx,hero,emo,P.hX,P.hY,P.hs,even?1:-1,even?-4:4,act);
  if(obj!=="aucun")body+=grp("translate("+f(P.oX)+" "+(P.hY+4)+") scale("+P.os+")",objet(ctx,obj));
  if(["foret","chateau","montagne","jardin","ferme","jungle"].indexOf(decor)>=0)body+=tufts(ctx,r,h);
  if(weather)body+=ambiance(ctx,amb,r,h,decor);
  if(STYLE==="3d")body+=ell(200,130,300,200,'url(#'+vig(ctx)+')');
  if(STYLE!=="3d"){
    ctx.defs+=paintFilter(STYLE);
    body='<g filter="url(#pf)">'+body+'</g>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><defs>'+ctx.defs+'</defs>'+body+'</svg>';
}
function vig(ctx){
  var id=nid(ctx);
  ctx.defs+='<radialGradient id="'+id+'" cx=".5" cy=".5" r=".5"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#150a33" stop-opacity=".32"/></radialGradient>';
  return id;
}

return {render:render,DECORS:DECORS,SPECIES:SPECIES,OBJETS:OBJETS,ELEMENTS:ELEMENTS,ACTIONS:ACTIONS,AMBIANCES:AMBIANCES,VETS:VETS};
})();
