(function () {
  var map = {
    sobre: '/animations/timeline.svg',
    especialidades: '/animations/network.svg',
    'como-eu-trabalho': '/animations/launch.svg?v=2',
    notas: '/animations/robot-ai.svg',
    projetos: '/animations/projects.svg',
    contato: '/animations/contact.svg'
  };
  var st = document.createElement('style');
  st.textContent =
    '.wd-anim{width:min(320px,100%);max-width:100%;height:auto;display:block;margin:14px 0}' +
    '.wd-anim svg{width:100%;max-width:100%;height:auto;display:block}' +
    '.wd-anim *{animation-duration:8s!important}' +
    '.wd-paused .wd-anim *{animation-play-state:paused!important}' +
    '.modal-backdrop{z-index:9999!important}' +
    '.modal-card .icon-pill{position:relative;z-index:10000;pointer-events:auto;min-width:44px;min-height:44px}' +
    '#especialidades h3{padding-right:64px}';
  document.head.appendChild(st);

  var mq = matchMedia('(prefers-reduced-motion: reduce)');
  function syncMotion(e) {
    document.documentElement.classList.toggle('wd-paused', e.matches);
  }
  syncMotion(mq);
  if (mq.addEventListener) mq.addEventListener('change', syncMotion);

  var done = false;
  var observer;
  function run() {
    if (done) return;
    var found = Object.keys(map).filter(function (id) {
      return document.getElementById(id);
    });
    if (found.length < 3) return;
    done = true;
    if (observer) observer.disconnect();
    found.forEach(function (id) {
      var sec = document.getElementById(id);
      fetch(map[id])
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text();
        })
        .then(function (t) {
          var d = document.createElement('div');
          d.className = 'wd-anim';
          d.setAttribute('aria-hidden', 'true');
          d.innerHTML = t;
          var h = sec.querySelector('h2') || sec.firstElementChild;
          if (h) h.insertAdjacentElement('afterend', d);
          else sec.prepend(d);
        })
        .catch(function (err) {
          if (window.console && console.warn) {
            console.warn('Falha ao carregar animação:', map[id], err);
          }
        });
    });
  }

  run();
  if (!done) {
    observer = new MutationObserver(run);
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(run, 2000);
  }
})();

