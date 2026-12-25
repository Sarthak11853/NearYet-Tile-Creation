/* NearYet website — interactions. No dependencies. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     Links (single place to change them)
     ------------------------------------------------------------------ */
  var REPO_URL = 'https://github.com/Sarthak11853/Destination-Reaching-Call';
  // Latest Android build, hosted on Expo (EAS). Its page has the Install button.
  var APK_URL = 'https://expo.dev/accounts/tj1234/projects/nearyet/builds/2f801f56-a71b-48f0-9ca3-1b6ae2bdeac1';

  /* ------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------ */
  var toastTimer;
  function toast(msg, ms) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 2600);
  }

  function fmtDist(m) {
    if (m < 1000) return { v: String(Math.round(m)), u: 'm' };
    var km = m / 1000;
    return { v: km >= 10 ? String(Math.round(km)) : km.toFixed(1), u: 'km' };
  }
  function fmtDistStr(m) { var d = fmtDist(m); return d.v + ' ' + d.u; }

  function setFill(range) {
    var min = +range.min, max = +range.max, v = +range.value;
    range.style.setProperty('--fill', ((v - min) / (max - min)) * 100 + '%');
  }

  /* ------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------ */
  var root = document.documentElement;
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#16141F' : '#F6F4FB');
  }
  applyTheme(root.getAttribute('data-theme') || 'light');
  $('#themeToggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('nearyet-theme', next); } catch (e) {}
  });

  /* ------------------------------------------------------------------
     Header: mobile menu, scrolled state, progress, active link, to-top
     ------------------------------------------------------------------ */
  var header = $('.site-header');
  var nav = $('#nav');
  var menuBtn = $('#menuBtn');

  function setMenu(open) {
    if (open) nav.style.top = Math.max(0, header.getBoundingClientRect().bottom) + 'px';
    nav.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 860) setMenu(false); });

  var navLinks = $$('#nav > a');
  var progress = $('#scrollProgress');
  var toTop = $('#toTop');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    header.classList.toggle('scrolled', y > 10);
    toTop.classList.toggle('show', y > 900);
    if (y < 300) navLinks.forEach(function (a) { a.classList.remove('active'); });
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var s = document.querySelector(a.getAttribute('href'));
      if (s) secObs.observe(s);
    });
  }

  /* ------------------------------------------------------------------
     Scroll reveal + count-up
     ------------------------------------------------------------------ */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var rObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); rObs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (el.classList.contains('feature') ? (i % 4) * 70 : 0) + 'ms';
      rObs.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  $$('[data-count]').forEach(function (el) {
    var target = +el.getAttribute('data-count');
    if (!target || reduceMotion) return;
    el.textContent = '0';
    var started = false;
    var o = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting || started) return;
      started = true;
      var t0 = performance.now();
      (function step(now) {
        var p = Math.min(1, (now - t0) / 1100);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
      o.disconnect();
    });
    o.observe(el);
  });

  /* ------------------------------------------------------------------
     Platform detection (NearYet is Android only)
     ------------------------------------------------------------------ */
  var ua = navigator.userAgent || '';
  var isAndroid = /Android/i.test(ua);
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var hint = $('#deviceHint');
  var note = $('#platformNote');
  var androidIco = '<svg class="ico"><use href="#i-android"/></svg>';
  var phoneIco = '<svg class="ico"><use href="#i-phone"/></svg>';

  if (isAndroid) {
    hint.innerHTML = androidIco + ' You’re on Android — tap download and you’re set.';
  } else if (isIOS) {
    hint.innerHTML = phoneIco + ' Looks like an iPhone/iPad. NearYet is Android only for now.';
    note.innerHTML = phoneIco + '<span><b>You’re on an iPhone or iPad.</b> NearYet is available for Android only, so it won’t install here. Share the link with an Android phone instead.</span>';
    note.classList.add('show');
  } else {
    hint.innerHTML = phoneIco + ' On a computer? Download, or copy the link and open it on your Android phone.';
    note.innerHTML = phoneIco + '<span><b>On a computer?</b> Copy the download link and open it on your Android phone.</span>';
    note.classList.add('show');
  }

  $$('[data-download]').forEach(function (a) {
    a.setAttribute('href', APK_URL);
    a.addEventListener('click', function () {
      if (isIOS) toast('Heads up: NearYet runs on Android only — it can’t be installed on iPhone.', 4200);
      else toast('Opening the NearYet download page — tap Install there.', 3200);
    });
  });

  $('#copyLink').addEventListener('click', function () {
    var done = function () { toast('Download link copied — open it on your Android phone.'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(APK_URL).then(done, fallbackCopy);
    } else { fallbackCopy(); }
    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = APK_URL; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast(APK_URL, 5000); }
      document.body.removeChild(ta);
    }
  });

  /* ------------------------------------------------------------------
     Hero: simulated journey on the phone
     ------------------------------------------------------------------ */
  (function heroSim() {
    var route = $('#simRoute');
    if (!route || !route.getTotalLength) return;
    var bus = $('#simBus');
    var L = route.getTotalLength();
    var DEST = { x: 200, y: 96 };
    var MAIN_PX = 44, EARLY_PX = 78;
    var M_PER_PX = 1200 / MAIN_PX;              // main ring = 1.2 km
    var DURATION = 15000;                         // ms for the whole trip

    var els = {
      dist: $('#simDist'), bar: $('#simBar'), stage: $('#simStage'), badge: $('#simBadge'),
      toast: $('#simToast'), alarm: $('#alarmScreen'), alarmDist: $('#alarmDist'),
      ringMain: $('#ringMain'), phone: $('#phone'), toggle: $('#simToggle')
    };

    var p = 0, last = null, running = true, visible = true, raf = null, offline = false;
    var netBtn = $('#simNet');
    netBtn.addEventListener('click', function () {
      offline = !offline;
      netBtn.setAttribute('aria-pressed', String(offline));
      netBtn.classList.toggle('is-off', offline);
      netBtn.innerHTML = '<svg class="ico"><use href="#i-wifi' + (offline ? '-off' : '') + '"/></svg><span>' + (offline ? 'Offline' : 'Online') + '</span>';
      $('#simNotif span').textContent = offline ? 'No internet — still following your trip with GPS' : 'Following your trip to Central Station';
      if (state === 'travel' && trigger === MAIN_PX) updateStage(render().dpx);
      toast(offline ? 'Offline: NearYet keeps tracking with GPS — no need to reopen the app.' : 'Back online: low-power Wi-Fi/cell positions again.');
    });
    var state = 'travel';          // travel | alarm | arrived
    var trigger = MAIN_PX, earlyShown = false, autoTimer = null, shakeTimer = null;
    var startPx = Math.hypot(40 - DEST.x, 305 - DEST.y);

    route.style.strokeDasharray = L;
    route.style.strokeDashoffset = L;

    function setStage(cls, text, badge, badgeCls) {
      els.stage.className = 'sim-stage ' + cls;
      els.stage.innerHTML = '<span class="dot"></span> ' + text;
      els.badge.textContent = badge;
      els.badge.className = 'app-bar-badge ' + (badgeCls || '');
    }

    function render() {
      var pt = route.getPointAtLength(p * L);
      bus.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
      route.style.strokeDashoffset = L * (1 - p);
      var dpx = Math.hypot(pt.x - DEST.x, pt.y - DEST.y);
      var m = dpx * M_PER_PX;
      var d = fmtDist(m);
      els.dist.textContent = d.v;
      els.dist.nextElementSibling.textContent = ' ' + d.u;
      els.bar.style.width = Math.min(100, (1 - dpx / startPx) * 100) + '%';
      return { dpx: dpx, m: m };
    }

    function updateStage(dpx) {
      if (state !== 'travel') return;
      if (dpx > 150) setStage('', offline ? 'Offline — GPS fix every 15 s – 2 min' : 'Cruising — low-power location every 2 min', offline ? 'Offline' : 'On a trip', offline ? 'warn' : '');
      else if (dpx > EARLY_PX) setStage('s2', offline ? 'Approaching — GPS every 30 s' : 'Approaching — Wi-Fi/cell location every 30 s', 'Approaching', 'warn');
      else setStage('s3', 'Final minute — precise GPS on', 'Almost there', 'warn');
    }

    function showAlarm(m) {
      state = 'alarm';
      els.alarmDist.textContent = fmtDistStr(m) + ' away';
      els.alarm.classList.add('show');
      els.alarm.setAttribute('aria-hidden', 'false');
      els.ringMain.classList.add('hot');
      els.phone.classList.add('still');
      setStage('s3', 'Alarm ringing', 'Ringing', 'ring');
      els.toast.classList.remove('show');
      if (!reduceMotion) {
        els.phone.classList.add('shake');
        clearTimeout(shakeTimer);
        shakeTimer = setTimeout(function () { els.phone.classList.remove('shake'); }, 1600);
      }
      clearTimeout(autoTimer);
      autoTimer = setTimeout(awake, 9000);
    }

    function hideAlarm() {
      els.alarm.classList.remove('show');
      els.alarm.setAttribute('aria-hidden', 'true');
      els.phone.classList.remove('shake', 'still');
      clearTimeout(autoTimer);
    }

    function awake() {
      if (state !== 'alarm') return;
      hideAlarm();
      state = 'arrived';
      setStage('', 'Have a good day! Alarm finished.', 'Arrived');
      els.ringMain.classList.remove('hot');
    }

    function snooze() {
      if (state !== 'alarm') return;
      hideAlarm();
      var cur = render();
      trigger = Math.max(6, cur.dpx / 2);       // "until closer" halves the remaining distance
      state = 'travel';
      setStage('s3', 'Snoozed — rings again at ' + fmtDistStr(trigger * M_PER_PX), 'Snoozed', 'warn');
      els.ringMain.classList.remove('hot');
    }

    function reset() {
      p = 0; state = 'travel'; trigger = MAIN_PX; earlyShown = false;
      hideAlarm();
      els.toast.classList.remove('show');
      els.ringMain.classList.remove('hot');
      updateStage(render().dpx);
    }

    function frame(now) {
      raf = null;
      if (!running || !visible) { last = null; return; }
      if (last == null) last = now;
      var dt = Math.min(64, now - last); last = now;

      if (state === 'travel' || state === 'arrived') {
        p += dt / DURATION;
        if (p >= 1) {
          p = 1;
          if (state === 'arrived') { setTimeout(reset, 1800); state = 'done'; }
        }
        var r = render();
        if (state === 'travel') {
          if (trigger === MAIN_PX) updateStage(r.dpx);
          if (!earlyShown && r.dpx <= EARLY_PX) {
            earlyShown = true;
            els.toast.classList.add('show');
            setTimeout(function () { els.toast.classList.remove('show'); }, 2600);
          }
          if (r.dpx <= trigger || p >= 1) showAlarm(r.m);
        }
      }
      raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && running && visible) raf = requestAnimationFrame(frame); }

    $('#btnAwake').addEventListener('click', awake);
    $('#btnSnooze').addEventListener('click', snooze);
    $('#simRestart').addEventListener('click', function () { reset(); running = true; syncToggle(); kick(); });
    els.toggle.addEventListener('click', function () { running = !running; syncToggle(); kick(); });
    function syncToggle() {
      els.toggle.innerHTML = '<svg class="ico"><use href="#i-' + (running ? 'pause' : 'play') + '"/></svg>';
      els.toggle.setAttribute('aria-label', running ? 'Pause simulation' : 'Play simulation');
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }).observe($('#phone'));
    }
    document.addEventListener('visibilitychange', function () { visible = !document.hidden; kick(); });

    var clock = $('#phoneClock');
    function tick() {
      var d = new Date();
      clock.textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    }
    tick(); setInterval(tick, 30000);

    reset();
    kick();
  })();

  /* ------------------------------------------------------------------
     Features: filter + expand
     ------------------------------------------------------------------ */
  var features = $$('.feature');
  function toggleFeature(card) {
    var open = !card.classList.contains('open');
    card.classList.toggle('open', open);
    card.setAttribute('aria-expanded', String(open));
  }
  features.forEach(function (card) {
    card.addEventListener('click', function (e) { if (!e.target.closest('a')) toggleFeature(card); });
    card.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === card) { e.preventDefault(); toggleFeature(card); }
    });
  });
  $$('.filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      $$('.filter').forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      features.forEach(function (card) {
        var show = f === 'all' || card.getAttribute('data-cat') === f;
        card.classList.toggle('hidden', !show);
        if (show) { card.classList.add('in'); card.style.transitionDelay = '0ms'; }
      });
    });
  });

  /* ------------------------------------------------------------------
     How it works: drag the bus
     ------------------------------------------------------------------ */
  (function journey() {
    var range = $('#jRange');
    if (!range) return;
    var busEl = $('#trackBus');
    var zones = $$('#track .zone');
    var out = { dist: $('#jDist'), badge: $('#jBadge'), title: $('#jTitle'), text: $('#jText'), batt: $('#jBatt'), battLabel: $('#jBattLabel'), stage: $('#jStage') };
    // [fraction where the zone ends, distance (km) at its start, distance at its end]
    var segs = [[0.58, 12, 5], [0.82, 5, 1.8], [0.92, 1.8, 1.2], [1, 1.2, 0]];
    var STAGES = {
      online: [
        { badge: 'Stage 1 · Far away', title: 'Cruise — a low-power position every 2 minutes', text: 'The location service started with your alarm and stays for the whole trip. Far away, it asks for a cheap Wi-Fi/cell position every couple of minutes.', batt: 14, label: 'Low', col: 'var(--success)', bg: 'var(--success-muted)' },
        { badge: 'Stage 2 · Getting close', title: 'Approach — Wi-Fi/cell location every 30 s', text: 'You crossed the approach ring, so NearYet follows you more closely, still without full GPS.', batt: 32, label: 'Low–medium', col: 'var(--warning)', bg: 'var(--warning-muted)' },
        { badge: 'Stage 3 · Final minute', title: 'Precise GPS for the last stretch', text: 'GPS (every ~5 s) turns on for roughly the last minute of travel, so the alarm lands where you asked.', batt: 62, label: 'Short burst', col: 'var(--primary)', bg: 'var(--primary-muted)' },
        { badge: 'Arrival', title: 'Ring! Time to get off', text: 'You’re inside your radius. Full-screen alarm, your sound and vibration — repeating in sleep mode until you respond.', batt: 8, label: 'Trip over — service stops', col: 'var(--danger)', bg: 'var(--danger-muted)' }
      ],
      offline: [
        { badge: 'Stage 1 · Far away, offline', title: 'Backup — a GPS fix every 15 s – 2 min', text: 'Without internet, Wi-Fi/cell positions and geofences can’t be trusted, so NearYet switches to GPS on its own — no need to open the app. Spacing depends on how fast you could reach your stop.', batt: 48, label: 'Higher (not measured)', col: 'var(--pink)', bg: 'var(--blush)' },
        { badge: 'Stage 2 · Getting close', title: 'Approach — GPS every 30 s', text: 'Same as online, but with GPS doing the work. GPS needs a view of the sky: in a metal carriage or underground there may be no fix.', batt: 55, label: 'Medium', col: 'var(--warning)', bg: 'var(--warning-muted)' },
        { badge: 'Stage 3 · Final minute', title: 'Precise GPS for the last stretch', text: 'Identical to online: GPS every ~5 s near your stop. If fixes stop arriving here, the signal-loss warning goes off.', batt: 62, label: 'Short burst', col: 'var(--primary)', bg: 'var(--primary-muted)' },
        { badge: 'Arrival', title: 'Ring! Time to get off', text: 'The alarm and its sounds live on your phone, so it rings the same with or without internet.', batt: 8, label: 'Trip over — service stops', col: 'var(--danger)', bg: 'var(--danger-muted)' }
      ]
    };
    var net = 'online';
    var current = -1;

    function update() {
      setFill(range);
      var f = +range.value / 1000;
      var i = 0, start = 0;
      while (i < segs.length - 1 && f > segs[i][0]) { start = segs[i][0]; i++; }
      var s = segs[i];
      var local = (f - start) / (s[0] - start);
      var km = s[1] + (s[2] - s[1]) * local;
      out.dist.textContent = km.toFixed(1);
      busEl.style.left = (f * 100) + '%';
      zones.forEach(function (z, zi) { z.classList.toggle('active', zi === i); });
      if (i !== current) {
        current = i;
        var st = STAGES[net][i];
        out.badge.textContent = st.badge;
        out.badge.style.color = st.col;
        out.badge.style.background = st.bg;
        out.title.textContent = st.title;
        out.text.textContent = st.text;
        out.batt.style.width = st.batt + '%';
        out.batt.style.background = st.col;
        out.battLabel.textContent = st.label;
        out.stage.classList.remove('fade'); void out.stage.offsetWidth; out.stage.classList.add('fade');
      }
    }
    var userTouched = false;
    range.addEventListener('input', function () { userTouched = true; update(); });
    $$('#jNet .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        net = b.getAttribute('data-net');
        $$('#jNet .seg-btn').forEach(function (x) { x.classList.toggle('is-active', x === b); });
        $('#jZone1').textContent = net === 'online' ? 'Cruise' : 'GPS backup';
        $('#track').classList.toggle('offline', net === 'offline');
        current = -1;
        update();
      });
    });
    update();

    // A gentle one-time demo drive when the section comes into view.
    if ('IntersectionObserver' in window && !reduceMotion) {
      var o = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        o.disconnect();
        var t0 = performance.now();
        (function step(now) {
          if (userTouched) return;
          var t = Math.min(1, (now - t0) / 4200);
          var e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          range.value = Math.round(e * 860);
          update();
          if (t < 1) requestAnimationFrame(step);
        })(t0);
      }, { threshold: 0.5 });
      o.observe($('#track'));
    }
  })();

  /* ------------------------------------------------------------------
     Smart radius playground (same maths as the app)
     ------------------------------------------------------------------ */
  (function playground() {
    var SPEED = { walk: 1.4, bicycle: 4.5, car: 11, bus: 7, metro: 10, train: 20 };
    var LABEL = { walk: 'walking', bicycle: 'cycling', car: 'driving', bus: 'bus', metro: 'metro', train: 'train' };
    var EARLY_MIN = 2;
    var MIN_R = 100, MAX_R = 20000;

    var mode = 'bus', manualR = null;
    var minutes = $('#minutes'), manual = $('#manual'), early = $('#earlyToggle');
    var o = {
      minutes: $('#minutesOut'), manual: $('#manualOut'), early: $('#earlyOut'),
      radius: $('#radiusOut'), unit: $('#radiusUnit'), text: $('#radiusText'),
      main: $('#pgMain'), earlyC: $('#pgEarly'), scale: $('#pgScale'), earlyLegend: $('#earlyLegend')
    };

    function clamp(m) { return Math.min(MAX_R, Math.max(MIN_R, m)); }
    function roundRadius(m) {
      var step = m < 1000 ? 50 : m < 5000 ? 100 : 500;
      return clamp(Math.round(m / step) * step);
    }
    // log-scale slider 0..1000 <-> 100 m..20 km
    function sliderToM(v) { return MIN_R * Math.pow(MAX_R / MIN_R, v / 1000); }
    function mToSlider(m) { return Math.round(1000 * Math.log(m / MIN_R) / Math.log(MAX_R / MIN_R)); }
    function px(m) { return 16 + 128 * Math.log(Math.max(m, 60) / 60) / Math.log(42000 / 60); }

    function update() {
      var speed = SPEED[mode];
      var mins = +minutes.value;
      o.minutes.textContent = mins + ' min';
      setFill(minutes);

      var smart = roundRadius(speed * mins * 60 + 50);   // travel during warning + GPS buffer
      var r = manualR != null ? roundRadius(manualR) : smart;
      if (manualR == null) manual.value = mToSlider(r);
      setFill(manual);
      o.manual.textContent = fmtDistStr(r) + (manualR == null ? ' (smart)' : '');

      var lead = roundRadius(speed * EARLY_MIN * 60);
      var earlyR = Math.min(MAX_R + lead, r + lead);
      o.early.textContent = EARLY_MIN + ' min';

      var d = fmtDist(r);
      o.radius.textContent = d.v;
      o.unit.textContent = d.u;
      var kmh = Math.round(speed * 3.6);
      if (manualR == null) {
        o.text.textContent = 'Rings about ' + mins + ' min before your stop, at a typical ' + LABEL[mode] + ' speed of ' + kmh + ' km/h.';
      } else {
        var warn = Math.max(0, (r - 50) / speed / 60);
        o.text.textContent = 'At ' + kmh + ' km/h that’s roughly ' + (warn < 1 ? 'under a minute' : Math.round(warn) + ' min') + ' of warning. Change mode or minutes to go back to smart radius.';
      }

      o.main.setAttribute('r', px(r).toFixed(1));
      o.earlyC.setAttribute('r', px(earlyR).toFixed(1));
      o.earlyC.classList.toggle('off', !early.checked);
      o.earlyLegend.textContent = early.checked ? 'Early chime at ' + fmtDistStr(earlyR) : 'Early chime off';
      o.scale.textContent = 'Log scale · main ' + fmtDistStr(r) + (early.checked ? ' · early ' + fmtDistStr(earlyR) : '');
    }

    $$('#modes .mode').forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode');
        manualR = null;
        $$('#modes .mode').forEach(function (x) {
          var on = x === b;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-checked', String(on));
        });
        update();
      });
    });
    minutes.addEventListener('input', function () { manualR = null; update(); });
    manual.addEventListener('input', function () { manualR = sliderToM(+manual.value); update(); });
    early.addEventListener('change', update);
    update();
  })();

  /* ------------------------------------------------------------------
     Test alarm: Web Audio approximations + real vibration on Android
     ------------------------------------------------------------------ */
  (function soundTester() {
    var VIBES = {
      standard: [0, 500, 500, 500, 500],
      strong: [0, 1000, 300, 1000, 300, 1000],
      gentle: [0, 200, 800, 200],
      off: null
    };
    var sound = 'beacon', vibe = 'standard';
    var ctx = null, playing = false, timers = [];
    var btn = $('#testAlarm'), phone = $('#miniPhone');

    function seg(groupSel, attr, set) {
      $$(groupSel + ' .seg-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          $$(groupSel + ' .seg-btn').forEach(function (x) { x.classList.toggle('is-active', x === b); });
          set(b.getAttribute(attr));
        });
      });
    }
    seg('#soundSeg', 'data-sound', function (v) { sound = v; });
    seg('#vibeSeg', 'data-vibe', function (v) { vibe = v; });

    function tone(freq, start, dur, type, vol, glideTo) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + dur);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    }

    function playSound(name) {
      var t = ctx.currentTime + 0.05, i;
      if (name === 'beacon') {
        for (i = 0; i < 4; i++) {
          tone(880, t + i * 0.6, 0.22, 'triangle', 0.35);
          tone(1320, t + i * 0.6 + 0.25, 0.22, 'triangle', 0.3);
        }
        return 2.5;
      }
      if (name === 'chime') {
        var notes = [659.25, 830.61, 987.77, 1318.5];
        for (i = 0; i < notes.length; i++) {
          tone(notes[i], t + i * 0.32, 1.4, 'sine', 0.3);
          tone(notes[i] * 2, t + i * 0.32, 0.6, 'sine', 0.06);
        }
        return 2.4;
      }
      for (i = 0; i < 12; i++) tone(1000, t + i * 0.2, 0.11, 'square', 0.16, i % 2 ? 1150 : 900);
      return 2.5;
    }

    function buzzVisual(pattern) {
      if (!pattern) return;
      var at = 0;
      for (var i = 0; i < pattern.length; i++) {
        var on = i % 2 === 1;
        (function (on, at) {
          timers.push(setTimeout(function () { phone.classList.toggle('buzz', on); }, at));
        })(on, at);
        at += pattern[i];
      }
      timers.push(setTimeout(function () { phone.classList.remove('buzz'); }, at));
    }

    function stop() {
      playing = false;
      timers.forEach(clearTimeout); timers = [];
      phone.classList.remove('playing', 'buzz');
      btn.querySelector('span').textContent = 'Test alarm';
      if (navigator.vibrate) { try { navigator.vibrate(0); } catch (e) {} }
    }

    btn.addEventListener('click', function () {
      if (playing) { stop(); return; }
      playing = true;
      btn.querySelector('span').textContent = 'Stop';
      phone.classList.add('playing');
      var len = 2.5;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          ctx = ctx || new AC();
          if (ctx.state === 'suspended') ctx.resume();
          len = playSound(sound);
        }
      } catch (e) {}
      var pattern = VIBES[vibe];
      if (pattern) {
        if (navigator.vibrate) { try { navigator.vibrate(pattern); } catch (e) {} }
        if (!reduceMotion) buzzVisual(pattern);
      }
      timers.push(setTimeout(stop, len * 1000 + 200));
    });
  })();

  /* ------------------------------------------------------------------
     FAQ (one open at a time) + install steps + range fills
     ------------------------------------------------------------------ */
  var faqs = $$('#faqList details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  var steps = $$('#install li');
  steps.forEach(function (li) {
    li.querySelector('button').addEventListener('click', function () {
      steps.forEach(function (o) { o.classList.toggle('is-open', o === li); });
    });
  });

  $$('.range').forEach(setFill);
})();
