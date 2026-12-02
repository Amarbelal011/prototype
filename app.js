(function () {
  var SLIDE_MS = 6000;
  var PERIODS = {
    morning: { label: 'صباح', tag: 'فطور الصباح', bg: '#fbf1e1', ink: '#251f21', accent: '#b4551d' },
    lunch:   { label: 'غداء', tag: 'وجبة الغداء', bg: '#1f2a33', ink: '#ffffff', accent: '#f2b84b' },
    evening: { label: 'مساء', tag: 'سهرة المساء', bg: '#0f3a30', ink: '#ffffff', accent: '#f0cf7a' }
  };
  var STORE = 'ads-edits-v1';
  var $ = function (id) { return document.getElementById(id); };
  var defaults = null, ads = null, mode = 'auto', index = 0, timer = null;

  function periodNow() {
    var h = new Date().getHours();
    if (h >= 6 && h < 11) return 'morning';
    if (h >= 11 && h < 17) return 'lunch';
    return 'evening';
  }
  function current() { return mode === 'auto' ? periodNow() : mode; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function render() {
    var p = current(), t = PERIODS[p], list = ads[p] || [];
    if (!list.length) return;
    var ad = list[index % list.length];
    var tv = $('screen');
    tv.style.background = t.bg; tv.style.color = t.ink;
    var s = $('slide'); s.textContent = '';
    var clone = s.cloneNode(false); s.parentNode.replaceChild(clone, s); s = clone;
    var text = el('div', 'text');
    var tag = el('div', 'tag', t.tag); tag.style.color = t.accent;
    var name = el('div', 'name', ad.name);
    var price = el('div', 'price', String(ad.price)); price.style.color = t.accent;
    price.appendChild(el('span', null, 'ر.س'));
    text.appendChild(tag); text.appendChild(name); text.appendChild(price);
    var photo = el('div', 'photo'); var img = el('img'); img.src = ad.image; img.alt = ad.name; photo.appendChild(img);
    s.appendChild(text); s.appendChild(photo);
    var dots = $('dots'); dots.textContent = '';
    list.forEach(function (_, k) { dots.appendChild(el('span', k === index % list.length ? 'on' : '')); });
    var bar = $('bar'); bar.style.background = t.accent;
    bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = 'bar ' + SLIDE_MS + 'ms linear both';
    logShow(ad, t.label);
  }

  var log = [];
  function logShow(ad, label) {
    var d = new Date();
    log.unshift({ t: pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()), name: ad.name, period: label });
    log = log.slice(0, 8);
    var ul = $('log'); ul.textContent = '';
    log.forEach(function (l) { var li = el('li'); li.appendChild(el('span', null, l.name + ' (' + l.period + ')')); li.appendChild(el('span', null, l.t)); ul.appendChild(li); });
  }

  function start() { clearInterval(timer); timer = setInterval(function () { index++; render(); }, SLIDE_MS); }

  function save() { try { localStorage.setItem(STORE, JSON.stringify(ads)); } catch (e) {} }

  var editPeriod = 'lunch';
  function buildPanel() {
    var seg = $('period-seg'); seg.textContent = '';
    [['auto', 'تلقائي حسب الساعة']].concat(Object.keys(PERIODS).map(function (k) { return [k, PERIODS[k].label]; })).forEach(function (o) {
      var b = el('button', mode === o[0] ? 'on' : '', o[1]); b.type = 'button';
      b.onclick = function () { mode = o[0]; if (o[0] !== 'auto') editPeriod = o[0]; index = 0; buildPanel(); render(); start(); };
      seg.appendChild(b);
    });
    var ed = $('editor'); ed.textContent = '';
    var p = mode === 'auto' ? periodNow() : mode; editPeriod = p;
    (ads[p] || []).forEach(function (a, k) {
      var row = el('div', 'row'); var img = el('img'); img.src = a.image; img.alt = '';
      var f = el('div', 'fields');
      var l1 = el('label', null, 'الإعلان ' + (k + 1) + ': الاسم'); var i1 = el('input'); i1.type = 'text'; i1.value = a.name;
      i1.oninput = function () { a.name = i1.value; save(); render(); }; l1.appendChild(i1);
      var l2 = el('label', null, 'السعر (ر.س)'); var i2 = el('input'); i2.type = 'number'; i2.min = '0'; i2.value = a.price;
      i2.oninput = function () { a.price = Number(i2.value); save(); render(); }; l2.appendChild(i2);
      f.appendChild(l1); f.appendChild(l2); row.appendChild(img); row.appendChild(f); ed.appendChild(row);
    });
  }

  function init(data) {
    defaults = data;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE)); } catch (e) {}
    ads = saved || JSON.parse(JSON.stringify(defaults));
    buildPanel(); render(); start();
  }

  function setNet() { $('net').className = 'net' + (navigator.onLine ? '' : ' off'); $('net').textContent = navigator.onLine ? 'متصل' : 'بدون إنترنت، يعمل من الذاكرة'; }
  window.addEventListener('online', setNet); window.addEventListener('offline', setNet); setNet();

  $('toggle').onclick = function () { $('panel').hidden = false; buildPanel(); };
  $('close').onclick = function () { $('panel').hidden = true; };
  $('reset').onclick = function () { try { localStorage.removeItem(STORE); } catch (e) {} ads = JSON.parse(JSON.stringify(defaults)); buildPanel(); render(); };
  $('export').onclick = function () { var t = $('json'); t.hidden = false; t.value = JSON.stringify(ads, null, 2); t.select(); try { document.execCommand('copy'); } catch (e) {} };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('panel').hidden = true; });

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js');

  fetch('ads.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(init).catch(function () {
    // opened as a local file: fall back to the built-in copy
    init(FALLBACK);
  });

  var FALLBACK = {"morning":[{"name":"كرواسون بالزبدة وكابتشينو","price":24,"image":"images/morning.jpg"},{"name":"بان كيك بالتوت والعسل","price":32,"image":"images/pancakes.jpg"},{"name":"شكشوكة بالبيض","price":28,"image":"images/shakshuka.jpg"}],"lunch":[{"name":"دجاج مشوي مع أرز بالزعفران","price":46,"image":"images/lunch.jpg"},{"name":"برجر لحم مع بطاطس","price":38,"image":"images/burger.jpg"},{"name":"باستا كريمي بالدجاج","price":42,"image":"images/pasta.jpg"}],"evening":[{"name":"كنافة بالفستق مع شاي","price":29,"image":"images/evening.jpg"},{"name":"قهوة تركية مع كيك الشوكولاتة","price":26,"image":"images/dessert.jpg"},{"name":"بيتزا مارجريتا","price":44,"image":"images/pizza.jpg"}]};
})();
