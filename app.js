// The engine, grown from Skolappar's "grund" starter: store on the device, play data, sound made in the
// browser, recorded lines – plus what these games need: dragging (or tapping) things to a place,
// counting aloud, a hint and a wiggle after a wrong try, Kotten showing the way after two.
import { APP, THINGS, SHELVES, GAMES, SHOP, SERVE, STOCK, COUNT, PRAISE } from './tasks.js';

const $ = (id) => document.getElementById(id);
const show = (name) => ['start', 'play', 'done'].forEach((s) => { $(s).hidden = s !== name; });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const pic = (id) => (id === 'kotten' ? 'kotten/hej.svg' : `bilder/${id}.svg`);
const el = (tag, cls, attrs = {}) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, attrs);
const today = () => new Date().toISOString().slice(0, 10);

// ---- progress, on this device only ----
const store = {
  read() { try { return JSON.parse(localStorage.getItem(APP.storageKey)) || {}; } catch { return {}; } },
  write(patch) { try { localStorage.setItem(APP.storageKey, JSON.stringify({ ...this.read(), ...patch })); } catch { /* private mode */ } },
};
const report = (name, value) => window.skolappar?.event(name, value);

// what was done today, for the adult ("I dag")
function day() {
  const d = store.read().day;
  return d && d.date === today() ? d : { date: today(), rounds: {}, bought: 0, coins: 0, served: 0, sorted: 0 };
}
function count(patch) {
  const d = day();
  for (const [k, v] of Object.entries(patch)) {
    if (k === 'round') d.rounds[v] = (d.rounds[v] || 0) + 1; else d[k] = (d[k] || 0) + v;
  }
  store.write({ day: d });
}
function paintToday() {
  const d = day();
  const rounds = Object.values(d.rounds).reduce((a, b) => a + b, 0);
  const box = $('today'); box.replaceChildren();
  box.append(el('p', '', { innerHTML: '<b>I dag på den här enheten</b>' }));
  if (!rounds && !d.bought && !d.served && !d.sorted) { box.append(el('p', '', { textContent: 'Ingen lek ännu i dag.' })); return; }
  const parts = [];
  if (d.bought) parts.push(`handlat ${d.bought} saker åt Kotten och betalat ${d.coins} mynt`);
  if (d.served) parts.push(`gett kunderna ${d.served} saker`);
  if (d.sorted) parts.push(`ställt ${d.sorted} saker på rätt hylla`);
  const names = GAMES.filter((g) => d.rounds[g.id]).map((g) => `${g.name} (${d.rounds[g.id]})`);
  box.append(el('p', '', { textContent: `${rounds} ${rounds === 1 ? 'runda' : 'rundor'} klara${names.length ? `: ${names.join(', ')}` : ''}.` }));
  if (parts.length) box.append(el('p', '', { textContent: `Barnet har ${parts.join(', ')}.` }));
}

(() => {
  const meta = (name) => document.querySelector(`meta[name="skolappar:${name}"]`)?.content?.trim();
  if (meta('version')) $('version').textContent = `Version ${meta('version')}${meta('updated') ? ` · uppdaterad ${meta('updated')}` : ''}`;
})();

// ---- sound effects, made in the browser ----
let soundOn = store.read().sound !== false;
let ctx;
function tone(notes, type = 'sine') {
  if (!soundOn) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    let at = ctx.currentTime;
    for (const [hz, s] of notes) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(0.12, at); g.gain.exponentialRampToValueAtTime(0.001, at + s);
      o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + s); at += s * 0.8;
    }
  } catch { /* no sound here */ }
}
const sounds = {
  right: () => tone([[660, 0.12], [880, 0.2]]),
  wrong: () => tone([[300, 0.18], [260, 0.22]]),
  plop: () => tone([[520, 0.08], [390, 0.12]]),
  coin: () => tone([[1320, 0.06], [1760, 0.14]], 'triangle'),
  beep: () => tone([[1046, 0.14]], 'square'),
  done: () => tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.3]]),
};

