let saved=0;
document.addEventListener("pointerdown",e=>{
  const tile=e.target.closest&&e.target.closest(".tile");
  if(!tile)return;
  const list=tile.closest(".tiles");
  saved=list?list.scrollTop:0;
},true);
const restore=()=>{
  const list=document.querySelector(".tiles");
  if(list&&Math.abs(list.scrollTop-saved)>1)list.scrollTop=saved;
};
document.addEventListener("click",e=>{
  if(!(e.target.closest&&e.target.closest(".tile")))return;
  requestAnimationFrame(restore);
  setTimeout(restore,60);
  setTimeout(restore,250);
},true);
