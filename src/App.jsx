import React,{useState,useEffect,useRef,useCallback,useMemo} from "react";
import {THEMES,THEME_ART,AGES,DUREES,STEPS,KEYS,CHIPS,PHRASES,SHAPES,DECO,FALLBACK_SVG} from "./data.js";
import {coverTheme,motifSvg} from "./cover.js";
import {sceneSvg,svgUri,buildPdf,buildTxt,buildHtml,slug} from "./export.js";
import {Kit} from "./kit.js";
import {findCandidates,getRow,getLight,prepareStory,getBySlug} from "./catalog.js";
import {ShareDialog,readShareParams} from "./share.jsx";
import {Reader} from "./book.jsx";
import {Subscription} from "./subscription.jsx";
import {loadSettings,saveSettings,applySettings} from "./settings.js";
import {loadLib,addLib,delLib,loadSeen,markSeen} from "./store.js";

const cleanName=s=>String(s||"").replace(/[^\p{L}\p{M}' \-]/gu,"").replace(/\s+/g," ").trim().slice(0,30);
const newKey=()=>"s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const shortNotion=n=>{let t=String(n||"").trim();const c=t.indexOf(" : ");if(c>18)t=t.slice(0,c);
  if(t.length>62){t=t.slice(0,62);const i=t.lastIndexOf(" ");t=(i>30?t.slice(0,i):t).replace(/[ ,;:.]+$/,"")+"…"}return t};
const blank=()=>({theme:"",age:"",prenom:"",genre:"neutre",duree:"",format:"Écrit"});
const setColors=(bg,on)=>{const r=document.documentElement.style;r.setProperty("--stepc",bg);r.setProperty("--on",on)};
const Deco=()=><span dangerouslySetInnerHTML={{__html:DECO}} style={{display:"contents"}}/>;
const Svg=({html,cls,vb})=><svg className={cls} viewBox={vb} aria-hidden="true" dangerouslySetInnerHTML={{__html:html}}/>;

function thumbOf(it){
  if(it.thumb)return it.thumb;
  const f=(it.scenes||[]).find(s=>s.svg);if(f)return f.svg;
  if(it.heros&&it.scenes&&it.scenes.length){try{return Kit.render(it,0,it.style)}catch(e){}}
  return FALLBACK_SVG;
}
function download(name,data,type){
  const b=data instanceof Blob?data:new Blob([data],{type});
  const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

export default function App(){
  const [view,setView]=useState("welcome");
  const [step,setStep]=useState(0);
  const [dir,setDir]=useState("fwd");
  const [st,setSt]=useState(blank());
  const [story,setStory]=useState(null);
  const [err,setErr]=useState("");
  const [menu,setMenu]=useState(false);
  const [lib,setLib]=useState(loadLib());
  const [live,setLive]=useState("");
  const [prefs,setPrefs]=useState(loadSettings);
  useEffect(()=>{applySettings(prefs)},[]);
  const busy=useRef(false);
  const burgerRef=useRef(null),menuRef=useRef(null);

  useEffect(()=>{document.body.classList.toggle("welcome",view==="welcome")},[view]);
  useEffect(()=>{document.body.classList.toggle("menu-open",menu)},[menu]);
  // Ouverture d'un lien de partage : ?histoire=<slug>&p=<prénom encodé>
  useEffect(()=>{
    const sp=readShareParams();if(!sp)return;
    setView("wait");
    (async()=>{
      try{
        const row=await getBySlug(sp.slug);
        if(!row){setErr("Cette histoire n’est plus disponible.");setView("error");return}
        const s=prepareStory(row,{prenom:sp.prenom,genre:"neutre"});s.key="shared-"+row.id;
        setStory(s);setView("shared");top();
      }catch(e){setErr("L’histoire n’a pas pu être chargée. Vérifie ta connexion et réessaie.");setView("error")}
    })();
  },[]);
  const clearShare=()=>{if(location.search)history.replaceState(null,"",location.pathname)};
  useEffect(()=>{
    const k=e=>{if(e.key==="Escape"&&menu){setMenu(false);burgerRef.current&&burgerRef.current.focus()}};
    const c=e=>{if(menu&&menuRef.current&&!menuRef.current.contains(e.target)&&!burgerRef.current.contains(e.target))setMenu(false)};
    document.addEventListener("keydown",k);document.addEventListener("click",c);
    return()=>{document.removeEventListener("keydown",k);document.removeEventListener("click",c)};
  },[menu]);
  useEffect(()=>{
    if(view==="welcome"||view==="wait"||view==="story"||view==="shared"||view==="error")setColors("#3B5BFF","#fff");
    else if(view==="library")setColors("#FF8A3D","#1B1A3F");
    else {const S=STEPS[step];setColors(S.bg,S.on)}
  },[view,step]);

  const top=()=>window.scrollTo(0,0);
  const goHome=()=>{setMenu(false);clearShare();if(busy.current)return;setSt(blank());setStory(null);setStep(0);setView("welcome");top()};
  const goCreate=()=>{setMenu(false);clearShare();if(busy.current)return;if(view!=="create"){setSt(blank());setStory(null);setStep(0);setDir("fwd");setView("create")}top()};
  const goSettings=()=>{setMenu(false);clearShare();if(busy.current)return;setView("settings");top()};
  const goLibrary=()=>{setMenu(false);clearShare();if(busy.current)return;setView("library");top()};

  async function generate(){
    if(busy.current)return;busy.current=true;setMenu(false);
    setView("wait");setLive("On cherche ton histoire.");
    const t0=Date.now();
    try{
      const cands=await findCandidates(st);
      if(!cands.length){await wait(t0);busy.current=false;setErr("Pas encore d’histoire pour ce choix. Essaie un autre thème.");setView("error");return}
      const seen=loadSeen();
      const fresh=cands.filter(c=>!seen.includes(c.id));
      const pool=fresh.length?fresh:cands;
      const pick=pool[Math.floor(Math.random()*pool.length)];
      const row=await getRow(pick.id);
      if(!row)throw new Error("introuvable");
      const s=prepareStory(row,{prenom:st.prenom,genre:st.genre});
      await wait(t0);
      markSeen(row.id);
      const key=newKey();
      setLib(addLib({key,storyId:row.id,prenom:s.prenom,createdAt:s.createdAt}));
      s.key=key;
      busy.current=false;openStoryObj(s,"Ton histoire est prête.");
    }catch(e){
      busy.current=false;setErr("L’histoire n’a pas pu être chargée. Vérifie ta connexion et réessaie.");setView("error");
    }
  }
  const wait=async t0=>{const d=1600-(Date.now()-t0);if(d>0)await new Promise(r=>setTimeout(r,d))};
  function openStoryObj(s,msg){setStory(s);setView("story");setLive(msg||"");top()}
  async function openLib(it){
    if(it.builtin){openStoryObj({...it,key:it.id});return}
    try{
      const row=await getRow(it.storyId);
      if(!row){setErr("Cette histoire n’est plus disponible.");setView("error");return}
      const s=prepareStory(row,{prenom:it.prenom,genre:"neutre"});s.createdAt=it.createdAt;s.key=it.key;
      openStoryObj(s);
    }catch(e){setErr("L’histoire n’a pas pu être chargée.");setView("error")}
  }

  return (
  <main>
    <header className="top">
      <div className="brand" id="brand" role="button" tabIndex={0} aria-label="Retour à l’accueil" onClick={goHome}
        onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();goHome()}}}>
        <svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#3B5BFF"/><path d="M27 11a13 13 0 1 0 8 20A10.5 10.5 0 0 1 27 11z" fill="#FFCF33"/><circle cx="35" cy="15" r="2.4" fill="#fff"/><circle cx="39" cy="24" r="1.6" fill="#FF7FB0"/></svg>
        <span>Millefable</span>
      </div>
      <button className="burger" ref={burgerRef} type="button" aria-label="Menu" aria-expanded={menu} aria-controls="menu" onClick={()=>setMenu(m=>!m)}>
        <span></span><span></span><span></span>
      </button>
    </header>
    <nav className="menu" id="menu" ref={menuRef} aria-label="Navigation" hidden={!menu} onClick={e=>{if(e.target===e.currentTarget)setMenu(false)}}>
      <div className="menu-in">
      <button className="mitem" type="button" style={{"--c":"#FFCF33"}} disabled={busy.current} onClick={goCreate}>Nouvelle histoire</button>
      <button className="mitem" type="button" style={{"--c":"#2BD1A8"}} disabled={busy.current} onClick={goLibrary}>Ma bibliothèque<span className="count">{lib.length+1}</span></button>
      <button className="mitem" type="button" style={{"--c":"#A68BFF"}} disabled={busy.current} onClick={goSettings}>Paramètres</button>
      </div>
    </nav>
    <div id="app" className={view==="create"?"go-"+dir:""} key={view==="create"?"c"+step:view}>
      {view==="welcome"&&<Welcome onGo={()=>{setStep(0);setDir("fwd");setView("create");top()}}/>}
      {view==="create"&&<Questionnaire st={st} setSt={setSt} step={step}
        go={n=>{setDir(n>step?"fwd":"back");setStep(n)}} onFinish={generate}/>}
      {view==="wait"&&<Wait/>}
      {view==="error"&&<div className="wait"><h2>{err}</h2><button className="btn" type="button" onClick={()=>{setStep(0);setView("create")}}>Revenir au questionnaire</button></div>}
      {view==="story"&&story&&<Story s={story} anim={prefs.anim} onLib={goLibrary} onAgain={()=>{setStory(null);setSt(blank());setStep(0);setDir("fwd");setView("create");top()}}/>}
      {view==="shared"&&story&&<Story s={story} anim={prefs.anim} shared onLib={goLibrary} onAgain={goCreate}/>}
      {view==="settings"&&<Settings prefs={prefs} set={p=>setPrefs(saveSettings({...prefs,...p}))} onBack={goHome}/>}
      {view==="library"&&<Library lib={lib} onOpen={openLib} onDelete={k=>{setLib(delLib(k));setLive("Histoire supprimée.")}} onCreate={goCreate}/>}
    </div>
    <div className="sr" id="live" aria-live="polite">{live}</div>
  </main>);
}

