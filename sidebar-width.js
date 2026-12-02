(()=>{
 const root=document.documentElement,aside=document.querySelector('aside');
 const grip=document.createElement('div');grip.id='sidebarWidthHandle';grip.tabIndex=0;grip.setAttribute('role','separator');grip.setAttribute('aria-orientation','vertical');grip.setAttribute('aria-label','调整侧栏宽度');document.body.append(grip);
 const key='rhino-sidebar-width-v1';let preferred=null,drag=null;
 try{const value=Number(localStorage.getItem(key));if(value>0)preferred=value;}catch{}
 const limit=()=>Math.max(220,Math.min(520,window.innerWidth-420));
 function apply(value){if(window.innerWidth<=650)return;const width=Math.round(Math.max(220,Math.min(limit(),value)));root.style.setProperty('--sidebar-width',width+'px');grip.setAttribute('aria-valuemin','220');grip.setAttribute('aria-valuemax',limit());grip.setAttribute('aria-valuenow',width);return width;}
 function persist(){try{localStorage.setItem(key,preferred);}catch{}}
 grip.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();drag={x:e.clientX,width:aside.getBoundingClientRect().width};grip.setPointerCapture(e.pointerId);document.body.classList.add('resizing-sidebar');};
 grip.onpointermove=e=>{if(drag)preferred=apply(drag.width+e.clientX-drag.x);};
 const stop=()=>{if(!drag)return;drag=null;document.body.classList.remove('resizing-sidebar');persist();};grip.onpointerup=stop;grip.onpointercancel=stop;grip.onlostpointercapture=stop;
 grip.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();preferred=apply(e.key==='Home'?220:e.key==='End'?limit():aside.getBoundingClientRect().width+(e.key==='ArrowRight'?10:-10));persist();};
 grip.ondblclick=()=>{preferred=null;root.style.removeProperty('--sidebar-width');try{localStorage.removeItem(key);}catch{};apply(aside.getBoundingClientRect().width);};
 window.addEventListener('resize',()=>{if(preferred)apply(preferred);});if(preferred)apply(preferred);else apply(aside.getBoundingClientRect().width);
})();