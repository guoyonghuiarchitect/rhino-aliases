(()=>{
 const menu=document.getElementById('versionDropdown'),heading=menu.closest('.file-heading'),summary=menu.querySelector('summary');
 const setOpen=value=>{menu.open=value;summary.setAttribute('aria-expanded',String(value));};
 heading.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')setOpen(true);});
 heading.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')setOpen(false);});
 menu.addEventListener('toggle',()=>summary.setAttribute('aria-expanded',String(menu.open)));
 document.addEventListener('click',e=>{if(!heading.contains(e.target))setOpen(false);});
 heading.addEventListener('keydown',e=>{if(e.key==='Escape'){setOpen(false);summary.focus();}});
})();