// Content of the relay page: which ring to show for which ad, and the customer
// photos. relay.js (LINE button, pixel, ad code) works without this file.
(function (root) {
  'use strict';
  var config = root.MIORA_CONFIG || {};
  var m = /^([A-Z]\d{2})_/.exec(String(new URLSearchParams(root.location.search).get('ad') || '').trim());
  var code = m ? m[1] : '';

  var RINGS = {
    TIMELESS: { name: 'TIMELESS', sub: 'โมอิสซาไนต์ทรงกลม · เงินแท้ 925 ชุบทองคำขาว', prices: [['1ct', '2,190'], ['2ct', '2,990']], pics: ['t1', 't2', 't3', 't4'], pair: 't2' },
    Madame: { name: 'Madame marquis', sub: 'โมอิสซาไนต์ทรงมาร์คีส์ · เงินแท้ 925 ชุบทองคำขาว', prices: [['1ct', '2,490'], ['2ct', '2,990']], pics: ['m1', 'm2', 'm3'], pair: 'm2' },
    TRIO: { name: 'AURA · PURE · YES', sub: 'โมอิสซาไนต์ · เงินแท้ 925 ชุบทองคำขาว', prices: [['1ct', '2,490'], ['2ct เริ่ม', '2,990']], pics: ['a2', 'p1', 'y1'], names: ['AURA', 'PURE', 'YES'] },
    ALL: { name: 'แหวน MIORA 10 แบบ', sub: 'โมอิสซาไนต์ · เงินแท้ 925 ชุบทองคำขาว', prices: [['ราคา', '1,790–3,490']], pics: ['t1', 'm1', 'a2', 'p1'], names: ['TIMELESS', 'Madame marquis', 'AURA', 'PURE'] },
  };
  // Same rings as in the ad videos; an unknown or missing code gets ALL.
  var BY_AD = { A01: 'ALL', A02: 'Madame', A03: 'TRIO', A04: 'TIMELESS', A05: 'Madame' };
  var OTHERS = [
    ['TIMELESS', 'TIMELESS', '2,190'], ['Madame', 'Madame marquis', '2,490'], ['LITTLE', 'LITTLE WIN', '2,990'],
    ['PURE', 'PURE', '2,490'], ['AURA', 'AURA', '2,490'], ['YES', 'YES', '2,490'],
  ];

  // Shown only when the name is in config.customerPhotos (the customer agreed).
  var CUSTOMERS = {
    r_marq: 'พึ่งสั่งทำแหวนกับเพื่อน ควรค่ามาก',
    r_oval: 'แหวนร้านนี้สวยมาก แบบเริ่ด ๆ เลยล่ะ',
    r_time: '',
    r_opera: '',
  };

  var key = BY_AD[code] || 'ALL', ring = RINGS[key];
  var $ = function (id) { return document.getElementById(id); };
  var img = function (name, alt, lazy) {
    return '<img src="img/lp/' + name + '.jpg" alt="' + alt + '"' + (lazy ? ' loading="lazy"' : '') + '>';
  };

  var caption = function (p, i) {
    return ring.names ? ring.names[i] : p === ring.pair ? 'ซ้าย 1ct · ขวา 2ct' : '';
  };

  $('pics').innerHTML = ring.pics.map(function (p, i) {
    return '<figure>' + img(p, ring.name, i > 1) + (caption(p, i) ? '<figcaption>' + caption(p, i) + '</figcaption>' : '') + '</figure>';
  }).join('');
  $('name').textContent = ring.name;
  $('sub').textContent = ring.sub;
  $('prices').innerHTML = ring.prices.map(function (p) {
    return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '.-</dd></div>';
  }).join('');

  var allowed = (config.customerPhotos || []).filter(function (n) { return n in CUSTOMERS; });
  if (key === 'TIMELESS') allowed.sort(function (a, b) { return (b === 'r_time') - (a === 'r_time'); });
  var quoted = allowed.filter(function (n) { return CUSTOMERS[n]; });
  var plain = allowed.filter(function (n) { return !CUSTOMERS[n]; });
  $('reviews').innerHTML = quoted.map(function (n) {
    return '<div class="rev">' + img(n, '', true) + '<div><p>“' + CUSTOMERS[n] + '”</p><small>จากสตอรี่ของลูกค้า</small></div></div>';
  }).join('') + (plain.length ? '<div class="two">' + plain.map(function (n) { return img(n, '', true); }).join('') + '</div>' : '');
  $('customers').hidden = !allowed.length;

  $('others').innerHTML = OTHERS.filter(function (o) {
    return o[1] !== ring.name && (ring.names || []).indexOf(o[1]) < 0;
  }).slice(0, key === 'TRIO' || key === 'ALL' ? 2 : 4).map(function (o) {
    return '<figure>' + img('o_' + o[0], o[1], true) + '<figcaption>' + o[1] + '<br>เริ่ม ' + o[2] + '.-</figcaption></figure>';
  }).join('');
})(window);
