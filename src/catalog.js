import {SUPABASE_URL,SUPABASE_KEY,SOURCE} from "./config.js";
const norm=t=>String(t||"").replace(/[’]/g,"'");
const ageKey=a=>String(a||"").replace(/\s*ans$/,"");
const durKey=d=>parseInt(d,10)||0;
const FULL="select=id,slug,kind,title,theme,age_group,duration_min,notion,scenes,savais_tu,quiz,supports_name,published_at,style,thumb,heros,compagnon,perso,genre_heros";
const LIGHT="id,title,theme,age_group,duration_min,genre_heros,thumb,heros";
async function rest(q){
  const r=await fetch(SUPABASE_URL+"/rest/v1/stories?"+q,{headers:{apikey:SUPABASE_KEY,Authorization:"Bearer "+SUPABASE_KEY}});
  if(!r.ok)throw new Error("catalogue "+r.status);
  return r.json();
}
let previewP=null;
function preview(){return previewP||(previewP=fetch("preview-stories.json").then(r=>r.json()))}
const genreOk=g=>g==="fille"?["f","neutre"]:g==="garcon"?["m","neutre"]:["f","m","neutre"];

/* Candidats (colonnes légères). Si rien ne correspond, on assouplit la durée puis l'âge, jamais le genre. */
export async function findCandidates(st){
  const gs=genreOk(st.genre),theme=norm(st.theme),age=ageKey(st.age),dur=durKey(st.duree);
  async function q(useAge,useDur){
    if(SOURCE==="preview"){
      const all=await preview();
      return all.filter(s=>norm(s.theme)===theme&&gs.includes(s.genre_heros)&&(!useAge||s.age_group===age)&&(!useDur||s.duration_min===dur))
        .map(s=>({id:s.id,genre_heros:s.genre_heros,age_group:s.age_group,duration_min:s.duration_min}));
    }
    let p="select=id,genre_heros,age_group,duration_min&kind=eq.catalogue&status=eq.published&theme=eq."+encodeURIComponent(theme)+"&genre_heros=in.("+gs.join(",")+")";
    if(useAge)p+="&age_group=eq."+encodeURIComponent(age);
    if(useDur)p+="&duration_min=eq."+dur;
    return rest(p);
  }
  for(const [a,d] of [[true,true],[true,false],[false,true],[false,false]]){
    const r=await q(a,d);
    if(r.length)return r;
  }
  return [];
}
export async function getRow(id){
  if(SOURCE==="preview"){return (await preview()).find(s=>s.id===id)||null}
  const r=await rest(""+FULL+"&id=eq."+encodeURIComponent(id));
  return r[0]||null;
}
/* Histoire publique par son slug (lien de partage). Seules les histoires du catalogue publiées sont lisibles. */
export async function getBySlug(slug){
  if(!/^[a-z0-9-]{3,120}$/.test(slug||""))return null;
  if(SOURCE==="preview"){return (await preview()).find(s=>s.slug===slug)||null}
  const r=await rest(FULL+"&kind=eq.catalogue&status=eq.published&slug=eq."+encodeURIComponent(slug));
  return r[0]||null;
}
export async function getLight(ids){
  if(!ids.length)return [];
  if(SOURCE==="preview"){return (await preview()).filter(s=>ids.includes(s.id))}
  return rest("select="+LIGHT+"&id=in.("+ids.map(encodeURIComponent).join(",")+")");
}

/* ---- mise en forme d'une ligne du catalogue en histoire affichable ---- */
function hashStr(s){var h=5;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))&0x7fffffff;return h}
function shuffleQuiz(q){
  if(!q||!Array.isArray(q.choix))return null;
  var ch=q.choix.slice(0,3).map(String),good=parseInt(q.bonne,10);
  if(ch.length<2||!(good>=0&&good<ch.length))return null;
  var order=ch.map((_,i)=>i),seed=hashStr(String(q.question));
  for(var i=order.length-1;i>0;i--){seed=(seed*1103515245+12345)&0x7fffffff;var j=seed%(i+1);var t=order[i];order[i]=order[j];order[j]=t}
  return {question:String(q.question),choix:order.map(i=>ch[i]),bonne:order.indexOf(good),explication:String(q.explication||"")};
}
export function prepareStory(row,{prenom,genre}){
  const name=(prenom||"").trim()||(row.heros&&row.heros.prenom_defaut)||"Lou";
  const sub=v=>JSON.parse(JSON.stringify(v==null?null:v).split("{prenom}").join(name));
  const r=sub({title:row.title,scenes:row.scenes,savais_tu:row.savais_tu,quiz:row.quiz,notion:row.notion,perso:row.perso});
  return {
    id:row.id,slug:row.slug||"",kind:row.kind||"catalogue",row,
    defaultName:(row.heros&&row.heros.prenom_defaut)||"Lou",createdAt:Date.now(),titre:r.title,theme:row.theme,
    age:row.age_group+" ans",duree:row.duration_min+" minutes",prenom:name,genre,
    style:row.style||"gouache",notion:r.notion||"",perso:r.perso||"",
    heros:row.heros||null,compagnon:row.compagnon||null,
    scenes:(r.scenes||[]).map(sc=>({...sc,texte:Array.isArray(sc.texte)?sc.texte:[String(sc.texte||"")]})),
    savais_tu:r.savais_tu||"",quiz:shuffleQuiz(r.quiz)
  };
}
