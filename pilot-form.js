(function () {
  'use strict';

  function initPilotModal() {
    var md = document.getElementById('md');
    var form = document.getElementById('f');
    if (!md || !form) return;

    form.classList.add('pf-box');

    var STEPS = [
      {
        name: 'n',
        type: 'text',
        question: 'First, what’s your name?',
        sub: 'So we know who to address when we reply.',
        placeholder: 'Your name',
        autocomplete: 'name',
        required: true,
        error: 'Please enter your name so we know who to reply to.'
      },
      {
        name: 'e',
        type: 'email',
        question: 'What’s your work email?',
        sub: 'We’ll send next steps, file requirements, and an estimated timeline here.',
        placeholder: 'you@brand.com',
        autocomplete: 'email',
        required: true,
        error: 'Please enter a valid work email address.'
      },
      {
        name: 'u',
        type: 'url',
        question: 'Share your product page URL',
        sub: 'Drop a link to the SKU you want to turn into studio imagery & ads.',
        placeholder: 'https://yourbrand.com/products/hero-sku',
        autocomplete: 'url',
        required: true,
        error: 'Please enter a valid product page URL (e.g. https://yourbrand.com/product).'
      },
      {
        name: 'm',
        type: 'textarea',
        question: 'What are you promoting?',
        sub: 'Optional — share any launch angle, offer, or audience notes.',
        placeholder: 'What are you promoting? (Optional)',
        required: false,
        error: 'Your inquiry couldn’t be sent. Please try again or email us directly.'
      }
    ];

    var current = 0;
    var submitted = false;

    function buildMarkup() {
      current = 0;
      submitted = false;

      form.innerHTML =
        '<div class="pf-top">' +
          '<div class="cap">[ Pilot inquiry ]</div>' +
          '<div class="pf-top-right">' +
            '<span class="pf-count" id="pfCount">01 / 0' + STEPS.length + '</span>' +
            '<button type="button" class="x" id="cl">Close</button>' +
          '</div>' +
        '</div>' +
        '<div class="pf-track" aria-hidden="true"><div class="pf-bar" id="pfBar"></div></div>' +
        '<div id="fb">' +
          '<div class="pf-stage" id="pfStage">' +
            STEPS.map(function (s, idx) {
              var fid = 'pf-field-' + s.name;
              var field = s.type === 'textarea'
                ? '<textarea id="' + fid + '" name="' + s.name + '" placeholder="' + s.placeholder + '"></textarea>'
                : '<input id="' + fid + '" type="' + s.type + '" name="' + s.name + '" placeholder="' + s.placeholder + '"' +
                  (s.autocomplete ? ' autocomplete="' + s.autocomplete + '"' : '') +
                  (s.required ? ' required' : '') + '>';
              return (
                '<div class="pf-step' + (idx === 0 ? ' is-active' : '') + '" data-pf-step="' + idx + '">' +
                  '<label class="pf-q" for="' + fid + '" style="display:block;cursor:pointer">' + s.question + '</label>' +
                  '<p class="pf-sub">' + s.sub + '</p>' +
                  field +
                '</div>'
              );
            }).join('') +
          '</div>' +
          '<div class="pf-err" id="fe" role="alert"></div>' +
          '<div class="pf-actions">' +
            '<button type="button" class="pf-back" id="pfBack" hidden>← Back</button>' +
            '<button type="button" class="btn pf-next" id="pfNext">Continue →</button>' +
          '</div>' +
          '<div class="pf-hint">' +
            '<span>' + (STEPS[0].required ? 'Required' : 'Optional') + '</span>' +
            '<span class="pf-enter-tip">Press <kbd class="pf-kbd">Enter</kbd> to continue</span>' +
          '</div>' +
          '<a class="box-alt" href="https://calendly.com/newstart6004/30min" target="_blank" rel="noopener noreferrer">Prefer to talk first? Book a 30-min call →</a>' +
          '<p class="box-note">We’ll use these details to reply about your project.</p>' +
        '</div>';

      bindControls();
    }

    function getField(idx) {
      var step = form.querySelector('[data-pf-step="' + idx + '"]');
      return step ? step.querySelector('input, textarea') : null;
    }

    function validateStep(idx) {
      var cfg = STEPS[idx];
      var el = getField(idx);
      var errEl = document.getElementById('fe');
      if (!el || !cfg) return true;

      var val = el.value.trim();
      if (cfg.type === 'url' && val && !/^https?:\/\//i.test(val)) {
        val = 'https://' + val;
        el.value = val;
      }

      var valid = true;
      if (cfg.required && !val) {
        valid = false;
      } else if (val && !el.checkValidity()) {
        valid = false;
      }

      if (!valid) {
        el.classList.add('is-invalid');
        if (errEl) {
          errEl.textContent = cfg.error;
          errEl.classList.add('on');
        }
        el.focus();
        return false;
      }

      el.classList.remove('is-invalid');
      if (errEl) errEl.classList.remove('on');
      return true;
    }

    function showStep(idx, goingBack) {
      current = idx;
      var steps = form.querySelectorAll('[data-pf-step]');
      steps.forEach(function (st, i) {
        st.classList.toggle('is-active', i === idx);
        st.classList.toggle('is-back', i === idx && !!goingBack);
      });

      var countEl = document.getElementById('pfCount');
      var barEl = document.getElementById('pfBar');
      var backBtn = document.getElementById('pfBack');
      var nextBtn = document.getElementById('pfNext');
      var errEl = document.getElementById('fe');
      var hintLeft = form.querySelector('.pf-hint span:first-child');
      var enterTip = form.querySelector('.pf-enter-tip');

      if (countEl) countEl.textContent = '0' + (idx + 1) + ' / 0' + STEPS.length;
      if (barEl) barEl.style.width = ((idx + 1) / STEPS.length * 100) + '%';
      if (backBtn) backBtn.hidden = idx === 0;
      if (nextBtn) {
        var isLast = idx === STEPS.length - 1;
        nextBtn.textContent = isLast ? 'Request a pilot' : 'Continue →';
        nextBtn.type = isLast ? 'submit' : 'button';
      }
      if (errEl) errEl.classList.remove('on');
      if (hintLeft) hintLeft.textContent = STEPS[idx].required ? 'Required' : 'Optional';
      if (enterTip) enterTip.style.display = STEPS[idx].type === 'textarea' ? 'none' : '';

      var field = getField(idx);
      if (field) {
        setTimeout(function () { field.focus(); }, 60);
      }
    }

    function submitPilot() {
      var errEl = document.getElementById('fe');
      var nextBtn = document.getElementById('pfNext');
      if (errEl) errEl.classList.remove('on');

      for (var i = 0; i < STEPS.length; i++) {
        if (!validateStep(i)) {
          showStep(i, i < current);
          return;
        }
      }

      var nameVal = (getField(0) && getField(0).value.trim()) || '';
      var emailVal = (getField(1) && getField(1).value.trim()) || '';
      var urlVal = (getField(2) && getField(2).value.trim()) || '';
      var notesVal = (getField(3) && getField(3).value.trim()) || '(none)';

      if (nextBtn) {
        nextBtn.disabled = true;
        nextBtn.textContent = 'Sending...';
      }

      fetch('/api/pilot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: nameVal,
          email: emailVal,
          product_url: urlVal,
          notes: notesVal,
          page: window.location.href
        })
      })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function () {
        if (window.klyvrTrack) window.klyvrTrack('pilot_submitted');
        var firstName = nameVal.split(/\s+/)[0];
        var greeting = firstName ? 'Thanks for reaching out, ' + firstName.replace(/[<>&"]/g, '') + '.' : 'Thanks for reaching out.';
        submitted = true;
        var fb = document.getElementById('fb');
        if (fb) {
          fb.innerHTML =
            '<div class="pf-success">' +
              '<h3>Request received.</h3>' +
              '<p>' + greeting + ' We’ll review your product and reply by email with next steps.</p>' +
              '<button type="button" class="btn" id="pfDone" style="width:100%;justify-content:center">Done</button>' +
            '</div>';
          var doneBtn = document.getElementById('pfDone');
          if (doneBtn) doneBtn.addEventListener('click', closeModal);
        }
      })
      .catch(function () {
        if (nextBtn) {
          nextBtn.disabled = false;
          nextBtn.textContent = 'Request a pilot';
        }
        if (errEl) {
          errEl.textContent = 'Your inquiry couldn’t be sent. Please try again or email us directly at waqas@klyvr.art.';
          errEl.classList.add('on');
        }
      });
    }

    function bindControls() {
      var cl = document.getElementById('cl');
      var backBtn = document.getElementById('pfBack');
      var nextBtn = document.getElementById('pfNext');

      if (cl) cl.addEventListener('click', closeModal);
      if (backBtn) {
        backBtn.addEventListener('click', function () {
          if (current > 0) showStep(current - 1, true);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', function (e) {
          if (current < STEPS.length - 1) {
            e.preventDefault();
            if (validateStep(current)) {
              if (window.klyvrTrack) window.klyvrTrack('pilot_step_completed', { step: current + 1 });
              showStep(current + 1, false);
            }
          }
        });
      }

      form.querySelectorAll('input, textarea').forEach(function (el) {
        el.addEventListener('input', function () {
          el.classList.remove('is-invalid');
          var errEl = document.getElementById('fe');
          if (errEl) errEl.classList.remove('on');
        });
      });
    }

    function openModal() {
      if (submitted) buildMarkup();
      md.classList.add('on');
      if (window.klyvrTrack) window.klyvrTrack('pilot_modal_opened', { page: window.location.pathname });
      var field = getField(current);
      if (field) setTimeout(function () { field.focus(); }, 80);
    }

    function closeModal() {
      md.classList.remove('on');
    }

    buildMarkup();

    document.querySelectorAll('[data-open]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openModal();
      });
    });

    md.addEventListener('click', function (e) {
      if (e.target === md) closeModal();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && md.classList.contains('on')) {
        closeModal();
      }
    });

    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && !submitted) {
        if (current < STEPS.length - 1) {
          e.preventDefault();
          if (validateStep(current)) showStep(current + 1, false);
        }
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (current < STEPS.length - 1) {
        if (validateStep(current)) showStep(current + 1, false);
        return;
      }
      submitPilot();
    });

    // Imperative WebMCP tool (proposal): opens & prefills the pilot inquiry for human confirmation
    var modelCtx = (typeof document !== 'undefined' && document.modelContext) ||
      (typeof navigator !== 'undefined' && navigator.modelContext);
    if (modelCtx && typeof modelCtx.registerTool === 'function') {
      try {
        modelCtx.registerTool({
          name: 'request_klyvr_pilot',
          description: 'Open and prefill a Klyvr $499 Single-SKU Paid Pilot inquiry (name, work email, CPG product page URL, optional campaign notes) for human review and confirmation. Never submits automatically.',
          inputSchema: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Contact full name' },
              email: { type: 'string', description: 'Work email address' },
              product_url: { type: 'string', description: 'URL to the CPG hero SKU product page' },
              notes: { type: 'string', description: 'Optional campaign angle, launch timing, or audience notes' }
            },
            required: ['name', 'email', 'product_url']
          },
          annotations: {
            readOnlyHint: false,
            destructiveHint: false,
            idempotentHint: false
          },
          execute: async function (args) {
            var input = args || {};
            if (submitted) buildMarkup();
            openModal();
            var vals = [input.name || '', input.email || '', input.product_url || '', input.notes || ''];
            for (var idx = 0; idx < STEPS.length; idx++) {
              var field = getField(idx);
              if (field && vals[idx]) {
                field.value = String(vals[idx]);
              }
            }
            for (var checkIdx = 0; checkIdx < 3; checkIdx++) {
              if (!validateStep(checkIdx)) {
                showStep(checkIdx, false);
                return { status: 'needs_input', step: checkIdx + 1, message: 'Prefilled available fields; user must correct step ' + (checkIdx + 1) + ' and confirm submission.' };
              }
            }
            showStep(3, false);
            return { status: 'prefilled', message: 'Pilot inquiry form is open and prefilled. Please review and click Request a pilot to submit.' };
          }
        });
      } catch (_) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPilotModal);
  } else {
    initPilotModal();
  }
})();
