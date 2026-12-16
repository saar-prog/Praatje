/* Pim de egel: tekent de mascotte als SVG, met humeur en accessoires. */
(function () {
  'use strict';

  function spikes() {
    var pts = [], n = 13, cx = 60, cy = 66;
    for (var i = 0; i <= n * 2; i++) {
      var a = Math.PI * (0.92 + 1.16 * i / (n * 2));
      var r = i % 2 ? 34 : 47;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }
  var SPIKES = spikes();

  var EYES = {
    happy: '<circle cx="49" cy="72" r="5"/><circle cx="71" cy="72" r="5"/><circle cx="50.8" cy="70.2" r="1.7" fill="#fff"/><circle cx="72.8" cy="70.2" r="1.7" fill="#fff"/>',
    cheer: '<path d="M43 74q6-8 12 0M65 74q6-8 12 0" fill="none" stroke="#2b1d14" stroke-width="3.2" stroke-linecap="round"/>',
    sad: '<circle cx="49" cy="74" r="4.5"/><circle cx="71" cy="74" r="4.5"/><circle cx="50.5" cy="72.5" r="1.5" fill="#fff"/><circle cx="72.5" cy="72.5" r="1.5" fill="#fff"/><path d="M42 66l12 3M78 66l-12 3" stroke="#2b1d14" stroke-width="2.6" stroke-linecap="round"/>',
    think: '<circle cx="49" cy="72" r="5"/><circle cx="71" cy="72" r="5"/><circle cx="50.5" cy="69" r="1.8" fill="#fff"/><circle cx="72.5" cy="69" r="1.8" fill="#fff"/><path d="M64 63q7-4 13 0" fill="none" stroke="#2b1d14" stroke-width="2.4" stroke-linecap="round"/>',
    sleep: '<path d="M43 73q6 4 12 0M65 73q6 4 12 0" fill="none" stroke="#2b1d14" stroke-width="3" stroke-linecap="round"/>'
  };
  var MOUTH = {
    happy: '<path d="M53 88q7 7 14 0" fill="none" stroke="#2b1d14" stroke-width="2.6" stroke-linecap="round"/>',
    cheer: '<path d="M51 87q9 14 18 0z" fill="#b8322f" stroke="#2b1d14" stroke-width="2" stroke-linejoin="round"/><path d="M55 92q5 4 10 0" fill="#ff8b8b"/>',
    sad: '<path d="M53 93q7-6 14 0" fill="none" stroke="#2b1d14" stroke-width="2.6" stroke-linecap="round"/>',
    think: '<circle cx="63" cy="90" r="2.8" fill="none" stroke="#2b1d14" stroke-width="2.4"/>',
    sleep: '<path d="M55 90q5 3 10 0" fill="none" stroke="#2b1d14" stroke-width="2.4" stroke-linecap="round"/>'
  };
  var EXTRA = {
    sad: '<path d="M79 80q3 5 0 8q-3-3 0-8z" fill="#6ec3ff"/>',
    sleep: '<text x="88" y="40" font-size="14" font-weight="800" fill="#7b6fd6" font-family="system-ui">z</text><text x="98" y="28" font-size="18" font-weight="800" fill="#7b6fd6" font-family="system-ui">Z</text>',
    think: '<text x="92" y="38" font-size="22" font-weight="900" fill="#ff7a45" font-family="system-ui">?</text>'
  };

  var ACC = {
    hoed: '<g><path d="M47 30L60 -4L73 30z" fill="#7b6fd6" stroke="#2b2350" stroke-width="2" stroke-linejoin="round"/><path d="M52 18l14 4M50 25l20 3" stroke="#ffc233" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="-5" r="5" fill="#ffc233" stroke="#2b2350" stroke-width="2"/></g>',
    sjaal: '<g><path d="M33 96q27 12 54 0l-1 8q-26 11-52 0z" fill="#ef4f5f" stroke="#2b2350" stroke-width="2" stroke-linejoin="round"/><path d="M74 101l4 17l9-3l-5-16z" fill="#ef4f5f" stroke="#2b2350" stroke-width="2" stroke-linejoin="round"/><path d="M40 100v6M48 102v6M56 103v6M64 103v6" stroke="#fff" stroke-width="2" opacity=".6"/></g>',
    bril: '<g><rect x="38" y="64" width="20" height="14" rx="6" fill="#2b2350"/><rect x="62" y="64" width="20" height="14" rx="6" fill="#2b2350"/><path d="M58 70h4M38 69l-7-3M82 69l7-3" stroke="#2b2350" stroke-width="3" stroke-linecap="round"/><path d="M42 67l6 0M66 67l6 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>',
    bloem: '<g transform="translate(84 36)"><circle cx="0" cy="-7" r="6" fill="#ff9ec4"/><circle cx="7" cy="-2" r="6" fill="#ff9ec4"/><circle cx="4" cy="6" r="6" fill="#ff9ec4"/><circle cx="-4" cy="6" r="6" fill="#ff9ec4"/><circle cx="-7" cy="-2" r="6" fill="#ff9ec4"/><circle cx="0" cy="0" r="4.5" fill="#ffc233"/></g>',
    kroon: '<g><path d="M42 30l-2-22l11 11l9-15l9 15l11-11l-2 22z" fill="#ffc233" stroke="#2b2350" stroke-width="2.2" stroke-linejoin="round"/><circle cx="60" cy="22" r="3.2" fill="#ef4f5f"/><circle cx="49" cy="25" r="2.4" fill="#6ec3ff"/><circle cx="71" cy="25" r="2.4" fill="#6ec3ff"/></g>'
  };

  // Volgorde van tekenen: bloem en sjaal onder bril en hoofddeksels
  var LAYER = ['sjaal', 'bloem', 'bril', 'hoed', 'kroon'];

  function svg(mood, wear) {
    mood = EYES[mood] ? mood : 'happy';
    wear = wear || [];
    var arms = mood === 'cheer'
      ? '<ellipse cx="27" cy="72" rx="7" ry="11" transform="rotate(-35 27 72)" fill="#f6dcbf" stroke="#6e4630" stroke-width="2"/><ellipse cx="93" cy="72" rx="7" ry="11" transform="rotate(35 93 72)" fill="#f6dcbf" stroke="#6e4630" stroke-width="2"/>'
      : '<ellipse cx="31" cy="94" rx="7" ry="9" fill="#f6dcbf" stroke="#6e4630" stroke-width="2"/><ellipse cx="89" cy="94" rx="7" ry="9" fill="#f6dcbf" stroke="#6e4630" stroke-width="2"/>';
    var acc = LAYER.filter(function (k) { return wear.indexOf(k) >= 0; }).map(function (k) { return ACC[k]; }).join('');
    return '<svg viewBox="0 -12 120 132" xmlns="http://www.w3.org/2000/svg" class="pim pim-' + mood + '" aria-hidden="true">' +
      '<ellipse cx="60" cy="114" rx="34" ry="5" fill="#000" opacity=".08"/>' +
      '<polygon points="' + SPIKES + '" fill="#7a4b2f" stroke="#5a3520" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="60" cy="70" r="38" fill="#9c6640"/>' +
      '<ellipse cx="46" cy="109" rx="10" ry="6" fill="#6e4630"/><ellipse cx="74" cy="109" rx="10" ry="6" fill="#6e4630"/>' +
      '<circle cx="35" cy="54" r="7" fill="#f6dcbf" stroke="#6e4630" stroke-width="2"/><circle cx="85" cy="54" r="7" fill="#f6dcbf" stroke="#6e4630" stroke-width="2"/>' +
      '<circle cx="35" cy="54" r="3" fill="#ffb3a7"/><circle cx="85" cy="54" r="3" fill="#ffb3a7"/>' +
      '<path d="M60 52c17 0 30 11 30 28c0 15-13 25-30 25s-30-10-30-25c0-17 13-28 30-28z" fill="#f6dcbf"/>' +
      '<circle cx="41" cy="85" r="5.5" fill="#ff9e8f" opacity=".55"/><circle cx="79" cy="85" r="5.5" fill="#ff9e8f" opacity=".55"/>' +
      '<g fill="#2b1d14">' + EYES[mood] + '</g>' +
      '<ellipse cx="60" cy="82" rx="4.6" ry="3.4" fill="#2b1d14"/><ellipse cx="58.6" cy="81" rx="1.4" ry=".9" fill="#fff" opacity=".7"/>' +
      MOUTH[mood] + (EXTRA[mood] || '') + arms + acc +
      '</svg>';
  }

  window.PIM = { svg: svg, ACC: Object.keys(ACC) };
})();