function Welcome({onGo}){
  return (
  <section className="welcome-screen">
    <svg className="w-deco" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{__html:'<circle cx="40" cy="90" r="84" fill="#FFCF33"/><path d="M330 600 410 760H250z" fill="#E8458C"/><rect x="-30" y="640" width="130" height="130" rx="30" fill="#2BD1A8"/><circle cx="360" cy="220" r="44" fill="none" stroke="#A68BFF" stroke-width="22"/><circle cx="300" cy="60" r="10" fill="#fff" opacity=".6"/><circle cx="370" cy="450" r="7" fill="#FF7FB0"/>'}}/>
    <div className="w-body">
      <svg className="w-logo" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#fff"/><path d="M27 11a13 13 0 1 0 8 20A10.5 10.5 0 0 1 27 11z" fill="#FFCF33"/><circle cx="35" cy="15" r="2.4" fill="#3B5BFF"/><circle cx="39" cy="24" r="1.6" fill="#FF7FB0"/></svg>
      <h1>Millefable</h1>
      <p className="w-tag">Crée ta propre histoire</p>
      <p className="w-sub">Choisis un thème, un âge et un prénom. On écrit et on dessine l’histoire pour toi.</p>
      <button className="w-go" type="button" onClick={onGo}>Commencer</button>
    </div>
  </section>);
}

