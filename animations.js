(function(){
var map={sobre:'/animations/timeline.svg',atuacao:'/animations/network.svg',metodo:'/animations/launch.svg',notas:'/animations/robot-ai.svg',projetos:'/animations/projects.svg',contato:'/animations/contact.svg'};
var st=document.createElement('style');st.textContent='.wd-anim{width:180px;max-width:55vw;height:auto;display:block;margin:14px 0}.wd-anim *{animation-duration:8s!important}.wd-paused .wd-anim *{animation-play-state:paused!important}';document.head.appendChild(st);
if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('wd-paused');
var done=false;
function run(){if(done)return;var found=Object.keys(map).filter(function(id){return document.getElementById(id)});if(found.length<3)return;done=true;
found.forEach(function(id){var sec=document.getElementById(id);fetch(map[id]).then(function(r){return r.text()}).then(function(t){var d=document.createElement('div');d.className='wd-anim';d.setAttribute('aria-hidden','true');d.innerHTML=t;var h=sec.querySelector('h2')||sec.firstElementChild;if(h)h.insertAdjacentElement('afterend',d);else sec.prepend(d)})});
document.querySelectorAll('button').forEach(function(b){if(/paus|pause|movimento|motion/i.test(b.textContent+' '+(b.getAttribute('aria-label')||'')))b.addEventListener('click',function(){setTimeout(function(){var t=(b.textContent+' '+(b.getAttribute('aria-label')||'')).toLowerCase();var pressed=b.getAttribute('aria-pressed');var paused=pressed==='true'||/retomar|resume|play|continuar/.test(t);document.documentElement.classList.toggle('wd-paused',paused)},50)})});}
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});run();setTimeout(run,2000);})();
