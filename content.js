(() => {
  'use strict';
  const root = document.documentElement;
  const host = document.createElement('div');
  const shadow = host.attachShadow({ mode: 'closed' });
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const style = el('style');
  style.textContent = `
    :host { all: initial !important; position: fixed !important; z-index: 2147483647 !important; inset: 0 0 auto !important; display: block !important; pointer-events: none !important; color-scheme: light !important; }
    * { box-sizing: border-box; }
    .panel { pointer-events: auto; margin: 8px auto 0; width: max-content; max-width: calc(100% - 16px); max-height: 65vh; overflow: auto; border: 1px solid #dce4ee; border-radius: 16px; background: #fff; color: #17253b; box-shadow: 0 8px 30px #18294138; font: 13px/1.35 system-ui, sans-serif; }
    .bar { display: flex; align-items: center; gap: 14px; min-height: 48px; padding: 7px 10px 7px 14px; }
    .brand { font-weight: 750; white-space: nowrap; }
    .scale { display: grid; grid-template-columns: auto minmax(50px, 138px) auto; gap: 7px; align-items: center; color: #344760; font-size: 11px; }
    .track { position: relative; height: 8px; border-radius: 8px; background: linear-gradient(90deg, #8170db, #dce4ee 50%, #d69958); }
    .track::before { content: ''; position: absolute; top: 0; bottom: 0; width: 1px; left: 50%; background: #435167; }
    .marker { position: absolute; top: 50%; left: 50%; width: 14px; height: 14px; border: 2px solid #fff; border-radius: 50%; background: #14243b; box-shadow: 0 0 0 1px #14243b; transform: translate(-50%, -50%); transition: left 180ms ease; }
    @media (prefers-reduced-motion: reduce) { .marker { transition: none; } }
    .status { min-width: 7em; font-weight: 650; }
    button { min-width: 30px; min-height: 30px; border: 1px solid #dce4ee; border-radius: 8px; background: #f4f7fb; color: #17253b; cursor: pointer; font: inherit; }
    button:focus-visible { outline: 2px solid #17253b; outline-offset: 2px; }
    .detail { border-top: 1px solid #e4eaf3; padding: 10px 14px; max-width: 420px; }
    .detail p, .detail ul { margin: 0 0 7px; }
    .detail ul:empty { display: none; }
    [hidden] { display: none !important; }
    @media (max-width: 420px) { .bar { gap: 7px; padding: 6px 7px; flex-wrap: wrap; } .scale { grid-template-columns: auto minmax(42px, 70px) auto; } }
  `;
  const panel = el('aside', 'panel');
  panel.setAttribute('aria-label', 'Wing Bar political leaning estimate');
  const bar = el('div', 'bar');
  const brand = el('span', 'brand', 'Wing Bar');
  const scale = el('div', 'scale');
  scale.setAttribute('aria-hidden', 'true');
  const track = el('div', 'track');
  const marker = el('div', 'marker');
  track.append(marker);
  scale.append(el('span', '', 'Left'), track, el('span', '', 'Right'));
  const status = el('span', 'status', 'Checking…');
  const info = el('button', '', 'i');
  info.type = 'button';
  info.title = 'How Wing Bar reads this page';
  info.setAttribute('aria-label', 'How Wing Bar reads this page');
  info.setAttribute('aria-controls', 'wb-details');
  info.setAttribute('aria-expanded', 'false');
  const close = el('button', '', '×');
  close.type = 'button';
  close.title = 'Hide Wing Bar on this page';
  close.setAttribute('aria-label', 'Hide Wing Bar on this page');
  const detail = el('div', 'detail');
  detail.id = 'wb-details';
  detail.hidden = true;
  const summary = el('p');
  const signals = el('ul');
  detail.append(summary, signals, el('p', '', 'A rough estimate from English policy language. It does not rate the author or site, check facts, or tell you whether the page is fair. Nothing is sent or stored.'));
  bar.append(brand, scale, status, info, close);
  panel.append(bar, detail);
  shadow.append(style, panel);
  root.append(host);
  info.addEventListener('click', () => {
    detail.hidden = !detail.hidden;
    info.setAttribute('aria-expanded', String(!detail.hidden));
  });
  function scan() {
    const main = document.querySelector('main, [role=main]') || document.body;
    if (!main) return;
    // Prefer a single article; on multi-article pages, sample the main region.
    const articles = main.querySelectorAll('article');
    const source = articles.length === 1 ? articles[0] : main;
    const excluded = 'nav, footer, aside, form, blockquote, [role=navigation], [role=complementary], [role=dialog], [contenteditable]:not([contenteditable=false]), [hidden], [aria-hidden=true]';
    let text = '';
    for (const node of source.querySelectorAll('p, h1, h2, h3, li')) {
      if (node.closest(excluded) || node.querySelector('p, li') || node.getClientRects().length === 0 || getComputedStyle(node).visibility !== 'visible') continue;
      text += `${node.innerText.slice(0, 50_000 - text.length)}\n`;
      if (text.length >= 50_000) break;
    }
    const result = globalThis.WingBar.analyse(text, root.lang);
    status.textContent = result.label;
    marker.hidden = result.score === null;
    marker.style.left = `${(result.score ?? 0) * 48 + 50}%`;
    summary.textContent = result.score === null ? 'No reliable reading from the page text.' : 'Policy positions that moved the bar:';
    signals.replaceChildren(...result.signals.map(signal => el('li', '', signal)));
  }
  let timer;
  const observer = new MutationObserver(() => {
    if (timer !== undefined) return;
    timer = setTimeout(() => { timer = undefined; scan(); }, 750);
  });
  close.addEventListener('click', () => {
    observer.disconnect();
    clearTimeout(timer);
    host.remove();
  });
  scan();
  observer.observe(document.body, { subtree: true, childList: true, characterData: true });
})();
