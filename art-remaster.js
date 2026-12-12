/* Hamster Bakery V4.1 visual patch A. Text is preserved for game logic and screen readers. */
(() => {
  'use strict';
  const catalog = Object.freeze({"🪙": "coin", "🥐": "croissant", "🥖": "baguette", "🍞": "milk-loaf", "🥨": "pretzel", "🍩": "berry-donut", "🧁": "cupcake", "🥯": "bagel", "🍪": "cookie", "🥧": "apple-pie", "🍰": "cake-slice", "🌾": "flour", "🥚": "egg", "🧈": "butter", "🥛": "milk", "🍓": "strawberry", "🍫": "chocolate", "🍎": "apple", "🍬": "sugar", "🐹": "hamster", "🥣": "mixing-bowl", "🌀": "kneading", "🔥": "oven-flame", "✨": "sparkles", "🔒": "lock", "❔": "mystery", "🏆": "trophy", "🏅": "medal", "🥇": "gold-medal", "🥈": "silver-medal", "🥉": "bronze-medal", "👑": "crown", "💎": "diamond", "🪴": "plant", "🌷": "tulip", "🧸": "teddy", "🎀": "ribbon", "🌟": "star-lamp", "💡": "light-bulb", "🛋": "sofa", "☕": "coffee", "🏪": "shop", "🏠": "house", "🏢": "office", "🚗": "supercar", "⌚": "watch", "👜": "handbag", "✈": "private-jet", "🛥": "yacht", "🚀": "rocket", "🌍": "globe", "📚": "books", "🪑": "chair", "🎓": "graduation", "🔬": "microscope", "📣": "megaphone", "💧": "water", "🌙": "moon", "⭐": "star", "🐻": "bear", "🐰": "rabbit", "🐱": "cat"});
  const scriptURL = document.currentScript.src;
  const base = new URL('./assets/v41/', scriptURL);
  const match = new RegExp('(' + Object.keys(catalog).join('|') + ')\\uFE0F?', 'gu');
  const reject = 'script,style,textarea,input,select,option,svg,math,.hb41-icon,[contenteditable]';
  function decorate(t) {
    if (t.nodeType !== Node.TEXT_NODE || !t.parentElement || t.parentElement.closest(reject)) return;
    const raw = t.data;
    match.lastIndex = 0;
    if (!match.test(raw)) return;
    match.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let end = 0;
    for (const hit of raw.matchAll(match)) {
      if (hit.index > end) frag.append(document.createTextNode(raw.slice(end, hit.index)));
      const icon = document.createElement('span');
      icon.className = 'hb41-icon';
      const img = document.createElement('img');
      img.loading = "lazy";
      img.src = window.v50Files?.["icons/"+catalog[hit[1]]] || new URL(catalog[hit[1]] + '.svg', base).href;
      img.alt = ''; img.setAttribute('aria-hidden', 'true'); img.decoding = 'async';
      const text = document.createElement('span'); text.className = 'hb41-icon-text'; text.textContent = hit[0];
      // Failed assets remain readable; original text is never removed from textContent.
      img.addEventListener('load', () => icon.classList.add('hb41-loaded'), {once:true});
      if (img.complete && img.naturalWidth) icon.classList.add('hb41-loaded');
      icon.append(img, text); frag.append(icon); end = hit.index + hit[0].length;
    }
    if (end < raw.length) frag.append(document.createTextNode(raw.slice(end)));
    t.replaceWith(frag);
  }
  function scan(el) {
    if (el.nodeType === Node.TEXT_NODE) { decorate(el); return; }
    if (el.nodeType !== Node.ELEMENT_NODE || el.closest(reject)) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {acceptNode(t) {
      return t.parentElement && !t.parentElement.closest(reject) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }});
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const t of nodes) decorate(t);
  }
  const style = document.createElement('style');
  style.textContent = `.hb41-icon{display:inline-flex;position:relative;vertical-align:-.23em;width:1.35em;height:1.35em;align-items:center;justify-content:center;flex:none;line-height:1;pointer-events:none}.hb41-icon img{display:none;width:100%;height:100%;object-fit:contain;max-width:none!important;max-height:none!important}.hb41-loaded img{display:block}.hb41-loaded .hb41-icon-text{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.emoji .hb41-icon,.pic .hb41-icon,.placed .hb41-icon,.stagepill b .hb41-icon{width:1.6em;height:1.6em}.stagepill b .hb41-icon{vertical-align:middle}.hb41-icon-text{font:inherit}`;
  document.head.append(style);
  scan(document.body);
  const pending = new Set(); let queued = false;
  const flush = () => { queued = false; const items = [...pending]; pending.clear(); for (const n of items) if (n.isConnected) scan(n); };
  const observer = new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'characterData') pending.add(r.target);
      else for (const n of r.addedNodes) if (n.nodeType === Node.TEXT_NODE || n.nodeType === Node.ELEMENT_NODE) pending.add(n);
    }
    if (!queued && pending.size) { queued = true; queueMicrotask(flush); }
  });
  observer.observe(document.body, {subtree:true,childList:true,characterData:true});
})();