function Questionnaire({st,setSt,step,go,onFinish}){
  const S=STEPS[step],last=STEPS.length-1;
  const set=(k,v)=>setSt(o=>({...o,[k]:v}));
  const nextLabel=step===last?"Écrire l’histoire":(step===2&&!st.prenom?"Passer":"Suivant");
  const disabled=KEYS[step]?!st[KEYS[step]]:false;
  const next=()=>{if(step<last)go(step+1);else onFinish()};
  return (<>
    <header className="hero"><Deco/>
      <div className="progress">{STEPS.map((_,i)=><i key={i} className={i<=step?"on":""}/>)}</div>
      <h2 className="q">{S.t}</h2><p className="hint">{S.h}</p>
    </header>
    <div className="panel">
      {step===0&&<div className="tiles">{THEMES.map((t,k)=>
        <button key={t.n} type="button" className="tile" style={{"--c":t.c,"--i":k}} aria-pressed={st.theme===t.n} onClick={()=>set("theme",t.n)}>
          <Svg cls="art" vb="0 0 64 64" html={THEME_ART[t.n]||SHAPES[k%SHAPES.length]}/><span>{t.n}</span></button>)}</div>}
      {step===1&&<div className="list">{AGES.map(a=>
        <button key={a} type="button" className="row" aria-pressed={st.age===a} onClick={()=>set("age",a)}><b>{a}</b></button>)}</div>}
      {step===2&&<>
        <div className="field"><label>Le héros est…</label>
          <div role="group" aria-label="Genre du héros" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
            {[["fille","Une fille"],["garcon","Un garçon"],["neutre","Peu importe"]].map(g=>
              <button key={g[0]} type="button" className="row" style={{justifyContent:"center",textAlign:"center",padding:"14px 8px"}}
                aria-pressed={st.genre===g[0]} onClick={()=>set("genre",g[0])}><b>{g[1]}</b></button>)}
          </div></div>
        <div className="field big"><label htmlFor="prenom">Prénom du héros ou de l’héroïne</label>
          <input id="prenom" type="text" maxLength={30} autoComplete="off" placeholder="Léa" value={st.prenom}
            onChange={e=>set("prenom",cleanName(e.target.value))} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();next()}}}/></div>
        <p className="note">Laisse vide pour que l’histoire choisisse un prénom.</p></>}
      {step===3&&<div className="list one">{DUREES.map(d=>
        <button key={d.n} type="button" className="row" aria-pressed={st.duree===d.n} onClick={()=>set("duree",d.n)}>
          <div><b>{d.n}</b><br/><small>{d.d}</small></div></button>)}</div>}
      {step===4&&<div className="list one">{[["Écrit","Lire avec des dessins",true],["Audio","Une voix raconte l’histoire",false],["Vidéo","L’histoire en images animées",false]].map(f=>
        <button key={f[0]} type="button" className="row" aria-pressed={f[2]} disabled={!f[2]}>
          <div><b>{f[0]}</b><br/><small>{f[1]}</small></div>{!f[2]&&<span className="badge">Bientôt</span>}</button>)}</div>}
      <div className="nav">
        <button type="button" className="btn quiet" style={{visibility:step?"visible":"hidden"}} onClick={()=>step&&go(step-1)}>{step?"Retour":""}</button>
        <button type="button" className="btn" disabled={disabled} onClick={next}>{nextLabel}</button>
      </div>
    </div>
  </>);
}

