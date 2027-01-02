// Relay page logic: read the ad code from the URL, send the pixel events and
// open the LINE chat with a prefilled message. The pure functions are also
// loaded by tests/relay.test.js (Node), so they must not touch the DOM.
(function (root) {
  'use strict';

  /** 'A01_AURA_macroA' -> 'A01'; anything else -> ''. */
  function adCodeFrom(adName) {
    var m = /^([A-Z]\d{2})_/.exec(String(adName || '').trim());
    return m ? m[1] : '';
  }

  /** Text for the LINE chat: the code's own message (or the default) + ' #A01'. */
  function messageFor(code, config) {
    var own = code && config.messages && config.messages[code];
    var text = String(own || config.defaultMessage || '').trim();
    return code ? text + ' #' + code : text;
  }

  /**
   * https://line.me/R/oaMessage/{LINE ID}/?{text}, both percent-encoded in
   * UTF-8 (LINE URL scheme docs, checked 2026-11-15).
   */
  function lineUrl(lineId, text) {
    return 'https://line.me/R/oaMessage/' + encodeURIComponent(lineId) + '/?' + encodeURIComponent(text);
  }

  /**
   * Click handler for the LINE button. Contact is sent once per page view;
   * LINE opens delayMs after it so the event can leave the page. Taps while
   * waiting are ignored; taps after that (back from LINE) open LINE at once.
   * @param {Object} o { track(), go(), later(fn, ms), delayMs }
   */
  function makeOpener(o) {
    var state = 'idle'; // idle -> waiting -> done
    return function () {
      if (state === 'waiting') return;
      if (state === 'done') { o.go(); return; }
      state = 'waiting';
      try { o.track(); } catch (e) { /* the pixel must never block LINE */ }
      o.later(function () { state = 'done'; o.go(); }, o.delayMs);
    };
  }

  // ------------------------------------------------------------- new page
  /** What the one-screen page shows for each ad. `line` = its own LINE text. */
  var TIMELESS = { name: 'TIMELESS', pic: 't2', two: true, prices: [['1ct', '2,190'], ['2ct', '2,990']] };
  var MADAME = { name: 'Madame marquis', pic: 'm2', two: true, prices: [['1ct', '2,490'], ['2ct', '2,990']] };
  var AURA = { name: 'AURA', pic: 'a3', two: true, prices: [['1ct', '2,490'], ['2ct', '2,990']], line: 'ขอดูรูป MIORA AURA' };
  var ALL = { name: 'แหวน MIORA 10 แบบ', pic: 'all', two: false, prices: [['ราคา', '1,790–3,490']] };
  function ringFor(code) {
    return { A02: MADAME, A03: AURA, A04: TIMELESS, A05: MADAME }[code] || ALL;
  }

  /**
   * Which page this phone sees: the one it saw before, else by chance.
   * @param {string|null} saved 'new' | 'old' | null  @param {number} share 0..1
   */
  function pickPage(saved, share, rnd) {
    if (!(share > 0)) return 'old';
    if (share >= 1) return 'new';
    return saved === 'new' || saved === 'old' ? saved : rnd < share ? 'new' : 'old';
  }

  var api = { adCodeFrom: adCodeFrom, messageFor: messageFor, lineUrl: lineUrl, makeOpener: makeOpener, ringFor: ringFor, pickPage: pickPage };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  // ---------------------------------------------------------------- browser
  var config = root.MIORA_CONFIG || {};
  var params = new URLSearchParams(root.location.search);
  var code = adCodeFrom(params.get('ad'));

  // Split test: ?check=new / ?check=old shows one page for a look, without the pixel.
  var store = { get: function (k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { root.localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  var check = params.get('check');
  var html = document.documentElement;
  var inTest = html.getAttribute('data-ab') === '1' && root.screen.width < 768 && config.newPageShare > 0 && !check;
  var page = check === 'new' || check === 'old' ? check
    : inTest ? pickPage(store.get('mioraPage'), config.newPageShare, Math.random()) : 'old';
  if (page === 'new') html.classList.add('new');
  if (inTest) store.set('mioraPage', page);

  var ring = ringFor(code);
  var url = lineUrl(config.lineId, page === 'new' && ring.line || messageFor(code, config));

  /** One count per phone: RelayOldView, RelayNewView, RelayOldTap, RelayNewTap. */
  function count(what) {
    if (!inTest || !root.fbq || store.get('mioraPage' + what)) return;
    store.set('mioraPage' + what, '1');
    root.fbq('trackCustom', (page === 'new' ? 'RelayNew' : 'RelayOld') + what);
  }

  root.MIORA_NEW_PAGE = function () {
    if (page !== 'new') return;
    var $ = function (id) { return document.getElementById(id); };
    $('n-pic').className = ring.two ? 'pic two' : 'pic';
    $('n-pic').innerHTML = '<img src="img/relay/' + ring.pic + '.jpg" alt="' + ring.name + '">' +
      (ring.two ? '<span class="cap">ซ้าย 1ct · ขวา 2ct</span>' : '');
    $('n-name').textContent = ring.name;
    $('n-prices').innerHTML = ring.prices.map(function (p) {
      return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '.-</dd></div>';
    }).join('');
    $('n-go').textContent = ring.two ? 'ดูรูปใส่จริงเพิ่มทาง LINE' : 'ดูแหวนทั้งหมดทาง LINE';
  };

  if (config.pixelId && !check) {
    /* Meta Pixel base code (developers.facebook.com/docs/meta-pixel/get-started) */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
      n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    }(root, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    root.fbq('init', config.pixelId);
    root.fbq('track', 'PageView');
    count('View');
  }

  var openLine = makeOpener({
    track: function () { if (root.fbq) { root.fbq('track', 'Contact'); count('Tap'); } },
    go: function () { root.location.href = url; },
    later: function (fn, ms) { root.setTimeout(fn, ms); },
    delayMs: config.openDelayMs || 300,
  });

  function copyId() {
    var btn = document.getElementById('copy');
    var done = function () { btn.textContent = btn.getAttribute('data-done'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(config.lineId).then(done, fallback);
    } else {
      fallback();
    }
    function fallback() {
      var t = document.createElement('textarea');
      t.value = config.lineId;
      t.setAttribute('readonly', '');
      t.style.position = 'absolute'; t.style.left = '-9999px';
      document.body.appendChild(t);
      t.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* user can still read the ID */ }
      document.body.removeChild(t);
    }
  }

  /** QR of the same LINE link (for a second phone or a computer). */
  function drawQr() {
    var box = document.getElementById('qr');
    if (!box) return;
    try {
      var qr = root.qrcode(0, 'L');
      qr.addData(url);
      qr.make();
      box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    } catch (e) {
      var wrap = document.getElementById('qr-wrap');
      if (wrap) wrap.style.display = 'none';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    ['go', 'n-go', 'go-end'].forEach(function (id) {
      var go = document.getElementById(id);
      if (!go) return;
      go.href = url; // works even if the script below fails
      go.addEventListener('click', function (ev) { ev.preventDefault(); openLine(); });
    });
    document.getElementById('line-id').textContent = config.lineId;
    document.getElementById('copy').addEventListener('click', copyId);
    drawQr();
  });
})(typeof window !== 'undefined' ? window : this);
