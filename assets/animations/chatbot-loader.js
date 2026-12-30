(function () {
  var PLAYER_SRC = '/assets/vendor/lottie_light.min.js';
  var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var jsonCache = {};

  function prefersReduced() {
    return !!(mq && mq.matches);
  }

  // Unzip the first animations/*.json entry from a .lottie (ZIP) archive using native DecompressionStream
  async function extractLottieJson(arrayBuffer) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('DecompressionStream unavailable');
    }
    var view = new DataView(arrayBuffer);
    var bytes = new Uint8Array(arrayBuffer);
    var decoder = new TextDecoder('utf-8');
    var offset = 0;

    while (offset + 30 <= bytes.length) {
      var sig = view.getUint32(offset, true);
      if (sig !== 0x04034b50) break;
      var method = view.getUint16(offset + 8, true);
      var compSize = view.getUint32(offset + 18, true);
      var nameLen = view.getUint16(offset + 26, true);
      var extraLen = view.getUint16(offset + 28, true);
      var name = decoder.decode(bytes.subarray(offset + 30, offset + 30 + nameLen));
      var dataStart = offset + 30 + nameLen + extraLen;
      var dataEnd = dataStart + compSize;

      if (name.startsWith('animations/') && name.endsWith('.json')) {
        var compressed = bytes.subarray(dataStart, dataEnd);
        if (method === 0) {
          return decoder.decode(compressed);
        }
        if (method === 8) {
          var ds = new DecompressionStream('deflate-raw');
          var writer = ds.writable.getWriter();
          writer.write(compressed);
          writer.close();
          return await new Response(ds.readable).text();
        }
        throw new Error('Unsupported zip method: ' + method);
      }
      offset = dataEnd;
    }
    throw new Error('No animation JSON found in .lottie archive');
  }

  // Cache raw JSON text per URL so multiple stages fetch & decompress only once
  function getAnimationJsonText(src) {
    if (!jsonCache[src]) {
      jsonCache[src] = fetch(src)
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.arrayBuffer();
        })
        .then(extractLottieJson);
    }
    return jsonCache[src];
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (window.lottie) return resolve(window.lottie);
      var existing = document.querySelector('script[data-lottie-player]');
      if (existing) {
        existing.addEventListener('load', function () { resolve(window.lottie); }, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.defer = true;
      s.setAttribute('data-lottie-player', '1');
      s.onload = function () { resolve(window.lottie); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function initStage(stage) {
    if (!stage || stage.dataset.lottieInit === '1') return;
    stage.dataset.lottieInit = '1';

    var src = stage.getAttribute('data-lottie-src');
    if (!src || prefersReduced()) return;

    var anim = null;
    var inView = true;

    function isUserPaused() {
      return (
        prefersReduced() ||
        document.documentElement.classList.contains('wd-paused') ||
        stage.classList.contains('is-paused') ||
        !!stage.closest('.is-paused')
      );
    }

    function syncPlayback() {
      if (!anim) return;
      if (isUserPaused() || !inView) {
        anim.pause();
      } else {
        anim.play();
      }
    }

    Promise.all([loadScript(PLAYER_SRC), getAnimationJsonText(src)])
      .then(function (results) {
        var lottie = results[0];
        var rawText = results[1];
        if (!lottie || prefersReduced()) return;

        // Parse fresh copy per stage so lottie-web never shares mutable object references
        var data = JSON.parse(rawText);

        var layer = document.createElement('div');
        layer.className = 'chatbot-lottie-layer';
        layer.setAttribute('aria-hidden', 'true');
        stage.appendChild(layer);

        anim = lottie.loadAnimation({
          container: layer,
          renderer: 'svg',
          loop: true,
          autoplay: false,
          animationData: data,
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid meet',
            progressiveLoad: true
          }
        });

        function markReady() {
          if (stage.classList.contains('is-ready')) return;
          stage.classList.add('is-ready');
          syncPlayback();
        }

        anim.addEventListener('DOMLoaded', markReady);
        if (layer.querySelector('svg')) {
          markReady();
        }

        // Observe pause toggles ("Pausar animações" button)
        var mo = new MutationObserver(syncPlayback);
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        mo.observe(stage, { attributes: true, attributeFilter: ['class'] });

        // Observe viewport visibility to save CPU/battery when scrolled away
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function (entries) {
            inView = entries.some(function (e) { return e.isIntersecting; });
            syncPlayback();
          }, { threshold: 0.05 });
          io.observe(stage);
        }

        // React to prefers-reduced-motion changes
        if (mq && mq.addEventListener) {
          mq.addEventListener('change', syncPlayback);
        }
      })
      .catch(function (err) {
        if (window.console && console.warn) {
          console.warn('Chatbot Lottie fallback ativo:', err);
        }
      });
  }

  function scan() {
    var stages = document.querySelectorAll('.chatbot-stage[data-lottie-src]');
    for (var i = 0; i < stages.length; i++) {
      initStage(stages[i]);
    }
  }

  function schedule() {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(scan, { timeout: 1200 });
    } else {
      setTimeout(scan, 150);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule);
  } else {
    schedule();
  }

  // Catch stages mounted lazily after initial load (keeps watching safely, idempotent per stage)
  var bodyObserver = new MutationObserver(scan);
  bodyObserver.observe(document.documentElement, { childList: true, subtree: true });
})();