function Wait(){
  const [k,setK]=useState(0);
  useEffect(()=>{const t=setInterval(()=>setK(x=>(x+1)%PHRASES.length),2800);return()=>clearInterval(t)},[]);
  return (<div className="wait">
    <div className="shapes" aria-hidden="true"><i></i><i></i><i></i></div>
    <h2>On cherche ton histoire</h2><p>{PHRASES[k]}</p></div>);
}

function Toggle({on,set,title,sub}){
  return (<button type="button" className="row set" role="switch" aria-checked={on} onClick={()=>set(!on)}>
    <div><b>{title}</b><br/><small>{sub}</small></div><span className={"sw"+(on?" on":"")} aria-hidden="true"><i></i></span></button>);
}
function Settings({prefs,set,onBack}){
  return (<>
    <header className="hero"><Deco/><h2 className="q">Paramètres</h2><p className="hint">Ces réglages restent sur cet appareil.</p></header>
    <div className="panel"><div className="list one">
      <Subscription/>
      <Toggle on={prefs.anim} set={v=>set({anim:v})} title="Animations" sub="Pages qui se tournent comme dans un livre, transitions entre les écrans et petits mouvements décoratifs"/>
    </div>
    <div className="nav"><span></span><button type="button" className="btn" onClick={onBack}>Terminé</button></div></div>
  </>);
}

