import React,{useState,useRef,useEffect} from "react";

/* Lecture page par page, avec une page qui se tourne comme dans un livre.
   pages = tableau d'éléments React (une scène par page). */
const DUR=750;
export function Book({pages,animate,onEnd,label}){
  const [cur,setCur]=useState(0);
  const [flip,setFlip]=useState(null); // {page, dir:"fwd"|"back"}
  const box=useRef(null);
  const touch=useRef(null);
  const n=pages.length;

  useEffect(()=>{if(cur===n-1)onEnd&&onEnd()},[cur]);

  function go(to){
    if(flip||to<0||to>=n||to===cur)return;
    const dir=to>cur?"fwd":"back";
    const r=box.current&&box.current.getBoundingClientRect();
    if(r&&r.top<0)window.scrollTo({top:window.scrollY+r.top-12,behavior:animate?"smooth":"auto"});
    if(!animate){setCur(to);return}
    if(dir==="fwd"){setFlip({page:cur,dir});setCur(to)}  // la page courante se tourne, la suivante est dessous
    else setFlip({page:to,dir});                          // la page précédente revient se poser
    setTimeout(()=>{if(dir==="back")setCur(to);setFlip(null)},DUR);
  }
  const next=()=>go(cur+1),prev=()=>go(cur-1);

  useEffect(()=>{
    const k=e=>{
      if(e.target&&/input|textarea|select/i.test(e.target.tagName))return;
      if(e.key==="ArrowRight")next();else if(e.key==="ArrowLeft")prev();
    };
    document.addEventListener("keydown",k);return()=>document.removeEventListener("keydown",k);
  });

  return (<section className="book" aria-label={label||"Histoire"} aria-roledescription="livre">
    <div className={"pages"+(flip?" turning":"")} ref={box}
      onTouchStart={e=>{const t=e.touches[0];touch.current={x:t.clientX,y:t.clientY}}}
      onTouchEnd={e=>{const s=touch.current;if(!s)return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;
        touch.current=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3){dx<0?next():prev()}}}>
      <div className="page base" aria-live="polite">{pages[cur]}</div>
      {flip&&<div className={"page leaf "+flip.dir} aria-hidden="true">
        <div className="face front">{pages[flip.page]}</div>
        <div className="face back"></div>
        <div className="shade"></div>
      </div>}
    </div>
    <div className="book-nav">
      <button type="button" className="pg prev" onClick={prev} disabled={cur===0||!!flip} aria-label="Page précédente">‹</button>
      <span className="pg-n">Page {cur+1} sur {n}</span>
      <button type="button" className="pg next" onClick={next} disabled={cur===n-1||!!flip} aria-label="Page suivante">›</button>
    </div>
  </section>);
}
