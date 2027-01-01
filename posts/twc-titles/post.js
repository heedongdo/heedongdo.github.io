'use strict';

/* The figures of post.html: four charts over the years, and a map of the keywords with one paper of each. The counts are in
   post-data.js, and all papers in post-titles.json. */

(() => {
  const { $, show, percent, clamp, range, quantity, number, line, path, text, drawing, grip } = Book;
  const { first, titles, keywords, counts, groups, ai, ris, irs, teams, authors, mine, sample, rev } = TWC;
  const last = first + titles.length - 1, of = name => counts[keywords.indexOf(name)];
  const share = (some, all = titles) => year => some[year - first] / all[year - first];
  const finer = x => (100 * x).toFixed(1) + '%', sum = all => all.reduce((a, b) => a + b), comma = n => n.toLocaleString('en-US');
  const make = (tag, name, ...inner) => { const el = document.createElement(tag); el.className = name; el.append(...inner); return el; };
  const set = (el, attributes) => { for (const name in attributes) el.setAttribute(name, attributes[name]); return el; };

  // Breaks a name into lines of at most `room` pixels: as few as possible, then rather after a slash or before a parenthesis
  // than between other words, and after a hyphen only if need be, then of like width. A number after the name is marked by "_",
  // and stays with the last word if it can. Names are measured in bold, so that they keep their lines when they take the lead.
  const BOLD = '700 16px "Computer Modern", Georgia, serif', ruler = document.createElement('canvas').getContext('2d'), known = new Map();
  document.fonts.ready.then(() => known.clear()); // measured in another font
  function extent(s, font) {
    if (!known.has(font + s)) { ruler.font = s[0] === '_' ? '17px Euler, Concrete, Georgia, serif' : font; known.set(font + s, ruler.measureText(s.replace('_', '')).width); }
    return known.get(font + s);
  }
  function wrap(name, room, font = BOLD, number = '') {
    const bits = (number ? `${name} _${number}` : name).match(/[^\s-]*-(?=\S)|\S+(?: [/&])? ?/g), n = bits.length, best = { [n]: [0, []] };
    const price = j => {
      const before = bits[j - 1], [open, shut] = ['(', ')'].map(c => bits.slice(0, j).join('').split(c).length);
      return j === n ? 0 : bits[j][0] === '_' || before.endsWith('-') ? 30 : open === shut && (/[/&] $/.test(before) || bits[j][0] === '(') ? 0 : 10;
    };
    for (let i = n - 1; i >= 0; i--) for (let j = i + 1, across = 0; j <= n; j++) {
      across += extent(bits[j - 1], font);
      const free = room - across + (bits[j - 1].endsWith(' ') ? extent(' ', font) : 0), cost = 1e4 + price(j) + 10 * (free / room) ** 2 + best[j][0];
      if (free < 0 && j > i + 1) break;
      if (!best[i] || cost < best[i][0]) best[i] = [cost, [bits.slice(i, j).join('').trimEnd(), ...best[j][1]]];
    }
    return best[0][1];
  }

  // A figure over the years, with a blue handle that picks one. body({ w, x0, X, now, years }) returns the height at which
  // the drawing ends, the drawing, which starts at 22, and what lies over the line of the year. `sides` are the margins.
  function chart(id, label, year, unit, body, sides = wide => wide ? [196, 74] : [132, 56]) {
    const n = year.max - year.min, axis = {};
    const figure = drawing(id, label, w => {
      const [x0, right] = sides(w > 520), x1 = w - right, X = i => x0 + i / n * (x1 - x0), now = year.value - year.min;
      const [end, inner, over = ''] = body({ w, x0, x1, X, now, years: range(n + 1).map(i => year.min + i) }), y = end + 16;
      const every = range(n + 1).find(d => d && n % d === 0 && d / n * (x1 - x0) >= 52);
      Object.assign(axis, { x0, x1 });
      dial.at(X(now), y);
      return [y + 30, text(clamp(x1 - 7.8 * unit.length, 0, x0), 14, unit, 'start', 't') + text(w, 14, String(year.value), 'end') + inner + path(`M${X(now)} 22V${y}`, 'thin') + over + path(`M${x0} ${y}H${x1}`)
        + range(n / every + 1).map(i => path(`M${X(i * every)} ${y}v5`) + text(X(i * every), y + 25, String(year.min + i * every), 'middle')).join('')];
    });
    const dial = grip(figure.svg, {
      label: 'Year', value: () => [year.value, String(year.value)], keys: (dx, dy) => year.set(year.value + dx + dy),
      move: x => year.set(year.min + clamp((x - axis.x0) / (axis.x1 - axis.x0), 0, 1) * n)
    });
    year.watch(() => figure.redraw());
    document.fonts.ready.then(() => figure.redraw()); // the names were measured in another font
  }

  // Rows of hills. A row [name, share] is the share of the titles in every year. All rows have one scale, and the
  // highest hill is `tall` pixels high. The shares of the year are on the right, the largest in bold.
  function hills(id, label, year, rows, tall) {
    chart(id, label, year, 'share of titles', ({ w, x0, x1, X, now, years }) => {
      const all = rows.map(([name, share]) => [wrap(name, x0 - 10), years.map(share)]);
      const most = Math.max(...all.map(row => row[1][now])), k = tall / Math.max(...all.flatMap(row => row[1]));
      let y = 22, out = '';
      for (const [name, v] of all) {
        const top = v[now] > most - 1e-9;
        y += Math.max(k * Math.max(...v), 20 * name.length) + 10;
        const hill = line(v.map((s, i) => [X(i), y - k * s]));
        out += `<path class="gap" d="${hill}V${y}H${x0}Z"/>` + path(`M${x0} ${y}H${x1}`, 'thin') + path(hill, top ? 'bold' : '')
          + name.map((s, i) => text(0, y - 20 * (name.length - 1 - i), s, 'start', top ? 'lead' : 't')).join('') + text(w, y, percent(v[now]), 'end');
      }
      return [y, out];
    });
  }

  // Shares that add up to 100%, stacked from the top. A row is [name, share, kind of its band]. A name is on its band, where that
  // is thickest, if it fits. The shares of the year picked are on the right, with the names, the largest in bold.
  function stack(id, label, year, unit, rows, tall) {
    const top = 26, room = 22;
    // The middles of the bands in the year picked, moved apart where a band is too thin for a line of text.
    const middles = all => {
      let sum = 0;
      const y = all.map(([, v]) => { sum += v[year.value - year.min]; return top + tall * (sum - v[year.value - year.min] / 2) + 6; });
      y.forEach((_, j) => { if (j) y[j] = Math.max(y[j], y[j - 1] + room); });
      for (let j = y.length - 1; j >= 0; j--) y[j] = Math.min(y[j], top + tall - (y.length - 1 - j) * room);
      return y;
    };
    // The place on a band, between two edges, that leaves most room over and under a text of width `long`: [room, x, y].
    const widest = (upper, lower, long) => {
      const at = (edge, x) => { const i = clamp(edge.findIndex(p => p[0] >= x), 1, edge.length - 1), [[a, u], [b, v]] = [edge[i - 1], edge[i]]; return u + (v - u) * (x - a) / (b - a); };
      const from = upper[0][0] + long / 2 + 7, steps = Math.floor((upper[upper.length - 1][0] - long / 2 - 7 - from) / 3);
      return range(Math.max(0, steps + 1)).map(i => {
        const x = from + 3 * i, over = range(5).map(j => x + long * (j / 4 - .5)), low = Math.max(...over.map(x => at(upper, x))), high = Math.min(...over.map(x => at(lower, x)));
        return [high - low, x, (low + high) / 2];
      }).reduce((a, b) => b[0] > a[0] + .01 ? b : a, [0]);
    };
    chart(id, label, year, unit, ({ w, x0, x1, X, now, years }) => {
      const all = rows.map(([name, share, kind]) => [name, years.map(share), kind]), most = Math.max(...all.map(row => row[1][now]));
      const shares = middles(all), above = years.map(() => 0);
      let out = '', over = '';
      all.forEach(([name, v, kind], j) => {
        const edge = () => above.map((s, i) => [X(i), top + tall * s]), upper = edge();
        v.forEach((s, i) => { above[i] += s; });
        const lower = edge(), [free, x, y] = widest(upper, lower, extent(name, BOLD));
        out += `<path class="${kind}" d="${line([...upper, ...lower.slice().reverse()])}Z"/>` + (j ? path(line(upper)) : '') + text(w, shares[j], percent(v[now]), 'end') + text(w - 42, shares[j], name, 'end', v[now] > most - 1e-9 ? 'lead' : 't');
        if (free >= 18) over += `<g class="on ${kind}">${text(x, y + 5.5, name, 'middle', 't')}</g>`;
      });
      return [top + tall, out + path(`M${x0} ${top}H${x1}V${top + tall}H${x0}Z`, 'thin') + text(x0 - 8, top + 6, '100%', 'end') + text(x0 - 8, top + tall + 5, '0%', 'end'), over];
    }, () => [46, 92]);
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
  hills('fig-eras', 'The share of the titles with each of eight keywords, for every year from 2002 to 2026', era, ERAS, 84);

  /* ---------- AI ---------- */

  const DEEP = share(of('Deep learning / neural networks')), REINFORCED = share(of('Reinforcement learning')), FEDERATED = share(of('Federated / distributed learning'));
  const learned = quantity(2025, { min: 2016, max: last });
  number('learned', learned, { label: 'Year', px: 24, stops: [2016, 2019, 2022, 2025] });
  learned.watch(year => { for (const [id, part] of [['ai', share(ai)], ['deep', DEEP], ['reinforced', REINFORCED], ['federated', FEDERATED]]) show(id, percent(part(year))); });
  hills('fig-ai', 'The share of the titles that name AI, and each of five kinds of it, for every year from 2016 to 2026', learned, [['AI of any kind', share(ai)], ['deep learning', DEEP],
    ['reinforcement learning', REINFORCED], ['federated learning', FEDERATED], ['generative AI', share(of('Generative AI / diffusion'))], ['foundation models', share(of('Large / foundation models'))]], 104);

  /* ---------- RIS or IRS ---------- */

  const surfaces = of('RIS / IRS'), rest = surfaces.map((all, i) => all - ris[i] - irs[i]), named = quantity(2021, { min: 2019, max: last });
  number('named', named, { label: 'Year', px: 30 });
  named.watch(year => { show('ris', percent(share(ris, surfaces)(year))); show('irs', percent(share(irs, surfaces)(year))); });
  stack('fig-names', 'The titles on these surfaces, divided into those that say IRS, RIS, or something else, for every year from 2019 to 2026', named, 'share of these titles',
    [['IRS', share(irs, surfaces), 'dark'], ['other', share(rest, surfaces), 'none'], ['RIS', share(ris, surfaces), 'gap']], 190);

  /* ---------- the number of authors ---------- */

  const joined = quantity(last, { min: first, max: last }), TEAMS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'].map((name, i) => [name, share(teams[i]), `tint${i}`]);
  number('joined', joined, { label: 'Year', px: 12, stops: [2002, 2008, 2014, 2020, 2026] });
  joined.watch(year => { show('average', share(authors)(year).toFixed(1)); show('large', percent(sum(TEAMS.slice(5).map(([, part]) => part(year))))); });
  stack('fig-authors', 'The papers, divided by their number of authors, for every year from 2002 to 2026', joined, 'papers by number of authors', TEAMS, 280);

  /* ---------- the map ---------- */

  // What can stand in the middle: all titles, my papers, a group, or a keyword. Each has a name, its titles in every year, the
  // places above it, its branches as [place, titles], and a test for its papers.
  const isMine = paper => paper[1].some(([given, family]) => given === 'Heedong' && family === 'Do');
  const places = {
    all: { name: 'All titles', row: titles, up: [], has: () => true, around: [...groups.map(([, , row], i) => ['g' + i, sum(row)]).sort((a, b) => b[1] - a[1]), ['mine', sum(mine)]] },
    mine: { name: 'My papers', row: mine, up: ['all'], has: isMine, around: [] }
  };
  groups.forEach(([name, ks, row], i) => {
    places['g' + i] = { name, row, up: ['all'], has: paper => paper[8].some(k => ks.includes(k)), around: ks.map(k => ['k' + k, sum(counts[k])]) };
    for (const k of ks) places['k' + k] = { name: keywords[k], row: counts[k], up: ['all', 'g' + i], has: paper => paper[8].includes(k), around: [] };
  });
  // A keyword has no branches, and my papers have none. With one of them in the middle, the list that it was picked from stays.
  const home = key => places[key].around.length ? key : places[key].up.at(-1);

  const HALF = 136, HIGH = 214, TALL = 66, LINE = 19, PLAIN = '16px Concrete, Rockwell, Georgia, serif', NAME = BOLD.replace('16', '18'); // of the box (a name can have two lines), its hill, and the labels
  const when = quantity(last, { min: first, max: last }), whole = key => key === 'all' || key === 'mine'; // these two are counted, the others are shares
  const values = key => places[key].row.map((n, i) => whole(key) ? n : n / titles[i]), noun = n => `title${n === 1 ? '' : 's'}`;
  let at = 'all', box = null, tallest = {};

  // The branches on the left and on the right, each as [place, titles, lines of its label], and the height of one side.
  const sides = (key, room) => [0, 1].map(side => places[key].around.filter((_, i) => i % 2 === side).map(([to, n]) => [to, n, wrap(places[to].name, room, PLAIN, comma(n))]));
  const height = (rows, gap) => rows.reduce((h, row) => h + LINE * row[2].length, 0) + gap * Math.max(0, rows.length - 1);

  // A blue circle with its label, to the left (-1) or to the right (1). The label of the place in the middle is shaded.
  function button(to, x, y, side, lines, says, room, gap = 6) {
    const top = y - LINE * lines.length / 2, wide = room + 22, here = to === at;
    return `<g class="go${here ? ' is-here' : ''}" role="button" tabindex="0" data-to="${to}" aria-label="${says}"${here ? ' aria-current="true"' : ''}><rect class="hit" x="${(side < 0 ? x + 10 - wide : x - 10).toFixed(1)}" y="${(top - gap / 2).toFixed(1)}" width="${wide.toFixed(1)}" height="${(LINE * lines.length + gap).toFixed(1)}"/>`
      + `<circle class="knob" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6"/>` + lines.map((s, i) => {
        const [words, number] = s.split('_'), long = extent(words, PLAIN) + (number ? extent('_' + number, PLAIN) : 0);
        return (here ? `<rect class="gap" x="${(x + 12 * side - (side < 0 ? long : 0) - 4).toFixed(1)}" y="${(top + LINE * i).toFixed(1)}" width="${(long + 8).toFixed(1)}" height="${LINE}"/>` : '')
          + text(x + 12 * side, top + LINE * i + 14.5, words + (number ? `${words && ' '}<tspan class="m">${number}</tspan>` : ''), side < 0 ? 'end' : 'start', 't');
      }).join('') + '</g>';
  }

  // The branches leave the box on both sides, or on a phone the line under it. Their width is their share of the titles in the
  // middle. If a name from the list is in the middle, there are none, since the others are not its parts, and a thin line leads
  // to the name. Nothing else in the list moves. A wide map is as high as its highest view, so that the paper stays in place.
  const map = drawing('fig-map', '', w => {
    const { name, row, up } = places[at], list = home(at), { around } = places[list], n = sum(row);
    const wide = w > 650, cx = w / 2, reach = wide ? 54 : 13, room = cx - reach - 14 - (wide ? HALF : 0), both = sides(list, room);
    if (wide) tallest[room] ??= Math.max(...Object.keys(places).flatMap(key => sides(key, room).map(rows => height(rows, 9))));
    const spare = tallest[room] - Math.max(...both.map(rows => height(rows, 0))), gap = wide ? clamp(spare / Math.max(1, Math.ceil(around.length / 2) - 1), 9, 26) : 13;
    const H = wide ? tallest[room] : Math.max(...both.map(rows => height(rows, gap))), way = 22 * places[list].up.length + 22; // to the places above, with room for one more
    const top = wide ? Math.max((H - HIGH) / 2, way + 12) : way + 20, end = top + HIGH, foot = (wide ? H : end + 14 + H) + 34;
    const names = wrap(name, 2 * HALF - 20, NAME), y0 = top + 45 - 10.5 * names.length, stem = wide ? cx : cx - HALF + 12; // on a phone at the left, where the longest name has room
    let limbs = '', labels = '', low = n ? foot : end; // where the line under the box ends: at the paper, if there is one
    both.forEach((rows, right) => {
      const s = right ? 1 : -1, tip = cx + s * (reach + (wide ? HALF : 0)), mid = top + HIGH / 2;
      let y = wide ? (H - height(rows, gap)) / 2 : end + 14;
      for (const [to, m, lines] of rows) {
        const h = LINE * lines.length, v = y + h / 2, [x0, x1, x2] = [HALF, HALF + 34, HALF + reach - 36].map(x => cx + s * x);
        const d = wide ? `M${x0} ${mid}C${x1} ${mid} ${x2} ${v} ${tip} ${v}` : `M${cx} ${list === at ? end + 'V' : ''}${v - 12}Q${cx} ${v} ${tip} ${v}`;
        if (list === at) limbs += `<path class="limb" pathLength="1" style="stroke-width:${Math.max(.8, 30 * m / n).toFixed(1)}" d="${d}"/>`;
        else if (to === at) { limbs += `<path class="thin link" pathLength="1" d="${d}"/>`; if (!wide) low = Math.max(low, v - 12); }
        labels += button(to, tip, v, s, lines, `${places[to].name}, ${comma(m)} ${noun(m)}`, room, gap);
        y += h + gap;
      }
    });
    up.forEach((to, i) => { labels += button(to, stem, 12 + 22 * i, 1, [places[to].name], places[to].name, 170, 3); });
    if (n) labels += button('draw', cx, foot - 15, 1, ['draw another'], 'Draw another paper', 100);
    map.svg.setAttribute('aria-label', `A map of the keywords. In the middle: ${name}, ${comma(n)} ${noun(n)}`);
    box = { cx, top, end };
    middle();
    return [foot, limbs + `<path class="thin" d="M${stem} ${up.length ? 12 : top}V${top}M${cx} ${end}V${low}"/><path class="box" d="M${cx - HALF} ${top}h${2 * HALF}v${HIGH}h${-2 * HALF}Z"/>` + labels
      + names.map((s, i) => text(cx, y0 + 21 * i, s, 'middle', 'name')).join('') + text(cx, y0 + 21 * names.length, n ? `<tspan class="m">${comma(n)}</tspan> ${noun(n)}` : 'no title yet', 'middle', 't')];
  }, 520);
  map.svg.insertAdjacentHTML('beforeend', '<g class="hill"></g>');
  const inside = map.svg.lastElementChild;
  const dial = grip(map.svg, {
    label: 'Year', value: () => [when.value, String(when.value)], keys: (dx, dy) => when.set(when.value + dx + dy),
    move: x => when.set(first + clamp((x - box.cx + HALF - 20) / (2 * HALF - 40), 0, 1) * (last - first))
  });

  // The hill in the middle, with a handle that picks the year.
  function middle() {
    if (!box) return;
    const { cx, end } = box, v = values(at), i = when.value - first, base = end - 42, most = Math.max(...v) || 1, x0 = cx - HALF + 20, x1 = cx + HALF - 20, X = i => x0 + i / (last - first) * (x1 - x0);
    const hill = line(v.map((s, j) => [X(j), base - TALL * s / most])), number = whole(at) ? comma(v[i]) : finer(v[i]), says = whole(at) ? ` ${noun(v[i])}` : ' of titles';
    const within = (x, wide) => clamp(x, cx - HALF + 8 + wide / 2, cx + HALF - 8 - wide / 2);
    inside.innerHTML = `<path class="gap" d="${hill}V${base}H${x0}Z"/>` + path(hill, 'bold') + path(`M${X(i)} ${base - TALL - 6}V${base + 12}`, 'thin') + path(`M${x0} ${base + 12}H${x1}`)
      + text(within(X(i), 8.6 * number.length + 7.4 * says.length), base - TALL - 11, `<tspan class="m">${number}</tspan>${says}`, 'middle', 't')
      + [first, when.value, last].filter((year, j) => j === 1 || Math.abs(X(year - first) - X(i)) > 42).map(year => text(within(X(year - first), 34), base + 34, String(year), 'middle')).join('');
    dial.at(X(i), base + 12);
  }
  when.watch(middle);
  document.fonts.ready.then(() => { tallest = {}; map.redraw(); });

  // Takes a place to the middle, in its best year, and draws one of its papers.
  function move(to, keys) {
    if (to === 'draw') { draw(); return; }
    const knob = map.svg.querySelector(`[data-to="${to}"] .knob`), [x, y] = ['cx', 'cy'].map(c => +knob.getAttribute(c)), v = values(to), { svg } = map, from = at, other = home(from) !== home(to);
    at = to;
    when.set(sum(places[to].row) ? first + v.indexOf(Math.max(...v)) : last);
    svg.classList.remove('is-new', 'is-other');
    map.paint();
    svg.style.setProperty('--x', `${x - box.cx}px`);
    svg.style.setProperty('--y', `${y - box.top - 20}px`);
    svg.getBoundingClientRect(); // starts the movement anew
    svg.classList.add('is-new');
    svg.classList.toggle('is-other', other); // another list
    clearTimeout(moving);
    moving = setTimeout(() => svg.classList.remove('is-new', 'is-other'), 900);
    if (keys) { // to the name itself, or to where the reader came from
      const list = places[home(to)].around.map(([key]) => key), next = [to, from, ...places[from].up].find(key => list.includes(key)) ?? list[0];
      svg.querySelector(`[data-to="${next}"]`).focus({ preventScroll: true });
    }
    const above = svg.getBoundingClientRect().top;
    if (above + box.top < 0) scrollBy({ top: above + (other ? 0 : box.top) - 10, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    draw();
  }
  let moving = 0;
  map.svg.addEventListener('click', e => { const g = e.target.closest('.go'); if (g) move(g.dataset.to); });
  map.svg.addEventListener('pointerenter', () => load().catch(() => {}), { once: true }); // so that the first paper comes at once
  map.svg.addEventListener('keydown', e => {
    const g = e.target.closest('.go');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); move(g.dataset.to, true); }
  });

  /* ---------- a random paper ---------- */

  // A paper is [year, [[given, family], …], title, volume, issue, month, pages, link, keywords, [[keyword, start, end], …]].
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const short = month => month === 'May' ? month : month.slice(0, 3) + '.';
  const listed = names => names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
  const initials = given => given.replace(/\([^)]*\)/g, ' ').replace(/\./g, '. ').split(/\s+/)
    .map(name => name.split('-').filter(part => /^\p{L}/u.test(part)).map(part => part[0].toUpperCase() + '.').join('-')).filter(Boolean).join(' ');
  const unbroken = names => names.flatMap((name, i) => [i ? [names.length > 2 ? ', ' : ' ', i === names.length - 1 ? 'and ' : ''].join('') : '', make('span', 'nb', name)]);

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
      make('div', 'title', ...shaded(title, spans)), make('div', 'by', ...unbroken(authors.map(name => name.join(' ').trim()))));
    $('reference').replaceChildren(by.length ? `${listed(by)}, “` : '“', a, /[?!]$/.test(title) ? '” ' : ',” ',
      ['IEEE Trans. Wireless Commun.', ...numbers, pages && `${pages.includes('–') ? 'pp.' : 'p.'}\u00a0${pages}`, month ? `${short(MONTHS[month - 1])}\u00a0${year}` : year].filter(Boolean).join(', '));
    const place = k => Math.min(...spans.filter(([of]) => of === k).map(([, from]) => from)); // in the title
    show('under', ks.length ? `counted under ${listed([...ks].sort((a, b) => place(a) - place(b)).map(k => keywords[k].replace(/ \//g, '\u00a0/')))}` : 'no keyword in this title');
  }

  // All papers load with the first draw. Another paper is not the one on the page, unless there is no other.
  let shown = sample, papers = null;
  const load = () => papers ??= fetch(`post-titles.json?v=${rev}`).then(answer => answer.ok ? answer.json() : Promise.reject(new Error(answer.status))).then(all => all.titles).catch(e => { papers = null; throw e; });
  async function draw() {
    const { classList } = $('sheet').parentElement;
    classList.add('is-late');
    try {
      const all = (await load()).filter(places[at].has), some = all.filter(paper => paper[7] !== shown[7]);
      still();
      classList.toggle('is-none', !all.length); // no title says agentic AI yet
      if (all.length) {
        shown = (some.length ? some : all)[Math.floor(Math.random() * (some.length || 1))];
        typeset(shown);
        if (isMine(shown)) celebrate();
      }
    } catch (e) { show('under', 'The titles did not load. Please try again.'); }
    classList.remove('is-late');
  }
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