function Story({s,onLib,onAgain,shared,anim}){
  const [note,setNote]=useState("");
  const [pdf,setPdf]=useState(false);
  const [share,setShare]=useState(false);
  const total=s.scenes.length;
  useEffect(()=>{document.body.classList.add("reading");return()=>document.body.classList.remove("reading")},[]);
  const cvt=useMemo(()=>coverTheme(s,s.scenes[0]&&sceneSvg(s,0)),[s]);
  const cover=(<>
    {shared&&<div className="shared-banner">Une histoire partagée avec toi · Millefable</div>}
    <header className="cover cv-front" style={cvt}>
      <span style={{display:"contents"}} dangerouslySetInnerHTML={{__html:motifSvg(cvt.motif,cvt.seed)}}/>
      <div className="cv-frame" aria-hidden="true"/>
      <div className="tags cv-top">{[s.age,s.duree,s.theme].filter(Boolean).map((t,i)=><span key={i}>{t}</span>)}</div>
      <div className="cv-art"><img src={svgUri(sceneSvg(s,0))} alt="" width="400" height="260"/></div>
      <h2>{s.titre}</h2>
      <div className="tags cv-sub">{[s.prenom?"Avec "+s.prenom:"",s.notion?"Tu vas découvrir : "+shortNotion(s.notion):""].filter(Boolean).map((t,i)=><span key={i}>{t}</span>)}</div>
      <div className="cv-pub"><svg viewBox="0 0 40 40" width="26" height="26" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M8 27V13l6 5 6-8 6 8 6-5v14z" fill="currentColor"/></svg><span>Millefable</span></div>
      <p className="cv-go">Tourne la page pour commencer ›</p></header>
  </>);
  const finale=(<>
    {s.savais_tu&&<section className="know"><h3>Le savais-tu ?</h3><p>{s.savais_tu}</p></section>}
    {s.quiz&&<Quiz q={s.quiz}/>}
    <div className="actions">
      <button type="button" className="btn blue" disabled={pdf} onClick={async()=>{setPdf(true);setNote("Création du PDF…");
        try{const b=await buildPdf(s);setNote("");download(slug(s)+".pdf",b)}catch(e){setNote("Le PDF n’a pas pu être créé.")}setPdf(false)}}>Télécharger en PDF</button>
      <button type="button" className="btn share" onClick={()=>setShare(true)}>Partager</button>
    </div>
    <div className="links">
      {!shared&&<button type="button" className="lnk" onClick={onLib}>Ma bibliothèque</button>}
      <button type="button" className="lnk" onClick={onAgain}>{shared?"Créer ma propre histoire":"Créer une autre histoire"}</button>
    </div>
    {note&&<p className="note" role="status">{note}</p>}
  </>);
  const end=[{label:"Fin",node:finale}];
  return (<>
    <Reader scenes={s.scenes} animate={anim} label={s.titre} cover={cover} end={end}
      renderFig={k=><div className="fig"><img src={svgUri(sceneSvg(s,k))} alt={s.scenes[k].image||"Illustration de la scène "+(k+1)} width="400" height="260"/></div>}
      chip={k=><span className="chip" style={{"--c":CHIPS[k%CHIPS.length]}}>Scène {k+1} sur {total}</span>}/>
    {share&&<ShareDialog s={s} onClose={()=>setShare(false)}/>}
  </>);
}

function Quiz({q}){
  const [pick,setPick]=useState(-1);
  return (<section className="quiz"><h3>Petit quiz</h3><p className="q">{q.question}</p>
    {pick<0?<div className="choices">{q.choix.map((c,i)=>
      <button key={i} type="button" className="choice" onClick={()=>setPick(i)}>{c}</button>)}</div>
    :<div className="choices"><div className="choice ok">{q.choix[q.bonne]}</div></div>}
    <p className="fb" role="status">{pick<0?"":(pick===q.bonne?"Bravo, c’est ça ! ":"Pas tout à fait, c’était la réponse ci-dessus. ")+(q.explication||"")}</p></section>);
}

