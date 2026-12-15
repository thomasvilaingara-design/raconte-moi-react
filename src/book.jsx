import React,{useState,useRef,useEffect,useLayoutEffect,useCallback} from "react";

/* Liseuse plein écran : une page = l'écran, sans défilement.
   Le texte des scènes trop longues est réparti automatiquement sur plusieurs pages.
   Pages : couverture, scènes (image en tête de la première page de chaque scène), fin. */
const DUR=750;
const splitSentences=t=>t.match(/[^.!?…»]+(?:[.!?…»]+|$)\s*/g)||[t];

export function Reader({scenes,cover,end,animate,label,renderFig,chip}){
  const box=useRef(null),meas=useRef(null),touch=useRef(null);
  const [pages,setPages]=useState([]);
  const [cur,setCur]=useState(0);
  const [flip,setFlip]=useState(null);
  const [figH,setFigH]=useState(200);
  const curScene=useRef(-1);

  const paginate=useCallback(()=>{
    const b=box.current,m=meas.current;if(!b||!m)return;
    const W=b.clientWidth,H=b.clientHeight;if(!W||!H)return;
    const wide=W>=760&&W>H*1.15;
    const fh=Math.round(wide?Math.min(H-40,W*0.5*0.65):Math.min(H*0.42,(W-24)*0.65));
    b.style.setProperty("--figH",fh+"px");m.style.setProperty("--figH",fh+"px");
    m.className="rd-page sc meas"+(wide?" wide":"");
    const fits=()=>m.scrollHeight<=m.clientHeight+1;
    const build=(img,k,paras)=>{
      m.innerHTML="";
      if(img){const f=document.createElement("div");f.className="fig";m.appendChild(f);
        const c=document.createElement("span");c.className="chip";c.textContent="Scène";m.appendChild(c)}
      const t=document.createElement("div");t.className="text";
      paras.forEach(p=>{const e=document.createElement("p");e.textContent=p;t.appendChild(e)});
      m.appendChild(t);
    };
    const chars=a=>a.reduce((n,x)=>n+x.length,0);
    const setFh=v=>{m.style.setProperty("--figH",v+"px")};
    /* Découpe une scène en pages. cap = nombre de caractères max par page (équilibrage). */
    const split=(sc,k,fh,cap)=>{
      setFh(fh);
      const res=[];
      let page={type:"scene",k,img:true,paras:[],fh};
      const queue=[...sc.texte];
      while(queue.length){
        const p=queue.shift();
        const first=!page.paras.length;
        build(page.img,k,[...page.paras,p]);
        if(fits()&&(first||chars([...page.paras,p])<=cap)){page.paras.push(p);continue}
        const sent=splitSentences(p);let take=[];
        for(let i=0;i<sent.length;i++){
          const cand=[...take,sent[i]].join("").trim();
          build(page.img,k,[...page.paras,cand]);
          if(fits()&&((!page.paras.length&&!take.length)||chars([...page.paras,cand])<=cap))take.push(sent[i]);else break;
        }
        if(take.length){
          page.paras.push(take.join("").trim());
          const rest=sent.slice(take.length).join("").trim();
          if(rest)queue.unshift(rest);
        }else if(!page.paras.length&&!page.img){
          page.paras.push(p);
          res.push(page);page={type:"scene",k,img:false,paras:[],fh};continue;
        }else queue.unshift(p);
        res.push(page);page={type:"scene",k,img:false,paras:[],fh};
      }
      if(page.paras.length||page.img)res.push(page);
      return res;
    };
    const out=[{type:"cover"}];
    scenes.forEach((sc,k)=>{
      let best=split(sc,k,fh,Infinity);
      /* 1) page de texte presque vide : on réduit un peu l'image pour tout faire tenir sur une seule page */
      if(best.length>1&&!wide){
        for(const f of [.86,.74,.62]){
          const r=split(sc,k,Math.round(fh*f),Infinity);
          if(r.length===1){best=r;break}
        }
      }
      /* 2) sinon on répartit le texte pour que la dernière page ne soit pas quasi vide */
      if(best.length>1){
        const kk=best.length,T=chars(sc.texte);
        let bl=chars(best[kk-1].paras);
        if(bl<0.8*T/kk){
          for(const mult of [1.05,1.15,1.3,1.5,1.8]){
            const r=split(sc,k,fh,Math.ceil(T/kk*mult));
            if(r.length===kk){const l=chars(r[kk-1].paras);if(l>bl){best=r;bl=l}}
          }
        }
      }
      best.forEach(pg=>out.push(pg));
    });
    setFh(fh);
    end.forEach((e,j)=>out.push({type:"end",j}));
    out.forEach((p,i)=>{p.wide=wide});
    m.innerHTML="";
    setFigH(fh);
    setPages(out);
    setCur(c=>{
      if(curScene.current<0)return Math.min(c,out.length-1);
      const i=out.findIndex(p=>p.type==="scene"&&p.k===curScene.current);
      return i>=0?i:Math.min(c,out.length-1);
    });
  },[scenes]);

  useLayoutEffect(()=>{
    paginate();
    let t;const ro=new ResizeObserver(()=>{clearTimeout(t);t=setTimeout(paginate,120)});
    box.current&&ro.observe(box.current);
    document.fonts&&document.fonts.ready.then(paginate);
    return()=>{ro.disconnect();clearTimeout(t)};
  },[paginate]);

  useEffect(()=>{const p=pages[cur];curScene.current=p&&p.type==="scene"?p.k:-1},[cur,pages]);

  const n=pages.length;
  function go(to){
    if(flip||to<0||to>=n||to===cur)return;
    const dir=to>cur?"fwd":"back";
    if(!animate){setCur(to);return}
    if(dir==="fwd"){setFlip({page:cur,dir});setCur(to)}
    else setFlip({page:to,dir});
    setTimeout(()=>{if(dir==="back")setCur(to);setFlip(null)},DUR);
  }
  const next=()=>go(cur+1),prev=()=>go(cur-1);

  useEffect(()=>{
    const k=e=>{if(e.target&&/input|textarea|select/i.test(e.target.tagName))return;
      if(e.key==="ArrowRight")next();else if(e.key==="ArrowLeft")prev()};
    document.addEventListener("keydown",k);return()=>document.removeEventListener("keydown",k);
  });

  function render(p,i){
    if(!p)return null;
    if(p.type==="cover")return <div className="rd-page cv">{cover}</div>;
    if(p.type==="end")return <div className="rd-page en"><Fit>{end[p.j].node}</Fit></div>;
    const sc=scenes[p.k];
    return (<div className={"rd-page sc"+(p.wide?" wide":"")} style={p.img&&p.fh?{"--figH":p.fh+"px"}:undefined}>
      {p.img&&renderFig(p.k)}
      {p.img&&chip(p.k)}
      <div className="text">{p.paras.map((t,j)=><p key={j}>{t}</p>)}</div>
    </div>);
  }

  return (<section className="reader" aria-label={label||"Histoire"} aria-roledescription="livre">
    <div className={"pages"+(flip?" turning":"")} ref={box}
      onTouchStart={e=>{const t=e.touches[0];touch.current={x:t.clientX,y:t.clientY}}}
      onTouchEnd={e=>{const s=touch.current;if(!s)return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;
        touch.current=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3){dx<0?next():prev()}}}>
      <div className="slot base" aria-live="polite">{render(pages[cur],cur)}</div>
      {flip&&<div className={"slot leaf "+flip.dir} aria-hidden="true">
        <div className="face front">{render(pages[flip.page],flip.page)}</div>
        <div className="face back"></div>
        <div className="shade"></div>
      </div>}
      <div className="rd-page sc meas" ref={meas} aria-hidden="true"></div>
    </div>
    <div className="book-nav">
      <button type="button" className="pg prev" onClick={prev} disabled={cur===0||!!flip} aria-label="Page précédente">‹</button>
      <span className="pg-n">{n?(cur===0?"Couverture":pages[cur].type==="end"?end[pages[cur].j].label:"Page "+cur+" sur "+(n-1-end.length)):""}</span>
      <button type="button" className="pg next" onClick={next} disabled={cur>=n-1||!!flip} aria-label="Page suivante">›</button>
    </div>
  </section>);
}

/* Réduit légèrement le contenu de la page de fin s'il dépasse l'écran */
function Fit({children}){
  const r=useRef(null);
  useLayoutEffect(()=>{
    const el=r.current;if(!el)return;const box=el.parentElement;
    const fit=()=>{el.style.zoom=1;const cs=getComputedStyle(box);
      const avail=box.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
      const need=el.scrollHeight;const z=need>avail?Math.max(.72,Math.floor(avail/need*100)/100):1;
      el.style.zoom=z};
    fit();const ro=new ResizeObserver(()=>requestAnimationFrame(fit));ro.observe(box);
    const mo=new MutationObserver(fit);mo.observe(el,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["class"]});
    document.fonts&&document.fonts.ready.then(fit);
    return()=>{ro.disconnect();mo.disconnect()};
  },[]);
  return <div className="fit" ref={r}>{children}</div>;
}
