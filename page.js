// Content of the relay page: the ad's ring first, all 10 rings to compare on the
// page, and the text the LINE button sends for the ring being looked at.
// Without this file relay.js still opens LINE with the ad's own text.
(function (root) {
  'use strict';
  var config = root.MIORA_CONFIG || {};
  var relay = root.MIORA_RELAY || { code: '', setMessage: function () {} };
  var ROUND = 'ทรงกลม', PLATED = ' · เงินแท้ 925 ชุบทองคำขาว';
  var LR = 'ซ้าย 1ct · ขวา 2ct';

  // line: the exact LINE auto-response keyword (AR_AUTO in the LINE bot and the
  // LINE OA Manager). One changed letter and LINE does not answer.
  var RINGS = [
    { id: 'TIMELESS', name: 'TIMELESS', sub: ROUND, prices: [['1ct', '2,190'], ['2ct', '2,990']], pics: [['t1'], ['t2', LR], ['t4']], line: 'ขอดูรูป MIORA TIMELESS' },
    { id: 'Madame', name: 'Madame marquis', sub: 'ทรงมาร์คีส์', prices: [['1ct', '2,490'], ['2ct', '2,990']], pics: [['m1'], ['m2', LR], ['m3']], line: 'ขอดูรูป Madame marquis' },
    { id: 'LITTLE', name: 'LITTLE WIN', sub: 'ทรงรี มีเพชรข้าง', prices: [['1ct', '2,990'], ['2ct', '3,490']], pics: [['lw1'], ['lw2', 'ซ้าย 2ct · ขวา 1ct']], line: 'ขอดูรูป MIORA LITTLE WIN' },
    { id: 'PURE', name: 'PURE', sub: 'ทรงรี ก้านเรียบ', prices: [['1ct', '2,490'], ['2ct', '3,490']], pics: [['p1'], ['p2', 'บน 1ct · ล่าง 2ct']], line: 'ขอดูรูป MIORA PURE' },
    { id: 'AURA', name: 'AURA', sub: ROUND, prices: [['1ct', '2,490'], ['2ct', '2,990']], pics: [['a2', LR]], line: 'ขอดูรูป MIORA AURA' },
    { id: 'YES', name: 'YES', sub: 'ทรงกลม ล้อมรอบ', prices: [['1ct', '2,490'], ['2ct', '2,990']], pics: [['y2'], ['y1', LR]], line: 'ขอดูรูป MIORA YES' },
    { id: 'FRAME', name: 'FRAME ME', sub: 'ทรงเหลี่ยม ล้อมรอบ', prices: [['1ct', '2,490']], pics: [['fm1'], ['fm2']], line: 'ขอดูรูป MIORA FRAME ME' },
    { id: 'SELF', name: 'SELF CROWN', sub: 'ทรงมงกุฎ', prices: [['0.5ct', '2,190']], pics: [['sc1'], ['sc2']], line: 'ขอดูรูป MIORA SELF CROWN' },
    { id: 'FULL', name: 'FULL CIRCLE', sub: 'แหวนแถว รอบวง', prices: [['ราคา', '1,790']], pics: [['fc1'], ['fc2']], line: 'ขอดูรูป MIORA FULL CIRCLE' },
    { id: 'DAILY', name: 'DAILY GLOW', sub: 'แหวนแถว ครึ่งวง', prices: [['ราคา', '1,790']], pics: [['dg1'], ['dg2']], line: 'ขอดูรูป MIORA DAILY GLOW' },
  ];
  // The view for ads that show all rings (A01) or have no code.
  var ALL = { id: 'ALL', name: 'แหวน MIORA 10 แบบ', sub: 'โมอิสซาไนต์', prices: [['ราคา', '1,790–3,490']], pics: [['t1', 'TIMELESS'], ['m1', 'Madame marquis'], ['p1', 'PURE'], ['lw1', 'LITTLE WIN']], line: 'แหวนทั้งหมด' };
  // ownText: LINE answers this ad's own text (with #A0x) with the photos of this
  // ring, so that text is kept and the ad stays known in the chat. The answer to
  // A03 is the list of all rings, so AURA uses its own keyword there.
  var BY_AD = {
    A01: { id: 'ALL', ownText: true }, A02: { id: 'Madame', ownText: true }, A03: { id: 'AURA', ownText: false },
    A04: { id: 'TIMELESS', ownText: true }, A05: { id: 'Madame', ownText: true },
  };

  // Shown only when the name is in config.customerPhotos (the customer agreed).
  var CUSTOMERS = {
    r_marq: 'พึ่งสั่งทำแหวนกับเพื่อน ควรค่ามาก',
    r_oval: 'แหวนร้านนี้สวยมาก แบบเริ่ด ๆ เลยล่ะ',
    r_time: '',
    r_opera: '',
  };

  var $ = function (id) { return document.getElementById(id); };
  var img = function (name, alt, lazy) {
    return '<img src="img/lp/' + name + '.jpg" alt="' + alt + '"' + (lazy ? ' loading="lazy"' : '') + '>';
  };
  var ad = BY_AD[relay.code] || { id: 'ALL', ownText: false };

  function show(ring) {
    $('pics').innerHTML = ring.pics.map(function (p, i) {
      return '<figure>' + img(p[0], ring.name, i > 1) + (p[1] ? '<figcaption>' + p[1] + '</figcaption>' : '') + '</figure>';
    }).join('');
    $('pics').className = ring.pics.length === 1 ? 'one' : '';
    $('pics').scrollLeft = 0;
    $('name').textContent = ring.name;
    $('sub').textContent = ring.sub + PLATED;
    $('prices').innerHTML = ring.prices.map(function (p) {
      return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '.-</dd></div>';
    }).join('');
    $('go').textContent = ring === ALL ? 'ดูแหวนทั้งหมดทาง LINE' : 'ดูรูปใส่จริงทาง LINE';
    relay.setMessage(ad.ownText && ad.id === ring.id ? null : ring.line, ring.id);
    [].forEach.call($('others').children, function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-id') === ring.id));
    });
  }

  // The ad's ring is first in the row.
  var row = RINGS.slice().sort(function (a, b) { return (b.id === ad.id) - (a.id === ad.id); });
  $('others').innerHTML = row.map(function (r) {
    return '<button type="button" data-id="' + r.id + '">' + img('o_' + r.id, '', false) +
      '<b>' + r.name + '</b><span>' + r.prices[0][1] + '.-' + (r.prices.length > 1 ? ' ขึ้นไป' : '') + '</span></button>';
  }).join('');
  $('others').addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    show(RINGS.filter(function (r) { return r.id === b.getAttribute('data-id'); })[0]);
    if ($('pics').getBoundingClientRect().top < 0) $('pics').scrollIntoView({ behavior: 'smooth' });
  });
  show(RINGS.filter(function (r) { return r.id === ad.id; })[0] || ALL);

  var allowed = (config.customerPhotos || []).filter(function (n) { return n in CUSTOMERS; });
  var quoted = allowed.filter(function (n) { return CUSTOMERS[n]; });
  var plain = allowed.filter(function (n) { return !CUSTOMERS[n]; });
  $('reviews').innerHTML = quoted.map(function (n) {
    return '<div class="rev">' + img(n, '', true) + '<div><p>“' + CUSTOMERS[n] + '”</p><small>จากสตอรี่ของลูกค้า</small></div></div>';
  }).join('') + (plain.length ? '<div class="two">' + plain.map(function (n) { return img(n, '', true); }).join('') + '</div>' : '');
  $('customers').hidden = !allowed.length;
})(window);
