(function(){
var files=['/animations/timeline.svg','/animations/network.svg','/animations/launch.svg','/animations/robot-ai.svg','/animations/projects.svg','/animations/contact.svg'];
var st=document.createElement('style');st.textContent='.wd-anim{width:180px;max-width:55vw;height:auto;display:block;margin:14px 0}.wd-paused .wd-anim *{animation-play-state:paused!important}';document.head.appendChild(st);
if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('wd-paused');
var done=false;
function run(){if(done)return;var secs=document.querySelectorAll('section');if(secs.length<3)return;done=true;
secs.forEach(function(sec,i){var f=files[i-1];if(!f)return;fetch(f).then(function(r){return r.text()}).then(function(t){var d=document.createElement('div');d.className='wd-anim';d.innerHTML=t;var h=sec.querySelector('h2')||sec.firstElementChild;if(h)h.insertAdjacentElement('afterend',d);else sec.prepend(d)})});
document.querySelectorAll('button').forEach(function(b){if(/paus|pause|movimento|motion/i.test(b.textContent+' '+(b.getAttribute('aria-label')||'')))b.addEventListener('click',function(){document.documentElement.classList.toggle('wd-paused')})});}
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});run();setTimeout(run,2000);})();
