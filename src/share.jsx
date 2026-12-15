import React,{useState,useEffect,useRef} from "react";
import {buildPdf,slug as fileSlug} from "./export.js";
import {prepareStory} from "./catalog.js";

/* ---------- Lien de partage ---------- */
// Le prénom personnalisé n'est jamais mis en clair : il est encodé (base64 url).
const enc=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
export const decName=s=>{try{return decodeURIComponent(escape(atob(String(s).replace(/-/g,"+").replace(/_/g,"/"))))}catch(e){return ""}};
export function shareLink(s,withName){
  const base=location.protocol==="http:"||location.protocol==="https:"?location.origin+location.pathname:"https://raconte-moi-react.vercel.app/";
  const u=new URL(base);
  u.searchParams.set("histoire",s.slug);
  if(withName&&s.prenom&&s.prenom!==s.defaultName)u.searchParams.set("p",enc(s.prenom));
  return u.toString();
}
export function readShareParams(){
  const q=new URLSearchParams(location.search);
  const h=q.get("histoire");
  return h?{slug:h,prenom:q.get("p")?decName(q.get("p")):""}:null;
}

/* ---------- Contrôle parental ---------- */
export function makeGate(){
  const a=12+Math.floor(Math.random()*8),b=3+Math.floor(Math.random()*7);
  const good=a*b,opts=new Set([good]);
  while(opts.size<3)opts.add(good+(Math.random()<.5?-1:1)*(1+Math.floor(Math.random()*12)));
  return {a,b,good,opts:[...opts].sort(()=>Math.random()-.5)};
}

/* ---------- Fenêtre de partage ---------- */
export function ShareDialog({s,onClose}){
  const [step,setStep]=useState("gate");
  const [gate]=useState(makeGate);
  const [wrong,setWrong]=useState(false);
  const [kind,setKind]=useState("");
  const [msg,setMsg]=useState("");
  const [link,setLink]=useState("");
  const [busy,setBusy]=useState(false);
  const box=useRef(null);
  const custom=s.kind==="custom";
  const canLink=!!s.slug&&!custom;
  const personalized=!!s.prenom&&!!s.defaultName&&s.prenom!==s.defaultName;

  useEffect(()=>{
    const k=e=>{if(e.key==="Escape")onClose()};
    document.addEventListener("keydown",k);
    const f=box.current&&box.current.querySelector("button");f&&f.focus();
    return()=>document.removeEventListener("keydown",k);
  },[step]);

  function answer(v){if(v===gate.good){setStep("kind")}else{setWrong(true)}}
  function chooseKind(k){setKind(k);if(personalized)setStep("name");else go(k,false)}

  async function go(k,withName){
    setBusy(true);setMsg("");
    try{
      if(k==="link"){
        const url=shareLink(s,withName);
        const title=withName?s.titre:prepareStory(s.row,{prenom:"",genre:s.genre}).titre;
        if(navigator.share){
          try{await navigator.share({title,text:"Une histoire à lire ce soir : « "+title+" »",url});onClose();return}
          catch(e){if(e&&e.name==="AbortError"){setBusy(false);return}}
        }
        try{await navigator.clipboard.writeText(url);setMsg("Lien copié. Tu peux le coller dans un message.")}
        catch(e){setMsg("Copie ce lien pour le partager :")}
        setLink(url);setStep("done");
      }else{
        const story=withName||!s.row?s:{...prepareStory(s.row,{prenom:"",genre:s.genre}),key:s.key};
        const blob=await buildPdf(story);
        const file=new File([blob],fileSlug(story)+".pdf",{type:"application/pdf"});
        if(navigator.canShare&&navigator.canShare({files:[file]})){
          try{await navigator.share({files:[file],title:story.titre});onClose();return}
          catch(e){if(e&&e.name==="AbortError"){setBusy(false);return}}
        }
        const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=file.name;
        document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
        setMsg("Ce navigateur ne sait pas partager un fichier : le PDF a été téléchargé, tu peux l’envoyer depuis tes fichiers.");
        setStep("done");
      }
    }catch(e){setMsg("Le partage n’a pas fonctionné. Réessaie.");setStep("done")}
    setBusy(false);
  }

  return (
  <div className="sh-back" onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    <div className="sh-box" role="dialog" aria-modal="true" aria-labelledby="sh-t" ref={box}>
      <button className="sh-x" type="button" aria-label="Fermer" onClick={onClose}>×</button>

      {step==="gate"&&<>
        <h3 id="sh-t">Réservé aux parents</h3>
        <p>Pour partager, réponds à cette question :</p>
        <p className="sh-q">Combien font {gate.a} × {gate.b} ?</p>
        <div className="sh-opts">{gate.opts.map(o=><button key={o} type="button" className="btn outline" onClick={()=>answer(o)}>{o}</button>)}</div>
        {wrong&&<p className="sh-err" role="status">Ce n’est pas la bonne réponse. Demande à un adulte.</p>}
      </>}

      {step==="kind"&&<>
        <h3 id="sh-t">Partager l’histoire</h3>
        <button type="button" className="sh-choice" disabled={!canLink||busy} onClick={()=>chooseKind("link")}>
          <b>Envoyer le lien</b>
          <small>{custom?"Indisponible pour une histoire créée sur mesure.":canLink?"La personne lit l’histoire en ligne, avec les dessins.":"Indisponible pour cette histoire."}</small>
        </button>
        <button type="button" className="sh-choice" disabled={busy} onClick={()=>chooseKind("pdf")}>
          <b>Envoyer le PDF</b><small>Un fichier à garder ou à imprimer.</small>
        </button>
      </>}

      {step==="name"&&<>
        <h3 id="sh-t">Quel prénom pour le héros ?</h3>
        <p>L’histoire a été personnalisée avec le prénom {s.prenom}.</p>
        <button type="button" className="sh-choice" disabled={busy} onClick={()=>go(kind,true)}>
          <b>Avec le prénom {s.prenom}</b><small>{kind==="link"?"Le prénom sera caché dans le lien, mais visible par la personne qui l’ouvre.":"Pour la famille ou les proches."}</small>
        </button>
        <button type="button" className="sh-choice" disabled={busy} onClick={()=>go(kind,false)}>
          <b>Avec le prénom d’origine ({s.defaultName})</b><small>Rien de personnel n’est partagé.</small>
        </button>
      </>}

      {step==="done"&&<>
        <h3 id="sh-t">Partager l’histoire</h3>
        <p role="status">{msg}</p>
        {link&&<input className="sh-link" readOnly value={link} onFocus={e=>e.target.select()}/>}
        <button type="button" className="btn" onClick={onClose}>Fermer</button>
      </>}
      {busy&&<p className="sh-wait" role="status">Préparation…</p>}
    </div>
  </div>);
}
