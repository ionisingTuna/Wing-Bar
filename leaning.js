/* Wing Bar: match apparent policy positions, not political topics or party names. */
(() => {
  'use strict';
  const cues = [
    [-1, 'Progressive taxation', /\b(?:raise|increase|hike)\s+(?:the\s+)?tax(?:es| rates)?\s+(?:on|for)\s+(?:the\s+)?(?:wealthy|rich|highest earners|top (?:one|1)\s*(?:%|percent))\b/],
    [-1, 'Wealth taxation', /\b(?:introduce|enact|impose|support)\s+(?:(?:a|an|the|new)\s+){0,2}(?:wealth|millionaire|billionaire)\s+tax\b/],
    [-1, 'Public healthcare', /\b(?:implement|adopt|support|introduce|guarantee|expand|fund)\s+(?:(?:a|the)\s+)?(?:universal (?:public )?health\s*care|single[- ]payer health\s*care|medicare for all)\b/],
    [-1, 'Labour protections', /\b(?:strengthen|expand|protect|guarantee|defend)\s+(?:the\s+)?(?:collective bargaining(?: rights)?|workers[’']? rights|union rights|labou?r protections)\b/],
    [-1, 'Minimum wage increases', /\b(?:raise|increase|support raising)\s+(?:the\s+|a\s+)?(?:federal |national )?minimum wage\b/],
    [-1, 'Public investment', /\b(?:expand|increase|protect|restore|fund|guarantee)\s+(?:the\s+)?(?:public housing|public social services|public welfare programmes?|public welfare programs?|social safety net|benefits for low-income families)\b/],
    [-1, 'Climate regulation', /\b(?:tighten|strengthen|enforce|impose|mandate|support)\s+(?:(?:a|the|stricter|tougher|new)\s+){0,2}(?:emissions limits|carbon taxes|carbon tax|emissions standards|climate regulations)\b/],
    [-1, 'Legal status for migrants', /\b(?:create|offer|provide|support)\s+(?:a\s+)?path(?:way)?\s+to citizenship\s+for\s+(?:undocumented|irregular)\b/],
    [-1, 'Reproductive rights', /\b(?:protect|guarantee|restore|expand|defend)\s+(?:the\s+)?(?:abortion rights|abortion access|access to abortion|reproductive freedom)\b/],
    [1, 'Tax cuts', /\b(?:cut|reduce|lower|slash)\s+(?:the\s+)?(?:corporate taxes|corporate tax rate|top income tax rate|estate tax|capital gains taxes)\b/],
    [1, 'Less business regulation', /\b(?:cut|roll back|scrap|reduce|remove|repeal|slash)\s+(?:the\s+)?(?:business regulations|corporate regulations|regulations on businesses|environmental regulations|emissions standards)\b/],
    [1, 'Privatisation', /\b(?:privati[sz]e|sell off)\s+(?:the\s+|our\s+)?(?:public (?:utilities|housing|services|hospitals|schools|health\s*care)|state-owned (?:utilities|enterprises)|national rail(?:ways)?)\b/],
    [1, 'Smaller welfare programmes', /\b(?:cut|slash|reduce|end|restrict)\s+(?:the\s+)?(?:welfare spending|welfare benefits|public assistance|social safety net)\b/],
    [1, 'Immigration restrictions', /\b(?:restrict|limit|reduce|curb|cut)\s+(?:legal |net )?immigration\b|\b(?:adopt|introduce|carry out|support|impose|expand)\s+(?:a\s+)?mass deportations?\b/],
    [1, 'Abortion restrictions', /\b(?:ban|restrict|criminali[sz]e)\s+(?:access to\s+)?abortion\b/],
    [1, 'Fewer gun restrictions', /\b(?:repeal|remove|relax|loosen|oppose)\s+(?:the\s+|existing\s+)?(?:gun control laws|gun restrictions|firearms regulations)\b/],
    [1, 'Weaker labour protections', /\b(?:repeal|weaken|end|abolish|restrict)\s+(?:the\s+)?(?:minimum wage|collective bargaining(?: rights)?|union rights|labou?r protections)\b/]
  ];
  const attributed = /\b(?:said|says|reported|according to|asked|told|called for|argue[ds]?|claimed?|propos(?:ed|es|als?)|announced|promised|pledged|campaigned|voted|quoted|wanted|will|would|could|plan(?:s|ned)? to|panelists?|debate[ds]?)\b/;
  const counter = /\b(?:not|never|oppose[ds]?|reject(?:s|ed)?|wrong to|against|refus(?:e|es|ed) to|(?:can|should|must|do|does|did|is|are|was|were|would|could|have|has)n['’]t)\b/;
  const stance = /\b(?:should|must|need(?:s)? to|ought to|let['’]s|we support|it is time to|we call on|we have to|(?:the|our) case for)\b/;
  function analyse(text, language = '') {
    const unknown = { label: 'Not enough evidence', score: null, signals: [] };
    if (language.trim() && !/^en(?:[-_]|$)/i.test(language.trim())) {
      return { ...unknown, label: 'English text only' };
    }
    const left = new Set();
    const right = new Set();
    for (const part of text.slice(0, 50_000).toLowerCase().split(/(?<=[.!?])\s+|\n+/)) {
      if (part.includes('?') || attributed.test(part) || !stance.test(part)) continue;
      // Ignore quoted material, so a position inside quotation marks isn't treated as the page's own.
      const sentence = part.replace(/“[^”]*”|"[^"]*"|‘[^’]*’|(?<!\w)'[^']+'(?!\w)/g, ' ');
      if (!stance.test(sentence) || counter.test(sentence)) continue;
      for (const [side, name, pattern] of cues) {
        if (pattern.test(sentence)) (side < 0 ? left : right).add(name);
      }
    }
    const total = left.size + right.size;
    if (total < 2) return unknown;
    const score = (right.size - left.size) / (total + 1);
    const label = Math.abs(score) < 0.24 ? 'Mixed signals' : score < 0 ? 'Leans left' : 'Leans right';
    return { label, score, signals: [...Array.from(left, x => `Left: ${x}`), ...Array.from(right, x => `Right: ${x}`)] };
  }
  if (typeof module === 'object' && module.exports) module.exports = { analyse };
  else globalThis.WingBar = Object.freeze({ analyse });
})();
