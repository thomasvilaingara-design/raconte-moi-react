import React,{useState} from "react";
import {makeGate} from "./share.jsx";

/* Abonnement Millefable : 0,99 €/mois, 7 jours offerts, sans compte.
   Le paiement passera par l'App Store / Google Play dans les applis mobiles (RevenueCat).
   Sur la version web, rien n'est encore vendu : on explique et on garde l'état sur l'appareil.
   Démo : ajouter ?demo_abo=1 (ou 0) à l'adresse pour voir l'écran d'un abonné. */
const KEY="millefable_abo";
try{ // lu au chargement, avant que l'appli ne nettoie l'adresse
  const p=new URLSearchParams(location.search).get("demo_abo");
  if(p==="1")localStorage.setItem(KEY,JSON.stringify({active:true,demo:true}));
  if(p==="0")localStorage.removeItem(KEY);
}catch(e){}
export function getSubscription(){
  try{
    return JSON.parse(localStorage.getItem(KEY))||{active:false};
  }catch(e){return {active:false}}
}
const isApp=()=>!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());

export function Subscription(){
  const [sub,setSub]=useState(getSubscription);
  const [dlg,setDlg]=useState(null); // "sub" | "unsub" | "restore"
  return (<div className="abo">
    <div className="abo-head"><b>Abonnement</b>
      <span className={"abo-state"+(sub.active?" on":"")}>{sub.active?"Abonné":"Non abonné"}</span></div>
    <p className="abo-txt">{sub.active
      ?"Merci ! Toutes les histoires sont débloquées."
      :"0,99 € par mois, les 7 premiers jours sont offerts. Sans compte, sans engagement."}</p>
    {sub.active
      ?<button type="button" className="btn quiet abo-btn" onClick={()=>setDlg("unsub")}>Se désabonner</button>
      :<button type="button" className="btn abo-btn" onClick={()=>setDlg("sub")}>S’abonner</button>}
    <button type="button" className="lnk" onClick={()=>setDlg("restore")}>Restaurer mes achats</button>
    {dlg&&<AboDialog kind={dlg} onClose={()=>setDlg(null)} onDemoEnd={()=>{try{localStorage.removeItem(KEY)}catch(e){}setSub({active:false});setDlg(null)}} demo={sub.demo}/>}
  </div>);
}

function AboDialog({kind,onClose,demo,onDemoEnd}){
  const [gate]=useState(makeGate);
  const [ok,setOk]=useState(false);
  const [wrong,setWrong]=useState(false);
  const title={sub:"S’abonner",unsub:"Se désabonner",restore:"Restaurer mes achats"}[kind];
  return (<div className="sh-back" onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    <div className="sh-box" role="dialog" aria-modal="true" aria-labelledby="abo-t">
      <button className="sh-x" type="button" aria-label="Fermer" onClick={onClose}>×</button>
      {!ok?<>
        <h3 id="abo-t">Réservé aux parents</h3>
        <p>Pour continuer, réponds à cette question :</p>
        <p className="sh-q">Combien font {gate.a} × {gate.b} ?</p>
        <div className="sh-opts">{gate.opts.map(o=><button key={o} type="button" className="btn outline" onClick={()=>{if(o===gate.good)setOk(true);else setWrong(true)}}>{o}</button>)}</div>
        {wrong&&<p className="sh-err" role="status">Ce n’est pas la bonne réponse. Demande à un adulte.</p>}
      </>:<>
        <h3 id="abo-t">{title}</h3>
        {kind==="sub"&&<p>{isApp()?"Le paiement s’ouvre dans la boutique de ton téléphone.":"L’abonnement se prendra dans l’application Millefable pour iPhone et Android, via l’App Store ou Google Play : 0,99 € par mois après 7 jours offerts. Il arrive bientôt !"}</p>}
        {kind==="unsub"&&<p>Un abonnement se résilie dans les réglages de ton téléphone : sur iPhone, Réglages › ton nom › Abonnements ; sur Android, Google Play › Paiements et abonnements. Il reste actif jusqu’à la fin du mois payé.</p>}
        {kind==="restore"&&<p>{isApp()?"Recherche de ton abonnement…":"Dans l’application mobile, ce bouton retrouvera ton abonnement si tu changes de téléphone ou réinstalles Millefable, avec le même compte Apple ou Google."}</p>}
        {kind==="unsub"&&demo?<button type="button" className="btn quiet" onClick={onDemoEnd}>Terminer la démo d’abonné</button>
          :<button type="button" className="btn" onClick={onClose}>D’accord</button>}
      </>}
    </div>
  </div>);
}
