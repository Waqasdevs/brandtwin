(function () {
  'use strict';

  var refreshTimer = null;
  function scheduleScrollRefresh() {
    if (typeof ScrollTrigger === 'undefined') return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(function () {
      ScrollTrigger.refresh();
    }, 180);
  }

  function initMediaSkeletons() {
    var nodes = document.querySelectorAll('img, video');
    nodes.forEach(function (el) {
      // Skip hidden curtain-slider source videos
      if (el.closest('.cs_slides')) return;

      var host = el.parentElement;
      if (host && host.tagName === 'PICTURE') {
        host = host.parentElement;
      }
      if (!host) return;
      // Avoid overriding .cs corner-frame pseudo-elements; wrap if needed
      if (host.classList.contains('cs')) {
        var wrap = document.createElement('div');
        wrap.style.cssText = 'position:relative;border-radius:4px;overflow:hidden;aspect-ratio:1;width:100%';
        var targetNode = el.parentElement && el.parentElement.tagName === 'PICTURE' ? el.parentElement : el;
        host.insertBefore(wrap, targetNode);
        wrap.appendChild(targetNode);
        host = wrap;
      }

      var isVideo = el.tagName === 'VIDEO';
      var isReady = isVideo
        ? (el.readyState >= 2)
        : (el.complete && el.naturalWidth > 0);

      if (isReady) {
        host.classList.remove('klyvr-skel');
        host.classList.add('klyvr-skel-done');
        return;
      }

      host.classList.add('klyvr-skel');
      if (isVideo) host.classList.add('is-dark');

      var done = false;
      function finish() {
        if (done) return;
        done = true;
        host.classList.remove('klyvr-skel');
        host.classList.add('klyvr-skel-done');
        scheduleScrollRefresh();
      }

      if (isVideo) {
        el.addEventListener('loadeddata', finish, { once: true });
        el.addEventListener('canplay', finish, { once: true });
        el.addEventListener('error', finish, { once: true });
        // If poster is present and video stalls on very slow network, reveal poster cleanly
        if (el.getAttribute('poster')) {
          var pImg = new Image();
          pImg.onload = function () { setTimeout(finish, 1800); };
          pImg.src = el.getAttribute('poster');
        }
      } else {
        el.addEventListener('load', finish, { once: true });
        el.addEventListener('error', finish, { once: true });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMediaSkeletons);
  } else {
    initMediaSkeletons();
  }

  window.addEventListener('load', scheduleScrollRefresh, { once: true });
})();
