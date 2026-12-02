(()=>{
const history=document.getElementById('history'),nav=document.getElementById('categoryPanel');
const handle=document.createElement('div');handle.id='historyResizer';handle.tabIndex=0;handle.setAttribute('role','separator');handle.setAttribute('aria-orientation','horizontal');handle.setAttribute('aria-label','调整版本区域高度');history.prepend(handle);
const key='rhino-history-height-v1';let height;try{height=Number(localStorage.getItem(key))||null;}catch{}
function apply(value){if(window.innerWidth<=650)return;const total=nav.getBoundingClientRect().height+history.getBoundingClientRect().height;const max=Math.max(86,total-100);height=Math.max(86,Math.min(value,max));history.style.height=height+'px';history.style.maxHeight='none';handle.setAttribute('aria-valuenow',Math.round(height));handle.setAttribute('aria-valuemin','86');handle.setAttribute('aria-valuemax',Math.round(max));}
function persist(){try{localStorage.setItem(key,height);}catch{}}
let drag=null;handle.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();drag={y:e.clientY,height:history.getBoundingClientRect().height};handle.setPointerCapture(e.pointerId);document.body.classList.add('resizing-history');};
handle.onpointermove=e=>{if(drag)apply(drag.height+drag.y-e.clientY);};
function stop(){if(!drag)return;drag=null;document.body.classList.remove('resizing-history');persist();}handle.onpointerup=stop;handle.onpointercancel=stop;handle.onlostpointercapture=stop;
handle.onkeydown=e=>{if(!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();apply(history.getBoundingClientRect().height+(e.key==='ArrowUp'?20:-20));persist();};
window.addEventListener('resize',()=>{if(window.innerWidth<=650){history.style.height='';history.style.maxHeight='';}else if(height)apply(height);});if(height)apply(height);
})();