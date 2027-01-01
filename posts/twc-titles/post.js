'use strict';

/* The figures of post.html, and the random paper. The counts are in post-data.js. */

(() => {
  const { $, show, percent, clamp, range, quantity, number, line, path, text, drawing, grip } = Book;
  const { first, titles, keywords, counts, groups, ai, ris, irs, per, words, lengths, mine, sample, rev } = TWC;
  const last = first + titles.length - 1, of = name => counts[keywords.indexOf(name)];
  const share = (some, all = titles) => year => some[year - first] / all[year - first];
  const finer = x => (100 * x).toFixed(1) + '%', sum = all => all.reduce((a, b) => a + b), comma = n => n.toLocaleString('en-US');
  const make = (tag, name, ...inner) => { const el = document.createElement(tag); el.className = name; el.append(...inner); return el; };
  const set = (el, attributes) => { for (const name in attributes) el.setAttribute(name, attributes[name]); return el; };

  // Breaks a name into lines of at most `room` pixels, as wide as they are in bold, so that a name keeps its lines when it
  // takes the lead. A word too long for a line breaks after a hyphen.
  const ruler = document.createElement('canvas').getContext('2d');
  function wrap(name, room) {
    ruler.font = '700 16px "Computer Modern", Georgia, serif'; // .lead
    const fits = s => ruler.measureText(s.trimEnd()).width <= room, lines = [''];
    for (const piece of name.match(/\S+ ?/g).flatMap(word => fits(word) ? word : word.match(/[^-]+-?/g))) {
      if (fits(lines[lines.length - 1] + piece)) lines[lines.length - 1] += piece; else lines.push(piece);
    }
    return lines.filter(Boolean).map(s => s.trimEnd());
  }

  // A figure over the years, with a blue handle that picks one. body({ w, x0, X, now, years }) returns the height at which
  // the drawing ends and the drawing, which starts at 22.
  function chart(id, label, year, unit, body) {
    const n = year.max - year.min, axis = {};
    const figure = drawing(id, label, w => {
      const wide = w > 520, x0 = wide ? 196 : 132, x1 = w - (wide ? 74 : 56), X = i => x0 + i / n * (x1 - x0), now = year.value - year.min;
      const [end, inner] = body({ w, x0, x1, X, now, years: range(n + 1).map(i => year.min + i) }), y = end + 16;
      const every = range(n + 1).find(d => d && n % d === 0 && d / n * (x1 - x0) >= 52);
      Object.assign(axis, { x0, x1 });
      dial.at(X(now), y);
      return [y + 30, text(Math.min(x0, x1 - 7.8 * unit.length), 14, unit, 'start', 't') + text(w, 14, String(year.value), 'end') + inner + path(`M${X(now)} 22V${y}`, 'thin') + path(`M${x0} ${y}H${x1}`)
        + range(n / every + 1).map(i => path(`M${X(i * every)} ${y}v5`) + text(X(i * every), y + 25, String(year.min + i * every), 'middle')).join('')];
    });
    const dial = grip(figure.svg, {
      label: 'Year', value: () => [year.value, String(year.value)], keys: (dx, dy) => year.set(year.value + dx + dy),
      move: x => year.set(year.min + clamp((x - axis.x0) / (axis.x1 - axis.x0), 0, 1) * n)
    });
    year.watch(() => figure.redraw());
    document.fonts.ready.then(() => figure.redraw()); // the names were measured in another font
    return figure;
  }

  // Rows of hills. A row [name, share] is the share of the titles in every year. All rows have one scale, and the
  // highest hill is `tall` pixels high. The shares of the year are on the right, the largest in bold.
  function hills(id, label, year, rows, { tall, unit = 'share of titles', format = percent }) {
    return chart(id, label, year, unit, ({ w, x0, x1, X, now, years }) => {
      const all = rows().map(([name, share]) => [wrap(name, x0 - 10), years.map(share)]);
      const most = Math.max(...all.map(row => row[1][now])), k = tall / (Math.max(...all.flatMap(row => row[1])) || 1);
      let y = 22, out = '';
      for (const [name, v] of all) {
        const top = v[now] > most - 1e-9;
        y += Math.max(k * Math.max(...v), 20 * name.length) + 10;
        const hill = line(v.map((s, i) => [X(i), y - k * s]));
        out += `<path class="gap" d="${hill}V${y}H${x0}Z"/>` + path(`M${x0} ${y}H${x1}`, 'thin') + path(hill, top ? 'bold' : '')
          + name.map((s, i) => text(0, y - 20 * (name.length - 1 - i), s, 'start', top ? 'lead' : 't')).join('') + text(w, y, format(v[now]), 'end');
      }
      return [y, out];
    });
  }

  // Shares that add up to 100%, stacked from the top. A row is [name, share, kind of its band]. The names are beside the bands
  // of the first year, and the shares beside those of the year picked, the largest in bold.
  function stack(id, label, year, rows, { tall, unit }) {
    const top = 26, room = 22, swatch = y => `M1 ${(y - 12).toFixed(1)}h13v13h-13Z`; // the shade of a band, beside its name
    // The middles of the bands of year i, moved apart where a band is too thin for a line of text.
    const middles = (all, i) => {
      let sum = 0;
      const y = all.map(([, v]) => { sum += v[i]; return top + tall * (sum - v[i] / 2) + 6; });
      y.forEach((_, j) => { if (j) y[j] = Math.max(y[j], y[j - 1] + room); });
      for (let j = y.length - 1; j >= 0; j--) y[j] = Math.min(y[j], top + tall - (y.length - 1 - j) * room);
      return y;
    };
    return chart(id, label, year, unit, ({ w, x0, x1, X, now, years }) => {
      const all = rows.map(([name, share, kind]) => [name, years.map(share), kind]), most = Math.max(...all.map(row => row[1][now]));
      const names = middles(all, 0), shares = middles(all, now), above = years.map(() => 0);
      let out = '';
      all.forEach(([name, v, kind], j) => {
        const lead = v[now] > most - 1e-9 ? 'lead' : '', edge = () => above.map((s, i) => [X(i), top + tall * s]), upper = edge();
        v.forEach((s, i) => { above[i] += s; });
        const lower = edge();
        out += `<path class="${kind}" d="${line([...upper, ...lower.reverse()])}Z"/>` + (j ? path(line(upper)) : '')
          + `<path class="${kind}" d="${swatch(names[j])}"/>` + path(swatch(names[j]), 'thin') + text(21, names[j], name, 'start', lead || 't') + text(w, shares[j], percent(v[now]), 'end');
      });
      return [top + tall, out + path(`M${x0} ${top}H${x1}V${top + tall}H${x0}Z`, 'thin') + text(x0 - 8, top + 6, '100%', 'end') + text(x0 - 8, top + tall + 5, '0%', 'end')];
    });
  }

  /* ---------- the most common keyword of each year ---------- */

  const ERAS = [['CDMA', 'CDMA / spread spectrum'], ['fading', 'Fading / multipath channels'], ['relaying', 'Relaying / cooperative'], ['massive MIMO', 'Massive MIMO'], ['mmWave', 'mmWave'], ['RIS', 'RIS / IRS'], ['ISAC', 'ISAC / joint radar-comms'], ['movable antenna', 'Movable / fluid / pinching antenna']]
    .map(([name, keyword]) => [name, share(of(keyword))]);
  const era = quantity(2011, { min: first, max: last });
  number('era', era, { label: 'Year', px: 12, stops: [2003, 2007, 2011, 2018, 2021, 2024] });
  era.watch(year => {
    const [name, lead] = ERAS.reduce((a, b) => b[1](year) > a[1](year) ? b : a);
    show('leader', name);
    show('led', percent(lead(year)));
  });
  hills('fig-eras', 'The share of the titles with each of eight keywords, for every year from 2002 to 2026', era, () => ERAS, { tall: 84 });

  /* ---------- AI ---------- */

  const DEEP = share(of('Deep learning / neural networks')), REINFORCED = share(of('Reinforcement learning')), FEDERATED = share(of('Federated / distributed learning'));
  const learned = quantity(2025, { min: 2016, max: last });
  number('learned', learned, { label: 'Year', px: 24, stops: [2016, 2019, 2022, 2025] });
  learned.watch(year => { for (const [id, part] of [['ai', share(ai)], ['deep', DEEP], ['reinforced', REINFORCED], ['federated', FEDERATED]]) show(id, percent(part(year))); });
  hills('fig-ai', 'The share of the titles that name AI, and each of five kinds of it, for every year from 2016 to 2026', learned, () => [['AI of any kind', share(ai)], ['deep learning', DEEP],
    ['reinforcement learning', REINFORCED], ['federated learning', FEDERATED], ['generative AI', share(of('Generative AI / diffusion'))], ['foundation models', share(of('Large / foundation models'))]], { tall: 104 });

  /* ---------- RIS or IRS ---------- */

  const surfaces = of('RIS / IRS'), rest = surfaces.map((all, i) => all - ris[i] - irs[i]), named = quantity(2021, { min: 2019, max: last });
  number('named', named, { label: 'Year', px: 30 });
  named.watch(year => { show('ris', percent(share(ris, surfaces)(year))); show('irs', percent(share(irs, surfaces)(year))); });
  stack('fig-names', 'The titles on these surfaces, divided into those that say IRS, RIS, or something else, for every year from 2019 to 2026', named,
    [['IRS', share(irs, surfaces), 'dark'], ['other names', share(rest, surfaces), 'none'], ['RIS', share(ris, surfaces), 'gap']], { tall: 190, unit: 'share of these titles' });

  /* ---------- keywords per paper, and words per title ---------- */

  const found = titles.map((_, i) => sum(counts.map(row => row[i]))), crowd = quantity(2025, { min: first, max: last });
  number('crowd', crowd, { label: 'Year', px: 12, stops: [2002, 2008, 2014, 2020, 2025] });
  crowd.watch(year => show('mean', share(found)(year).toFixed(1)));
  stack('fig-per', 'The titles divided by how many keywords they have, from none to four or more, for every year from 2002 to 2026', crowd,
    ['none', 'one', 'two', 'three', 'more'].map((name, i) => [name, share(per[i]), ['none', 'gap', 'mid', 'dark', 'deep'][i]]), { tall: 190, unit: 'share of titles, by keywords' });

  // The same year as above, so that the two figures move together.
  number('sized', crowd, { label: 'Year', px: 12, stops: [2002, 2008, 2014, 2020, 2025] });
  crowd.watch(year => show('length', share(words)(year).toFixed(1)));
  stack('fig-length', 'The titles divided by how many words they have, from up to 7 to more than 13, for every year from 2002 to 2026', crowd,
    ['up to 7', '8 to 10', '11 to 13', 'more'].map((name, i) => [name, share(lengths[i]), ['gap', 'mid', 'dark', 'deep'][i]]), { tall: 190, unit: 'share of titles, by words' });

  /* ---------- any keyword ---------- */

  // A blue word that opens a list, set like an index: groups [name, [[value, entry, titles], …]]. The word is the chosen
  // entry, at first the one in the page. It takes the keys of a menu in a form: arrows, Page Up, Page Down, Home, End,
  // Enter, Space, Escape, Tab, and letters, which find the start of an entry or of a word in it.
  function choice(id, label, groups, change) {
    const place = $(id), word = make('span', '', place.textContent), button = make('button', '', word), list = make('span', 'list'), options = [];
    for (const [name, entries] of groups) {
      const group = make('span', 'group');
      if (name) set(group, { role: 'group', 'aria-label': name }).append(set(make('span', 'kind', name), { 'aria-hidden': true }));
      for (const [value, entry, titles] of entries) {
        const el = make('span', 'entry', make('span', '', entry), make('span', 'e', comma(titles)));
        group.append(set(el, { id: `${id}-${options.length}`, role: 'option', 'aria-selected': false, 'aria-label': `${entry}, ${comma(titles)} titles` }));
        options.push({ value, entry, el });
      }
      list.append(group);
    }
    let chosen = options.findIndex(option => option.entry === word.textContent), at = chosen, typed = '', pause = 0, width = 0;
    const self = { value: options[chosen].value }, which = e => options.findIndex(option => option.el === e.target.closest('.entry'));
    options[chosen].el.setAttribute('aria-selected', true);
    set(button, { type: 'button', role: 'combobox', 'aria-label': label, 'aria-haspopup': 'listbox', 'aria-expanded': false, 'aria-controls': `${id}-list` });
    set(list, { id: `${id}-list`, role: 'listbox', 'aria-label': label, tabindex: -1, hidden: '' });
    place.className = 'pick';
    place.replaceChildren(button, list);

    // Points at an entry. The list follows, and keeps the name of the group in sight.
    function go(i, follow = true) {
      options[at].el.classList.remove('is-at');
      at = clamp(i, 0, options.length - 1);
      const { el } = options[at], kind = el.parentNode.querySelector('.kind');
      el.classList.add('is-at');
      button.setAttribute('aria-activedescendant', el.id);
      if (follow) list.scrollTop = clamp(list.scrollTop, el.offsetTop + el.offsetHeight - list.clientHeight, el.offsetTop - (kind ? kind.offsetHeight : 10));
    }
    const jump = i => { go(i); list.scrollTop = options[at].el.offsetTop - list.clientHeight / 2; };
    // The list opens under the word, or over it if there is little room, and stays within the column of the text.
    function open() {
      const box = place.getBoundingClientRect(), column = place.closest('.text').getBoundingClientRect(), wide = Math.min(400, column.width);
      const under = innerHeight - box.bottom - 20, over = box.top - 20, down = under > 260 || under > over;
      Object.assign(list.style, { width: `${wide}px`, left: `${clamp(box.left, column.left, column.right - wide) - box.left}px`, maxHeight: `${clamp(down ? under : over, 150, 430)}px`,
        top: down ? 'calc(100% + 7px)' : 'auto', bottom: down ? 'auto' : 'calc(100% + 7px)' });
      list.hidden = false;
      width = innerWidth;
      button.setAttribute('aria-expanded', true);
      button.focus({ preventScroll: true });
      jump(chosen);
    }
    function shut() {
      list.hidden = true;
      typed = '';
      button.setAttribute('aria-expanded', false);
      button.removeAttribute('aria-activedescendant');
    }
    function take(i) {
      shut();
      if (i === chosen) return;
      options[chosen].el.setAttribute('aria-selected', false);
      options[i].el.setAttribute('aria-selected', true);
      chosen = i;
      word.textContent = options[i].entry;
      self.value = options[i].value;
      change();
    }
    function find(letter) {
      if (list.hidden) open();
      clearTimeout(pause);
      pause = setTimeout(() => { typed = ''; }, 900);
      typed += letter;
      const some = typed.replace(/[^a-z0-9 ]/g, '\\$&'), from = at + (typed.length < 2), order = range(options.length).map(i => (from + i) % options.length);
      const starting = before => order.find(i => new RegExp(before + some).test(options[i].entry.toLowerCase()));
      jump(starting('^') ?? starting('[^a-z0-9]') ?? at);
    }

    button.addEventListener('click', () => list.hidden ? open() : shut());
    button.addEventListener('keydown', e => {
      const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10, Home: -1e9, End: 1e9 }[e.key], closed = list.hidden;
      if (e.ctrlKey || e.metaKey) return;
      if (e.key === 'Tab') { if (!closed) take(at); return; }
      if (step) closed ? open() : go(at + step);
      else if (e.key === 'Enter' || e.key === ' ' && !typed) closed ? open() : take(at);
      else if (e.key === 'Escape' && !closed) shut();
      else if (e.key.length === 1) find(e.key.toLowerCase());
      else return;
      e.preventDefault();
    });
    button.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); }); // no second click from the space bar
    list.addEventListener('mousedown', e => e.preventDefault()); // the word keeps the focus
    list.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY) && which(e) >= 0) go(which(e), false); });
    list.addEventListener('click', e => { if (which(e) >= 0) take(which(e)); });
    place.addEventListener('focusout', () => { if (!list.hidden) shut(); });
    document.addEventListener('pointerdown', e => { if (!list.hidden && !place.contains(e.target)) shut(); });
    addEventListener('resize', () => { if (!list.hidden && innerWidth !== width) shut(); });
    return self;
  }
  const keyword = choice('keyword', 'Keyword', groups.map(([name, , ks]) => [name, ks.map(k => [k, keywords[k], sum(counts[k])])]), look);
  const when = quantity(first, { min: first, max: last }), chosen = () => share(counts[keyword.value]);
  const own = hills('fig-keyword', 'The share of the titles with the chosen keyword, for every year from 2002 to 2026', when, () => [[keywords[keyword.value], chosen()]], { tall: 110, format: finer });
  function look() {
    const all = sum(counts[keyword.value]), best = all ? range(titles.length).map(i => first + i).reduce((a, b) => chosen()(b) > chosen()(a) ? b : a) : last;
    $('found').hidden = !all;
    $('none').hidden = all > 0; // agentic AI
    show('many', comma(all));
    show('best', best);
    show('peak', finer(chosen()(best)));
    when.set(best);
    own.redraw();
  }
  look();

  /* ---------- a random paper ---------- */

  // A paper is [year, [[given, family], …], title, volume, issue, month, pages, link, keywords, [[keyword, start, end], …]].
  const isMine = paper => paper[1].some(([given, family]) => given === 'Heedong' && family === 'Do');
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const short = month => month === 'May' ? month : month.slice(0, 3) + '.';
  const listed = names => names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
  const initials = given => given.replace(/\([^)]*\)/g, ' ').replace(/\./g, '. ').split(/\s+/)
    .map(name => name.split('-').filter(part => /^\p{L}/u.test(part)).map(part => part[0].toUpperCase() + '.').join('-')).filter(Boolean).join(' ');
  const whole = names => names.flatMap((name, i) => [i ? [names.length > 2 ? ', ' : ' ', i === names.length - 1 ? 'and ' : ''].join('') : '', make('span', 'nb', name)]);

  // The title in pieces, with the counted words shaded.
  function shaded(title, spans) {
    const on = range(title.length).map(i => spans.some(([, from, to]) => i >= from && i < to)), pieces = [];
    for (let i = 0, j; i < title.length; i = j) {
      for (j = i; j < title.length && on[j] === on[i]; j++);
      pieces.push(on[i] ? make('mark', '', title.slice(i, j)) : title.slice(i, j));
    }
    return pieces;
  }
  function typeset(paper) {
    const [year, authors, title, volume, issue, month, pages, link, ks, spans] = paper, a = make('a', '', title);
    const numbers = [volume && `vol.\u00a0${volume}`, issue && `no.\u00a0${issue}`], by = authors.map(([given, family]) => `${initials(given)} ${family}`.trim());
    a.href = link;
    $('sheet').className = 'sheet';
    $('sheet').replaceChildren(
      make('div', 'journal', make('span', '', ['IEEE Transactions on Wireless Communications', ...numbers, month ? `${MONTHS[month - 1]}\u00a0${year}` : year].filter(Boolean).join(', ')), make('span', '', pages.split('–')[0])),
      make('div', 'title', ...shaded(title, spans)), make('div', 'by', ...whole(authors.map(name => name.join(' ').trim()))));
    $('reference').replaceChildren(by.length ? `${listed(by)}, “` : '“', a, /[?!]$/.test(title) ? '” ' : ',” ',
      ['IEEE Trans. Wireless Commun.', ...numbers, pages && `${pages.includes('–') ? 'pp.' : 'p.'}\u00a0${pages}`, month ? `${short(MONTHS[month - 1])}\u00a0${year}` : year].filter(Boolean).join(', '));
    const place = k => Math.min(...spans.filter(([of]) => of === k).map(([, from]) => from)); // in the title
    show('under', ks.length ? `counted under ${listed([...ks].sort((a, b) => place(a) - place(b)).map(k => keywords[k]))}` : 'no keyword in this title');
  }

  // All papers load with the first draw. Another paper is never the one on the page.
  let shown = sample, papers = null;
  const load = () => papers ??= fetch(`post-titles.json?v=${rev}`).then(answer => answer.ok ? answer.json() : Promise.reject(new Error(answer.status))).then(all => all.titles).catch(e => { papers = null; throw e; });
  const about = ks => paper => paper[8].some(k => ks.includes(k));
  const scope = choice('scope', 'Papers to draw from', [['', [[() => true, 'all titles', sum(titles)], [isMine, 'my papers', mine]]],
    ...groups.map(([name, any, ks, n]) => [name, [[about(ks), any, n], ...ks.filter(k => sum(counts[k])).map(k => [about([k]), keywords[k], sum(counts[k])])]])], draw);
  async function draw() {
    try {
      const some = (await load()).filter(scope.value).filter(paper => paper[7] !== shown[7]);
      shown = some[Math.floor(Math.random() * some.length)];
      still();
      typeset(shown);
      if (isMine(shown)) celebrate();
    } catch (e) { show('under', 'The titles did not load. Please try again.'); }
  }
  $('another').addEventListener('click', draw);
  typeset(sample);

  /* ---------- one of my own ---------- */

  let still = () => {}; // stops the confetti
  function celebrate() {
    const sheet = $('sheet');
    sheet.classList.add('is-mine');
    sheet.append(make('div', 'stamp', 'One of mine!'));
    confetti(sheet);
  }

  // Scraps of paper, black, gray, and white, thrown up from both sides of the sheet. Under reduced motion they lie on it and fade.
  function confetti(sheet) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, box = sheet.getBoundingClientRect(), canvas = make('canvas', calm ? 'confetti lying' : 'confetti'), brush = canvas.getContext('2d');
    const [w, h] = calm ? [box.width + 26, box.height + 26] : [document.documentElement.clientWidth, innerHeight], dense = Math.min(2, devicePixelRatio || 1), from = (a, b) => a + (b - a) * Math.random();
    let frame = 0;
    const timer = setTimeout(() => still(), calm ? 2800 : 3400); // a hidden page has no frames
    still = () => { clearTimeout(timer); cancelAnimationFrame(frame); canvas.remove(); still = () => {}; };
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas, { width: w * dense, height: h * dense });
    (calm ? sheet : document.body).append(canvas);
    const scrap = (x, y, turn, flat, wide, high, color) => {
      brush.save();
      brush.translate(x, y); brush.rotate(turn); brush.scale(1, flat);
      brush.fillStyle = color; brush.fillRect(-wide / 2, -high / 2, wide, high);
      brush.lineWidth = 1; brush.strokeRect(-wide / 2, -high / 2, wide, high);
      brush.restore();
    };
    const color = i => ['#000', '#e3e3e3', '#fff'][i % 3];
    brush.scale(dense, dense);
    if (calm) {
      for (let i = 0; i < 60; i++) scrap(from(6, w - 6), from(6, h - 6), from(0, 6.3), 1, from(7, 11), from(4, 7), color(i));
      canvas.animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: 2600, fill: 'forwards' });
      return;
    }
    const y0 = clamp((box.top + box.bottom) / 2, .2 * h, .9 * h), reach = Math.min(1, w / 700);
    const scraps = range(w < 640 ? 80 : 130).map(i => ({ x: i % 2 ? box.right : box.left, y: y0, vx: (i % 2 ? -1 : 1) * from(40, 620) * reach, vy: -from(420, 1000), turn: from(0, 6.3), spin: from(-9, 9), flip: from(0, 6.3), wide: from(6, 11), high: from(4, 8), life: from(1.9, 3), color: color(i >> 1) }));
    let begin = null, before = null;
    frame = requestAnimationFrame(function tick(now) {
      begin ??= now;
      const t = (now - begin) / 1000, dt = Math.min(.04, (now - (before ?? now)) / 1000);
      before = now;
      brush.clearRect(0, 0, w, h);
      let left = false;
      for (const s of scraps) {
        if (t > s.life || s.y > h + 20) continue;
        left = true;
        s.vx *= 1 - 1.1 * dt; s.vy = Math.min(300, s.vy + 1250 * dt); // drag, and gravity up to the speed of a flutter
        s.x += s.vx * dt; s.y += s.vy * dt; s.turn += s.spin * dt; s.flip += 8 * dt;
        brush.globalAlpha = Math.min(1, 2 * (s.life - t));
        scrap(s.x, s.y, s.turn, Math.cos(s.flip), s.wide, s.high, s.color);
      }
      if (left) frame = requestAnimationFrame(tick); else still();
    });
  }
})();