// ---- recorded lines: ljud/<id>.mp3. say() resolves when the line has ended (or at once without sound).
// No browser speech: without a file the line is simply not heard. ----
let playing = null;
let finishPlaying = null;
function stopVoice() {
  if (playing) { playing.pause(); playing = null; }
  if (finishPlaying) { const f = finishPlaying; finishPlaying = null; f(false); }
}
// resolves true when the line was heard to its end (or there is no sound), false when another line cut in
function say(id) {
  stopVoice();
  if (!soundOn || !id) return Promise.resolve(true);
  return new Promise((resolve) => {
    const a = new Audio(`ljud/${id}.mp3`);
    playing = a; finishPlaying = resolve;
    const end = () => { if (playing === a) { playing = null; finishPlaying = null; resolve(true); } };
    a.addEventListener('ended', end); a.addEventListener('error', end);
    a.play().catch(end);
  });
}
async function sayAll(ids) { for (const id of ids) if (!(await say(id))) return false; return true; }

function paintSound() {
  for (const b of [$('sound'), $('sound2')]) {
    b.textContent = soundOn ? '🔊' : '🔇';
    b.setAttribute('aria-pressed', String(soundOn));
    b.setAttribute('aria-label', soundOn ? 'Ljud på' : 'Ljud av');
  }
}
function toggleSound() {
  soundOn = !soundOn;
  store.write({ sound: soundOn });
  if (!soundOn) { stopVoice(); report('sound_off'); }
  paintSound();
}

// ---- Kotten's face ----
for (const m of ['vantar', 'godkand', 'forsok', 'granskar', 'gillar', 'jublar']) Object.assign(new Image(), { src: `kotten/${m}.svg` });
function kotten(mood) { $('kotten').src = `kotten/${mood}.svg`; }

