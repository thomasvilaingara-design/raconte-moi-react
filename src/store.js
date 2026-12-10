// Bibliothèque personnelle et mémoire des histoires déjà lues, dans le navigateur de l'appareil.
const LIB="rmuh:lib",SEEN="rmuh:seen";
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
export const loadLib=()=>rd(LIB,[]);
export function addLib(entry){const l=loadLib().filter(x=>x.key!==entry.key);l.unshift(entry);wr(LIB,l.slice(0,200));return l}
export function delLib(key){const l=loadLib().filter(x=>x.key!==key);wr(LIB,l);return l}
export const loadSeen=()=>rd(SEEN,[]);
export function markSeen(id){const s=loadSeen().filter(x=>x!==id);s.push(id);wr(SEEN,s.slice(-500))}
