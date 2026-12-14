(function () {
  'use strict';

  var GA_ID = 'G-30FEV24ES7';
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(gaScript);
  }

  function track(name, props) {
    try {
      if (typeof window.va === 'function') {
        window.va('event', Object.assign({ name: name }, props || {}));
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', name, props || {});
      }
    } catch (_) {}
  }

  window.klyvrTrack = track;

  function initAnalytics() {
    // Track case study page views
    if (window.location.pathname.indexOf('/work/') !== -1) {
      track('case_study_viewed', {
        slug: window.location.pathname.replace(/^.*\/work\//, '').replace(/\.html$/, '')
      });
    }

    // Track case study card clicks from home page
    document.querySelectorAll('a[href*="work/"]').forEach(function (a) {
      a.addEventListener('click', function () {
        track('case_study_clicked', {
          target: a.getAttribute('href')
        });
      });
    });

    // Track Calendly bookings
    document.addEventListener('click', function (e) {
      var link = e.target && e.target.closest ? e.target.closest('a[href*="calendly.com"]') : null;
      if (link) {
        track('calendly_clicked', {
          page: window.location.pathname
        });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnalytics);
  } else {
    initAnalytics();
  }
})();