// ---- dragging or tapping: a thing can be dragged onto a place ([data-drop]) or tapped ----
let busy = false;
function draggable(node, { onDrop, onTap }) {
  node.addEventListener('pointerdown', (e) => {
    if (busy || node.dataset.gone) return;
    e.preventDefault();
    try { node.setPointerCapture(e.pointerId); } catch { /* fine */ }
    const sx = e.clientX; const sy = e.clientY; let moved = false; let over = null;
    node.classList.add('dragging');
    const target = (x, y) => document.elementsFromPoint(x, y).map((t) => t.closest('[data-drop]')).find((t) => t && t !== node && !node.contains(t));
    const move = (ev) => {
      const dx = ev.clientX - sx; const dy = ev.clientY - sy;
      if (Math.hypot(dx, dy) > 10) moved = true;
      if (!moved) return;
      node.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)`;
      const t = target(ev.clientX, ev.clientY);
      if (t !== over) { over?.classList.remove('over'); t?.classList.add('over'); over = t; }
    };
    const up = (ev) => {
      node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up);
      node.classList.remove('dragging'); over?.classList.remove('over');
      if (!moved || ev.type === 'pointercancel') { node.style.transform = ''; if (!moved && !busy) onTap?.(); return; }
      const t = target(ev.clientX, ev.clientY);
      if (t && !busy) onDrop(t); else back(node);
    };
    node.addEventListener('pointermove', move); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
  });
}
function back(node) {
  node.classList.add('returning'); node.style.transform = '';
  setTimeout(() => node.classList.remove('returning'), 350);
}
function wiggle(node) {
  if (!node) return;
  node.classList.remove('wiggle'); void node.offsetWidth; node.classList.add('wiggle');
  setTimeout(() => node.classList.remove('wiggle'), 700);
}
function hop(node) {
  if (!node) return;
  node.classList.remove('hop'); void node.offsetWidth; node.classList.add('hop');
  setTimeout(() => node.classList.remove('hop'), 500);
}
// move a thing to a place (it keeps flying from where the finger left it)
async function flyTo(node, place, { scale = 0.3, fade = true } = {}) {
  const a = node.getBoundingClientRect(); const b = place.getBoundingClientRect();
  const cur = new DOMMatrixReadOnly(getComputedStyle(node).transform);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2) + cur.m41; const dy = b.top + b.height / 2 - (a.top + a.height / 2) + cur.m42;
  node.classList.add('flying');
  node.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
  if (fade) node.style.opacity = '0';
  await wait(450);
  node.classList.remove('flying');
}
const thingButton = (id, cls = 'thing') => {
  const b = el('button', cls, { type: 'button', ariaLabel: THINGS[id]?.name || id });
  b.dataset.thing = id;
  b.append(el('img', '', { src: pic(id), alt: '' }));
  return b;
};
const coinSvg = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#f3c63f" stroke="#7a5200" stroke-width="6"/><circle cx="50" cy="50" r="32" fill="none" stroke="#d9a520" stroke-width="4"/><path d="M50 26 q16 10 14 28 q-2 14 -14 20 q-12 -6 -14 -20 q-2 -18 14 -28z" fill="#c98f12" stroke="#7a5200" stroke-width="4" stroke-linejoin="round"/><path d="M40 44 h20 M38 54 h24 M42 64 h16" stroke="#7a5200" stroke-width="3" stroke-linecap="round"/></svg>';

// ---- a round ----
let game; let round;
const say1 = (ids) => { round.line = ids; return sayAll([].concat(ids)); };
const caption = (text) => { $('caption').textContent = text; };

function progress() {
  const p = $('progress'); p.replaceChildren();
  for (let i = 0; i < round.total; i++) {
    const s = el('span', i < round.done ? 'step full' : 'step');
    s.innerHTML = i < round.done ? coinSvg : '';
    p.append(s);
  }
  p.setAttribute('aria-valuemax', String(round.total)); p.setAttribute('aria-valuenow', String(round.done));
}

function startGame(g) {
  game = GAMES.find((x) => x.id === g);
  const played = (store.read().played || {})[g] || 0;
  const level = Math.min(played, 1);
  const tasks = plan(g, level);
  round = { game: g, total: tasks.length, done: 0, firstTry: 0, wrong: 0, collected: [], tasks, line: null, first: true };
  show('play');
  $('stage').className = `stage stage-${g}`;
  report('round_start');
  report('level', GAMES.indexOf(game) + 1);
  progress();
  next();
}

function plan(g, level) {
  if (g === 'handla') {
    return SHOP.trips[level].map(([n, max]) => {
      const cheap = Object.keys(THINGS).filter((t) => THINGS[t].price <= max);
      // the dearest allowed thing comes in once in a while, so prices grow
      const list = shuffle(cheap).slice(0, n);
      return { list };
    });
  }
  if (g === 'expedit') {
    const custs = shuffle(SERVE.customers);
    let last = null;
    return SERVE.counts[level].map((n, i) => {
      const thing = pick(SERVE.things.filter((t) => t !== last)); last = thing;
      return { thing, n, customer: custs[i % custs.length] };
    });
  }
  // the shelves: two things of each shelf, shuffled
  const items = Object.keys(SHELVES).flatMap((s) => shuffle(STOCK[s]).slice(0, STOCK.perShelf));
  return shuffle(items).map((id) => ({ id }));
}

function next() {
  const task = round.tasks[round.done];
  round.task = task; round.wrong = 0; round.missed = false;
  busy = false;
  kotten('vantar'); caption('');
  const stage = $('stage'); stage.replaceChildren();
  stage.dataset.task = String(round.done);
  ({ handla: shopping, expedit: serving, hylla: stocking })[round.game](stage, task, round.first);
  round.first = false;
}

async function taskDone(line, ms = 1300) {
  busy = true;
  round.done += 1;
  if (round.wrong === 0 && !round.missed) round.firstTry += 1;
  progress();
  kotten('godkand'); sounds.right();
  const r = round;
  await Promise.all([say1(line), wait(ms)]);
  if (r !== round || $('play').hidden) return;
  if (round.done >= round.total) finish(); else next();
}

// a wrong try: a kind spoken hint, the thing wiggles; after two, Kotten shows the answer
function wrongTry(node, hintLine, showNodes, text, after = []) {
  round.wrong += 1;
  report('hint');
  sounds.wrong(); wiggle(node);
  kotten('forsok');
  caption(text);
  if (round.wrong >= 2 && showNodes) {
    kotten('granskar');
    for (const n of [].concat(showNodes)) n.classList.add('show-me');
    say1([hintLine, 'visa']);
  } else say1([hintLine, ...after]);
}

// ---- game 1: shopping with Kotten ----
function shopping(stage, task, first) {
  const want = new Set(task.list);
  const got = new Set();
  // Kotten's list: a picture for each thing, ticked when it is in the basket
  const list = el('div', 'list'); list.setAttribute('aria-label', 'Kottens lista');
  const rows = {};
  for (const id of task.list) {
    const r = el('button', 'list-row', { type: 'button', ariaLabel: THINGS[id].name });
    r.dataset.thing = id;
    r.append(el('img', '', { src: pic(id), alt: '' }), el('span', 'tick', { textContent: '✓', ariaHidden: 'true' }));
    r.addEventListener('click', () => { hop(r); say1(`namn-${id}`); });
    rows[id] = r; list.append(r);
  }
  // the shelves: every thing of the shop, in its row
  const shelves = el('div', 'shelves');
  const nodes = [];
  for (const s of Object.keys(SHELVES)) {
    const row = el('div', `shelf shelf-${s}`);
    for (const id of shuffle(Object.keys(THINGS).filter((t) => THINGS[t].shelf === s))) {
      const n = thingButton(id, 'thing on-shelf');
      row.append(n); nodes.push(n);
    }
    shelves.append(row);
  }
  const basket = el('div', 'basket', { ariaLabel: 'Korgen' }); basket.dataset.drop = 'basket';
  const inside = el('div', 'inside');
  basket.append(inside, el('img', 'korg', { src: pic('korg'), alt: '' }));
  const side = el('div', 'shop-side');
  side.append(list, basket);
  stage.append(shelves, side);

  const take = async (node) => {
    const id = node.dataset.thing;
    if (!want.has(id) || got.has(id)) {
      back(node);
      const right = nodes.filter((n) => want.has(n.dataset.thing) && !got.has(n.dataset.thing));
      wrongTry(node, got.has(id) ? 'handla-redan' : 'handla-inte', right, got.has(id) ? 'Den finns redan i korgen.' : 'Den står inte på listan.');
      for (const [k, r] of Object.entries(rows)) if (!got.has(k)) wiggle(r);
      return;
    }
    busy = true;
    nodes.forEach((n) => n.classList.remove('show-me'));
    await flyTo(node, basket, { scale: 0.4 });
    node.dataset.gone = '1'; node.style.visibility = 'hidden';
    got.add(id);
    round.collected.push(id);
    inside.append(el('img', 'in', { src: pic(id), alt: THINGS[id].name }));
    rows[id].classList.add('done');
    sounds.plop(); hop(basket);
    kotten('gillar'); caption(`Ja! ${cap(THINGS[id].name)}.`);
    if (round.wrong) round.missed = true;
    round.wrong = 0;
    if (got.size === want.size) {
      await say1(`namn-${id}`);
      if (round.game !== 'handla' || $('play').hidden) return;
      pay(stage, task);
      return;
    }
    busy = false;
    say1(`namn-${id}`);
  };
  for (const n of nodes) draggable(n, { onTap: () => take(n), onDrop: (p) => (p === basket ? take(n) : back(n)) });
  caption('Hitta sakerna på listan.');
  say1('handla-intro');
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// paying: one thing at a time; a coin on every dot of its price tag
async function pay(stage, task) {
  busy = false;
  stage.replaceChildren();
  stage.classList.add('paying');
  kotten('vantar');
  const counter = el('div', 'till');
  const item = el('div', 'till-item');
  const tag = el('div', 'tag'); tag.dataset.drop = 'tag';
  item.append(tag);
  const bag = el('div', 'bag-done');
  const bagIn = el('div', 'inside');
  bag.append(bagIn, el('img', 'korg', { src: pic('korg'), alt: '' }));
  counter.append(item);
  const purse = el('div', 'purse'); purse.setAttribute('aria-label', 'Plånboken');
  stage.append(counter, purse, bag);
  caption('Ett mynt på varje prick.');
  let firstThing = true;
  for (const id of task.list) {
    const price = THINGS[id].price;
    item.querySelector('.goods')?.remove();
    const goods = el('img', 'goods', { src: pic(id), alt: THINGS[id].name });
    item.prepend(goods);
    tag.replaceChildren();
    const dots = [];
    for (let i = 0; i < price; i++) { const d = el('span', 'dot'); tag.append(d); dots.push(d); }
    tag.setAttribute('aria-label', `Kostar ${price} mynt`);
    hop(goods);
    // the purse: always a few more coins than needed
    purse.replaceChildren();
    const coins = [];
    for (let i = 0; i < Math.min(price + 2, 7); i++) {
      const c = el('button', 'coin', { type: 'button', ariaLabel: 'Ett mynt' });
      c.innerHTML = coinSvg; purse.append(c); coins.push(c);
    }
    busy = false;
    await new Promise((resolve) => {
      let paid = 0;
      const put = async (c) => {
        if (paid >= price) { back(c); return; }
        busy = true;
        const dot = dots[paid];
        dots.forEach((d) => d.classList.remove('show-me'));
        await flyTo(c, dot, { scale: 0.85, fade: false });
        c.dataset.gone = '1'; c.style.visibility = 'hidden';
        dot.classList.add('paid'); dot.innerHTML = coinSvg;
        paid += 1;
        sounds.coin();
        count({ coins: 1 });
        busy = false;
        if (paid === price) {
          busy = true;
          await say1(COUNT[paid - 1]);
          sounds.beep();
          resolve();
        } else say1(COUNT[paid - 1]);
      };
      for (const c of coins) draggable(c, { onTap: () => put(c), onDrop: (p) => (p === tag || p.closest?.('.tag') ? put(c) : back(c)) });
      if (firstThing) say1(['handla-kassa']);
      else say1(`namn-${id}`);
    });
    if (round.game !== 'handla' || $('play').hidden) return;
    // the thing goes into the bag
    kotten('gillar');
    await flyTo(goods, bag, { scale: 0.3 });
    bagIn.append(el('img', '', { src: pic(id), alt: THINGS[id].name }));
    hop(bag);
    count({ bought: 1 });
    firstThing = false;
  }
  stage.classList.remove('paying');
  caption('Tack! Allt är betalt.');
  taskDone('handla-tack', 900);
}

// ---- game 2: the child works in the shop ----
function serving(stage, task, first) {
  const { thing, n, customer } = task;
  const front = el('div', 'customer-row');
  const who = el('img', 'customer', { src: pic(customer), alt: 'En kund' });
  const bubble = el('button', 'bubble', { type: 'button', ariaLabel: `Kunden vill ha ${n} ${THINGS[thing].name}` });
  bubble.dataset.thing = thing;
  const want = el('div', 'want');
  want.append(el('img', '', { src: pic(thing), alt: '' }));
  const wdots = el('div', 'want-dots');
  for (let i = 0; i < n; i++) wdots.append(el('span', 'dot'));
  bubble.append(want, wdots);
  bubble.addEventListener('click', () => { hop(bubble); say1(SERVE.ask(thing, n)); });
  front.append(who, bubble);

  // the crates: what was asked for and two others
  const crates = el('div', 'crates');
  const kinds = shuffle([thing, ...shuffle(SERVE.things.filter((t) => t !== thing)).slice(0, 2)]);
  const crateNodes = kinds.map((id) => {
    const c = el('button', 'crate', { type: 'button', ariaLabel: `Lådan med ${THINGS[id].name}` });
    c.dataset.thing = id;
    const pile = el('div', 'pile');
    for (let i = 0; i < 3; i++) pile.append(el('img', '', { src: pic(id), alt: '' }));
    c.append(pile);
    crates.append(c);
    return c;
  });
  // the counter, where the things for the customer are put
  const desk = el('div', 'desk'); desk.dataset.drop = 'desk'; desk.setAttribute('aria-label', 'Disken');
  const given = el('div', 'given');
  desk.append(given);
  const give = el('button', 'give', { type: 'button', ariaLabel: 'Varsågod – ge till kunden' });
  give.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M24 40 h52 l-6 46 q-1 6 -7 6 h-26 q-6 0 -7 -6z" fill="#fff" stroke="#1d2233" stroke-width="5" stroke-linejoin="round"/><path d="M38 40 v-8 q0 -12 12 -12 q12 0 12 12 v8" fill="none" stroke="#1d2233" stroke-width="5"/><path d="M36 64 l10 10 l18 -20" fill="none" stroke="#2f7d4f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const deskRow = el('div', 'desk-row');
  deskRow.append(desk, give);
  stage.append(front, crates, deskRow);

  const items = () => [...given.children];
  const add = async (crate) => {
    const id = crate.dataset.thing;
    if (id !== thing) {
      back(crate);
      wrongTry(crate, 'fel-sort', crateNodes.find((c) => c.dataset.thing === thing), 'Hoppsan, det var inte det.', [SERVE.ask(thing, n)]);
      return;
    }
    if (items().length >= 6) { back(crate); wiggle(desk); return; }
    crateNodes.forEach((c) => c.classList.remove('show-me'));
    back(crate);
    const it = el('button', 'given-item', { type: 'button', ariaLabel: `${THINGS[id].name}, tryck för att ta tillbaka` });
    it.append(el('img', '', { src: pic(id), alt: '' }));
    it.addEventListener('click', () => {
      if (busy) return;
      it.remove(); sounds.plop(); hop(crate);
      caption(items().length ? `${items().length}` : '');
    });
    given.append(it);
    hop(it); sounds.plop();
    const k = items().length;
    caption(`${k}`);
    say1(COUNT[Math.min(k, 5) - 1]);
  };
  for (const c of crateNodes) draggable(c, { onTap: () => add(c), onDrop: (p) => (p === desk ? add(c) : back(c)) });

  give.addEventListener('click', async () => {
    if (busy) return;
    const k = items().length;
    if (k === n) {
      busy = true;
      give.classList.remove('show-me'); wdots.classList.remove('show-me');
      round.collected.push(thing);
      count({ served: n });
      // the customer takes the things and pays
      for (const it of items()) flyTo(it, who, { scale: 0.3 });
      await wait(450);
      const coin = el('span', 'pay-coin'); coin.innerHTML = coinSvg; front.append(coin);
      sounds.coin(); hop(who);
      caption(`Ja! ${n}. Tack!`);
      taskDone(['expedit-tack'], 1200);
      return;
    }
    if (k === 0) { wiggle(desk); say1(SERVE.ask(thing, n)); return; }
    const more = k < n;
    wrongTry(give, more ? 'fler' : 'farre', null, more ? 'Kunden vill ha fler.' : 'Det blev för många.', [SERVE.ask(thing, n)]);
    if (round.wrong >= 2) {
      // Kotten shows: the counter gets exactly as many as the dots, side by side
      kotten('granskar');
      while (items().length > n) items().at(-1).remove();
      while (items().length < n) {
        const it = el('button', 'given-item', { type: 'button', ariaLabel: THINGS[thing].name });
        it.append(el('img', '', { src: pic(thing), alt: '' }));
        it.addEventListener('click', () => { if (!busy) it.remove(); });
        given.append(it);
      }
      items().forEach(hop);
      wdots.classList.add('show-me'); give.classList.add('show-me');
      caption(`${n} – lika många som prickarna.`);
      say1([more ? 'fler' : 'farre', 'visa']);
    }
  });
  caption('Vad vill kunden ha?');
  say1(first ? ['expedit-intro', SERVE.ask(thing, n)] : [SERVE.ask(thing, n)]);
}

// ---- game 3: stock the shelves (free play: no counting, no score) ----
let shelfState = null;
function stocking(stage, task, first) {
  if (first || !shelfState) shelfState = { frukt: [], gronsak: [], brod: [] };
  const shelves = el('div', 'shelves stock');
  const places = {};
  for (const s of Object.keys(SHELVES)) {
    const row = el('button', `shelf shelf-${s} place`, { type: 'button', ariaLabel: SHELVES[s].name });
    row.dataset.drop = s;
    const sign = el('span', 'sign');
    for (const id of SHELVES[s].sign) sign.append(el('img', '', { src: pic(id), alt: '' }));
    const on = el('span', 'on');
    for (const id of shelfState[s]) on.append(el('img', '', { src: pic(id), alt: THINGS[id].name }));
    row.append(sign, on);
    shelves.append(row);
    places[s] = row;
  }
  const box = el('div', 'delivery');
  const node = thingButton(task.id, 'thing big');
  box.append(node);
  stage.append(box, shelves);
  const right = THINGS[task.id].shelf;
  const choose = async (place) => {
    if (busy) return;
    if (place.dataset.drop === right) {
      busy = true;
      Object.values(places).forEach((p) => p.classList.remove('show-me'));
      await flyTo(node, place.querySelector('.on'), { scale: 0.5 });
      node.style.visibility = 'hidden';
      shelfState[right].push(task.id);
      place.querySelector('.on').append(el('img', 'new', { src: pic(task.id), alt: THINGS[task.id].name }));
      round.collected.push(task.id);
      count({ sorted: 1 });
      hop(place);
      caption(`Ja! ${SHELVES[right].name}.`);
      const last = round.done + 1 >= round.total;
      taskDone(last ? 'sort-klar' : [`namn-${task.id}`, PRAISE[round.done % PRAISE.length]], last ? 1500 : 900);
    } else {
      back(node);
      wrongTry(place, SHELVES[right].hint, places[right], `Den hör till: ${SHELVES[right].name.toLowerCase()}.`);
    }
  };
  for (const p of Object.values(places)) p.addEventListener('click', () => choose(p));
  draggable(node, { onDrop: (p) => (places[p.dataset.drop] ? choose(places[p.dataset.drop]) : back(node)), onTap: () => { hop(node); say1(`namn-${task.id}`); } });
  caption('Vilken hylla?');
  say1(first ? ['sort-intro', `namn-${task.id}`] : [`namn-${task.id}`]);
}

// ---- the end of a round ----
function finish() {
  const played = store.read().played || {};
  played[round.game] = (played[round.game] || 0) + 1;
  store.write({ played });
  count({ round: round.game });
  report('round_done', Math.round((round.firstTry / round.total) * 100));
  const col = $('collection'); col.replaceChildren();
  for (const id of round.collected.slice(-10)) col.append(el('img', '', { src: pic(id), alt: THINGS[id].name }));
  const party = $('party'); party.replaceChildren();
  ['🍎', '⭐', '🥕', '✨', '🍌', '⭐', '🥖', '✨', '🍐', '🪙'].forEach((s, i, all) => {
    const span = el('span', '', { textContent: s });
    const a = (i / all.length) * Math.PI * 2;
    span.style.setProperty('--dx', `${Math.cos(a) * 40}vmin`); span.style.setProperty('--dy', `${Math.sin(a) * 34}vmin`);
    party.append(span);
  });
  show('done');
  sounds.done();
  setTimeout(() => { if (!$('done').hidden) say('klar'); }, 500);
  paintGames();
}

function goHome() { stopVoice(); busy = false; game = null; show('start'); $('start').scrollTop = 0; paintGames(); }

// ---- the start screen: three pictures ----
function paintGames() {
  const played = store.read().played || {};
  const box = $('games'); box.replaceChildren();
  for (const g of GAMES) {
    const b = el('button', `game game-${g.id}`, { type: 'button', ariaLabel: g.name });
    const art = el('div', 'game-art');
    if (g.id === 'handla') {
      art.append(el('img', 'k', { src: 'kotten/gillar.svg', alt: '' }), el('img', '', { src: pic('korg'), alt: '' }));
      const c = el('span', 'mini-coin'); c.innerHTML = coinSvg; art.append(c);
    } else if (g.id === 'expedit') {
      art.append(el('img', '', { src: pic('kompis-3'), alt: '' }), el('img', 'small', { src: pic('apple'), alt: '' }), el('img', 'small', { src: pic('apple'), alt: '' }));
    } else {
      const sh = el('div', 'mini-shelves');
      for (const s of Object.keys(SHELVES)) { const r = el('span', 'mini-shelf'); for (const id of SHELVES[s].sign) r.append(el('img', '', { src: pic(id), alt: '' })); sh.append(r); }
      art.append(sh);
    }
    b.append(art, el('span', 'game-name', { textContent: g.name }));
    if (played[g.id]) b.append(el('span', 'badge', { textContent: '★', ariaLabel: 'spelad' }));
    b.addEventListener('click', () => startGame(g.id));
    box.append(b);
  }
  paintToday();
}

// ---- wiring ----
paintSound();
paintGames();
$('hello').addEventListener('click', () => { wiggle($('hello')); say('hej'); });
$('sound').addEventListener('click', toggleSound);
$('sound2').addEventListener('click', toggleSound);
$('speak').addEventListener('click', () => { if (round?.line) sayAll([].concat(round.line)); });
$('home').addEventListener('click', goHome);
$('home2').addEventListener('click', goHome);
$('again').addEventListener('click', () => startGame(round.game));
$('kotten-btn').addEventListener('click', () => { if (round?.line) sayAll([].concat(round.line)); });
$('adult').addEventListener('toggle', paintToday);