function Library({lib,onOpen,onDelete,onCreate}){
  const [builtin,setBuiltin]=useState([]);
  const [thumbs,setThumbs]=useState({});
  const [confirm,setConfirm]=useState(null);
  const [loaded,setLoaded]=useState(false);
  const [filtre,setFiltre]=useState("Toutes");
  const barRef=useRef(null);
  const [bleed,setBleed]=useState({l:0,w:0});
  useEffect(()=>{
    const el=barRef.current; if(!el) return;
    const fit=()=>{const par=el.parentElement; if(!par) return; const r=par.getBoundingClientRect(); const w=document.documentElement.clientWidth; setBleed(b=>{const l=-Math.round(r.left+parseFloat(getComputedStyle(par).paddingLeft||0)); return b.l===l&&b.w===w?b:{l,w};});};
    fit(); window.addEventListener("resize",fit); window.addEventListener("orientationchange",fit);
    return()=>{window.removeEventListener("resize",fit);window.removeEventListener("orientationchange",fit);};
  });
  useEffect(()=>{
    let off=false;
    (async()=>{
      try{const b=await fetch("builtin.json").then(r=>r.json());if(!off)setBuiltin(b)}catch(e){}
      try{const rows=await getLight([...new Set(lib.map(x=>x.storyId))]);const m={};rows.forEach(r=>m[r.id]=r);if(!off)setThumbs(m)}catch(e){}
      if(!off)setLoaded(true);
    })();
    return()=>{off=true};
  },[lib]);
  const items=lib.map(x=>({...x,row:thumbs[x.storyId]})).concat(builtin.map(b=>({key:b.id,builtin:true,...b})));
  items.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  const n=items.length;
  const ageOf=it=>it.builtin?it.age:it.row?it.row.age_group+" ans":null;
  const nb=a=>a==="Toutes"?n:items.filter(it=>ageOf(it)===a).length;
  const shown=filtre==="Toutes"?items:items.filter(it=>ageOf(it)===filtre);
  const chipStyle=on=>({minHeight:44,padding:"8px 16px",borderRadius:999,border:"2px solid #1B1A3F",background:on?"#1B1A3F":"#fff",color:on?"#fff":"#1B1A3F",font:"inherit",fontWeight:700,cursor:"pointer",flex:"0 0 auto",whiteSpace:"nowrap"});
  return (<>
    <header className="hero"><Deco/><h2 className="q">Ma bibliothèque</h2>
      <p className="hint">{n===0?"Tes histoires apparaîtront ici.":n===1?"1 histoire enregistrée.":n+" histoires enregistrées."}</p></header>
    {!!n&&<div ref={barRef} role="group" aria-label="Filtrer par tranche d’âge" style={{display:"flex",flexWrap:"nowrap",gap:8,margin:bleed.w?`0 0 0 ${bleed.l}px`:"0 0 0 calc(50% - 50vw)",width:bleed.w?bleed.w+"px":"100vw",maxWidth:"none",flex:"0 0 auto",boxSizing:"border-box",padding:"20px 16px",overflowX:"auto",overflowY:"hidden",WebkitOverflowScrolling:"touch",scrollbarWidth:"none"}}>
      {["Toutes",...AGES].map(a=><button key={a} type="button" aria-pressed={filtre===a} style={chipStyle(filtre===a)} onClick={()=>setFiltre(a)}>{a==="Toutes"?"Toutes":a} <small>({nb(a)})</small></button>)}</div>}
    {!n?<div className="empty"><p>Aucune histoire pour l’instant.</p><button className="btn" type="button" onClick={onCreate}>Créer une histoire</button></div>:
    !shown.length?<div className="empty"><p>Aucune histoire dans cette tranche d’âge.</p><button className="btn" type="button" onClick={()=>setFiltre("Toutes")}>Voir toutes les histoires</button></div>:
    <div className="shelf">{shown.map(it=>{
      const title=it.builtin?it.titre:(it.row?it.row.title.split("{prenom}").join(it.prenom):"Une histoire");
      const svg=it.builtin?thumbOf(it):it.row?thumbOf(it.row):FALLBACK_SVG;
      const meta=[it.prenom?"Avec "+it.prenom:"",it.builtin?it.age:it.row&&it.row.age_group+" ans",it.builtin?it.duree:it.row&&it.row.duration_min+" minutes"].filter(Boolean).join(" · ");
      return <article className="lib-card" key={it.key}>
        <button className="lib-open" type="button" onClick={()=>onOpen(it)}>
          <img src={svgUri(svg)} alt="" loading="lazy" width="116" height="75"/>
          <div className="lib-info"><h3>{title}</h3>{meta&&<small>{meta}</small>}
            {it.createdAt&&<small>{new Date(it.createdAt).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}</small>}</div>
        </button>
        <div className="lib-actions">{confirm===it.key?<>
          <span className="ask">Supprimer cette histoire ?</span>
          <button className="btn quiet small" type="button" onClick={()=>setConfirm(null)}>Annuler</button>
          <button className="btn danger small" type="button" onClick={()=>{onDelete(it.key);setConfirm(null)}}>Supprimer</button></>:
          !it.builtin&&<button className="btn quiet small" type="button" onClick={()=>setConfirm(it.key)}>Supprimer</button>}</div>
      </article>})}</div>}
  </>);
}
