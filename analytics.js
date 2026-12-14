(function () {
  'use strict';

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
