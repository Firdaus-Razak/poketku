'use strict';

const KEY = 'poketku-v1';
const $ = s => document.querySelector(s);
const view = $('#view'), sheet = $('#sheet');

/* ikon garis, dilukis pada grid 24x24 */
const ci = d => `<svg class="ci" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  makan: ci('<path d="M6 3v5a3 3 0 0 0 6 0V3M9 3v18M18 21V3c-2.5 1.5-3.500 5-3.500 9H18"/>'),
  kereta: ci('<path d="M4 17v-5l2.200-5h11.600l2.200 5v5zM4 12h16M7 17v2.500M17 17v2.500M7.500 14.500h.010M16.500 14.500h.010"/>'),
  beli: ci('<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>'),
  bil: ci('<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>'),
  sihat: ci('<rect x="3" y="7" width="18" height="13" rx="2.500"/><path d="M9 7V4.500h6V7M12 10.500v6M9 13.500h6"/>'),
  hiburan: ci('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4M7 12h10"/>'),
  belajar: ci('<path d="M12 6.500C10 5 7 4.700 3 5.500v13c4-.800 7-.500 9 1 2-1.500 5-1.800 9-1v-13c-4-.800-7-.500-9 1zm0 0v13"/>'),
  beri: ci('<path d="M5 11v9h14v-9M3 7.500h18V11H3zM12 7.500V20M12 7.500C10 7.500 7.500 6.800 7.500 5S10 3 12 7.500C14 3 16.500 3.200 16.500 5S14 7.500 12 7.500z"/>'),
  runcit: ci('<path d="M3 4h2.500L8 15h10l2.500-8H6.200"/><circle cx="9.500" cy="19" r="1.500"/><circle cx="17" cy="19" r="1.500"/>'),
  rumah: ci('<path d="m3 11 9-8 9 8M5 9.500V20h14V9.500M10 20v-6h4v6"/>'),
  langgan: ci('<path d="m17 3 3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/>'),
  travel: ci('<path d="M21 12c0-.900-.900-1.500-2-1.500h-4.500L10 3H8l2 7.500H6L4 8H2.500L4 12l-1.500 4H4l2-2.500h4L8 21h2l4.500-7.500H19c1.100 0 2-.600 2-1.500z"/>'),
  hutang: ci('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 9.500h18M7 15h3"/>'),
  lain: ci('<path d="M4 4h8l9 9-8 8-9-9zM8.500 8.500h.010"/>'),
  keluarga: ci('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9.500" r="2.200"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6M16 14.500c3 0 5 1.800 5 5"/>'),
  modal: ci('<path d="m12 3 9 4.500v9L12 21l-9-4.500v-9zM3 7.500 12 12l9-4.500M12 12v9"/>'),
  gaji: ci('<rect x="3" y="7" width="18" height="13" rx="2.500"/><path d="M9 7V4.500h6V7M3 13h18"/>'),
  jualan: ci('<path d="M5 11v9h14v-9M3 10l2-6h14l2 6zM10 20v-5h4v5"/>'),
  freelance: ci('<path d="M5 6h14v10H5zM2 19.500h20"/>'),
  komisen: ci('<path d="M6 18 18 6"/><circle cx="7.500" cy="7.500" r="2.500"/><circle cx="16.500" cy="16.500" r="2.500"/>'),
  sewaan: ci('<circle cx="8" cy="15.500" r="4.500"/><path d="m11.300 12.200 9-9M16 7.500l3 3"/>'),
  dividen: ci('<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>'),
  pindah: ci('<path d="M4 8h15l-4-4M20 16H5l4 4"/>'),
};

/* [id, nama BM, nama EN] */
const CATS = {
  expense: [
    ['makan', 'Makan & minum', 'Food & Dining'], ['kereta', 'Pengangkutan', 'Transport'], ['beli', 'Shopping', 'Shopping'],
    ['bil', 'Bil & utiliti', 'Bills & Utilities'], ['sihat', 'Kesihatan', 'Health'], ['hiburan', 'Hiburan', 'Entertainment'],
    ['belajar', 'Pendidikan', 'Education'], ['beri', 'Hadiah', 'Gift'], ['runcit', 'Runcit', 'Groceries'], ['rumah', 'Sewa rumah', 'Rent'],
    ['langgan', 'Langganan', 'Subscription'], ['travel', 'Percutian', 'Travel'], ['hutang', 'Pinjaman & BNPL', 'Loans & BNPL'],
    ['modal', 'Modal/stok', 'Stock/capital'], ['keluarga', 'Keluarga', 'Family'], ['lain', 'Lain-lain', 'Other'],
  ],
  income: [
    ['gaji', 'Gaji', 'Salary'], ['jualan', 'Jualan', 'Sales'], ['freelance', 'Freelance', 'Freelance'], ['komisen', 'Komisen', 'Commission'],
    ['sewaan', 'Sewaan', 'Rental'], ['dividen', 'Dividen', 'Dividends'], ['hadiah', 'Hadiah', 'Gift'], ['lainm', 'Lain-lain', 'Other'],
  ],
};
const ICON_OF = { hadiah: 'beri', lainm: 'lain' };
const catRow = c => [c[0], ICON[ICON_OF[c[0]] || c[0]], LANG === 'en' ? c[2] : c[1]];
/* 'keluarga' tinggal untuk rekod lama sahaja; 'modal' untuk ruang bisnes */
const catList = (type, current) => CATS[type]
  .filter(c => c[0] === current || (c[0] !== 'keluarga' && (c[0] !== 'modal' || db.space === 'bisnes')))
  .map(catRow);
const catOf = id => catRow([...CATS.expense, ...CATS.income].find(x => x[0] === id) || CATS.expense.find(x => x[0] === 'lain'));
const debtKinds = () => ({ pinjaman: t('Pinjaman'), paylater: t('BNPL / PayLater'), saya: t('Saya hutang orang'), orang: t('Orang hutang saya') });

/* ---------- data ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const blank = () => ({
  v: 1, name: '', space: 'peribadi', hide: false,
  accounts: [
    { id: 'a-bank', space: 'peribadi', name: 'Bank', open: 0 },
    { id: 'a-tunai', space: 'peribadi', name: 'Tunai', open: 0 },
    { id: 'a-bisnes', space: 'bisnes', name: 'Akaun bisnes', open: 0 },
  ],
  entries: [], bills: [], budgets: { peribadi: {}, bisnes: {} }, goals: [], debts: [], investments: [],
});

function valid(d) {
  return d && d.v === 1 && ['accounts', 'entries', 'bills', 'goals', 'debts'].every(k => Array.isArray(d[k])) && d.budgets;
}
/* data atau sandaran lama belum ada senarai pelaburan */
const upgrade = d => { if (!Array.isArray(d.investments)) d.investments = []; return d; };
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (valid(d)) return upgrade(d);
  } catch (e) { /* data rosak: mula semula */ }
  return blank();
}
let db = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { toast(t('Gagal simpan. Storan penuh?')); }
}
/* Mula semula tetapi kekalkan pilihan bahasa, warna tema dan animasi */
const fresh = () => {
  const keep = ['lang', 'theme', 'anim', 'compact'].filter(k => db[k] !== undefined).map(k => [k, db[k]]);
  db = Object.assign(blank(), Object.fromEntries(keep));
};

/* ---------- warna tema ---------- */
const THEMES = [['#0f6b52', 'Hijau'], ['#1d5fd1', 'Biru'], ['#6d3fc4', 'Ungu'], ['#c2306b', 'Merah jambu'], ['#b4530a', 'Oren'], ['#4b5563', 'Kelabu']];
const DEFAULT_THEME = THEMES[0][0];
/* [id, nama, warna utama, warna kedua, hiasan]; watak guna warna sahaja, tiada gambar atau logo */
const MARVEL = [
  ['ironman', 'Iron Man', '#c4161c', '#f2b61f'],
  ['doom', 'Doctor Doom', '#2f7a4c', '#9aa8a0'], ['cap', 'Captain America', '#2456c4', '#c8252f'], ['thor', 'Thor', '#2f86d6', '#e0b23a'],
  ['loki', 'Loki', '#10915f', '#d4af37'], ['panther', 'Black Panther', '#7445dd', '#2a2140'], ['magneto', 'Magneto', '#b3152f', '#6a2c91'],
  ['cyclops', 'Cyclops', '#d8262c', '#1d47a8'], ['gambit', 'Gambit', '#c81a7e', '#4b1d6b'], ['yelena', 'Yelena', '#647d35', '#cfc6a0'],
  ['bucky', 'Winter Soldier', '#5a6b82', '#b0202e'], ['torch', 'Human Torch', '#e2560c', '#f7b500'], ['thing', 'The Thing', '#c0661f', '#2c56a0'],
];
/* nama tema perayaan diterjemah; 'hiasan' melukis corak di bahagian atas skrin */
const SEASONS = [
  ['islam', 'Islamik', '#0f6b5a', '#c9a44c', 'islam'],
  ['newyear', 'Tahun Baru', '#4338ca', '#f0b429', 'newyear'],
  ['raya', 'Aidilfitri', '#1f8a4c', '#e8b923', 'raya'],
];
const FOLDERS = [['marvel', 'Marvel', MARVEL], ['perayaan', 'Perayaan & Islamik', SEASONS]];
const HEROES = [...MARVEL, ...SEASONS];
const SEASON_ICON = {
  islam: '<path d="M12 3l2.600 2.800h3.600v3.600L21 12l-2.800 2.600v3.600h-3.600L12 21l-2.600-2.800H5.800v-3.600L3 12l2.800-2.600V5.800h3.600z"/>',
  newyear: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.600 5.600l3.500 3.500M14.900 14.900l3.500 3.500M18.400 5.600l-3.500 3.500M9.100 14.900l-3.500 3.500"/>',
  raya: '<path d="M12 3v3M12 6l6 6-6 6-6-6zM9 9l6 6M15 9l-6 6M10 18l-1.500 3.500M14 18l1.500 3.500"/>',
};
const themeName = h => (h[4] ? t(h[1]) : h[1]);
const heroTheme = () => HEROES.find(h => 'h:' + h[0] === db.theme);
const theme = () => heroTheme()?.[2] || (/^#[0-9a-f]{6}$/i.test(db.theme || '') ? db.theme.toLowerCase() : DEFAULT_THEME);
const darkMode = matchMedia('(prefers-color-scheme: dark)');

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const lum = c => {
  const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (c, to, k) => c.map((v, i) => Math.round(v + (to[i] - v) * k));
/* Gelapkan atau cerahkan warna sehingga teks boleh dibaca di atas latar */
const readable = (c, bg, towards) => {
  for (let k = 0; k <= 1; k += 0.04) { const m = mix(c, towards, k); if (contrast(m, bg) >= 4.5) return m; }
  return towards;
};
function syncTheme() {
  const root = document.documentElement, style = root.style, hex = theme(), css = c => `rgb(${c.join(',')})`, h = heroTheme();
  root.classList.toggle('hero', !!h);
  root.dataset.motif = h?.[0] || '';
  style.setProperty('--aura1', h ? h[2] : 'transparent');
  style.setProperty('--aura2', h ? h[3] : 'transparent');
  if (hex === DEFAULT_THEME) return ['--accent', '--accent-ink', '--hero1', '--hero2'].forEach(v => style.removeProperty(v));
  const c = rgb(hex), white = [255, 255, 255], ink = [12, 14, 13];
  const accent = darkMode.matches ? readable(c, [24, 27, 26], white) : readable(c, [236, 236, 231], [0, 0, 0]);
  const hero = readable(c, white, [0, 0, 0]);
  style.setProperty('--accent', css(accent));
  style.setProperty('--accent-ink', css(contrast(accent, white) >= contrast(accent, ink) ? white : ink));
  style.setProperty('--hero1', css(hero));
  style.setProperty('--hero2', css(h ? mix(rgb(h[3]), [0, 0, 0], 0.55) : mix(hero, [0, 0, 0], 0.55)));
}
darkMode.addEventListener('change', syncTheme);

/* ---------- animasi ---------- */
const stillness = matchMedia('(prefers-reduced-motion: reduce)');
const motion = () => db.anim !== false && !stillness.matches;
/* Nombor baki mengira naik bila skrin dibuka */
function countUp() {
  if (!motion() || db.hide) return;
  view.querySelectorAll('[data-sen]').forEach(el => {
    const sen = Number(el.dataset.sen), start = performance.now();
    const show = v => { if (el.classList.contains('bal')) el.innerHTML = balHTML(v); else el.textContent = fmt(v); };
    const finish = () => show(sen);
    const step = now => {
      const p = Math.min(1, (now - start) / 650);
      show(Math.round(sen * (1 - (1 - p) ** 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(finish, 800);
  });
}

/* ---------- bahasa ---------- */
function syncLang() {
  LANG = db.lang === 'en' ? 'en' : 'ms';
  document.documentElement.lang = LANG;
  const names = { utama: 'Utama', transaksi: 'Transaksi', matlamat: 'Matlamat', lagi: 'Lagi' };
  for (const [k, ms] of Object.entries(names)) $(`#tabs [data-tab=${k}] span`).textContent = t(ms);
  $('#tabs .fab').setAttribute('aria-label', t('Tambah rekod'));
  $('#tabs').setAttribute('aria-label', t('Navigasi utama'));
}
const loc = () => (LANG === 'en' ? 'en-MY' : 'ms-MY');
const langSwitch = () => `<div class="seg" aria-label="${t('Bahasa')}">
  ${[['ms', 'BM'], ['en', 'EN']].map(([v, lbl]) => `<button data-act="lang" data-v="${v}" class="${LANG === v ? 'on' : ''}">${lbl}</button>`).join('')}
</div>`;

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = sen => (sen < 0 ? '-' : '') + 'RM ' + (Math.abs(sen) / 100).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = sen => db.hide ? 'RM ••••' : fmt(sen);
const toSen = v => Math.round(parseFloat(String(v).replace(/,/g, '')) * 100) || 0;
const pad = n => String(n).padStart(2, '0');
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ym = (d = new Date()) => ymd(d).slice(0, 7);
const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dayLabel = s => {
  if (s === ymd()) return t('Hari ini');
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (s === ymd(y)) return t('Semalam');
  return parseDay(s).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};
const monthName = d => d.toLocaleDateString(loc(), { month: 'long' });
const sum = (arr, f = x => x.amt) => arr.reduce((total, x) => total + f(x), 0);

/* Akaun lalai (Bank, Tunai, Akaun bisnes) ikut bahasa selagi belum dinamakan semula */
const DEFAULT_ACC = { 'a-bank': ['Bank', 'Bank'], 'a-tunai': ['Tunai', 'Cash'], 'a-bisnes': ['Akaun bisnes', 'Business account'] };
/* Ejaan rasmi bank: "rhb" -> "RHB", "maybank" -> "Maybank", "rhb gaji" -> "RHB gaji" */
const properName = name => {
  const names = Object.values(BANKS).map(b => b[1]), full = String(name).trim().toLowerCase();
  const exact = names.find(n => n.toLowerCase() === full);
  if (exact) return exact;
  return names.filter(n => /^[A-Z]+$/.test(n)).reduce((out, n) => out.replace(new RegExp(`\\b${n}\\b`, 'gi'), n), String(name));
};
const accName = a => {
  const d = a && DEFAULT_ACC[a.id];
  return d && a.name === d[0] ? d[LANG === 'en' ? 1 : 0] : a && properName(a.name);
};

const accounts = () => db.accounts.filter(a => a.space === db.space);
const entries = () => db.entries.filter(e => e.space === db.space);
const inSpace = k => db[k].filter(x => x.space === db.space);
const balance = a => a.open + sum(db.entries, e => {
  if (e.type === 'transfer') return (e.toAcc === a.id ? e.amt : 0) - (e.acc === a.id ? e.amt : 0);
  if (e.acc !== a.id) return 0;
  return e.type === 'income' ? e.amt : -e.amt;
});
const monthTotal = (type, month = ym(), list = entries()) => sum(list.filter(e => e.type === type && e.date.startsWith(month)));

/* Bil bulanan: hari 29-31 jatuh pada hari terakhir untuk bulan pendek */
function dueDate(bill) {
  const n = new Date();
  const last = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
  return new Date(n.getFullYear(), n.getMonth(), Math.min(bill.day, last));
}
const isPaid = b => db.entries.some(e => e.billId === b.id && e.billMonth === ym());

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- views ---------- */
let tab = 'utama';
const ui = { q: '', type: 'semua', period: 'bulan', offset: 0, card: 0, folder: '' };

const spaceSwitch = () => `<div class="seg">
  ${['peribadi', 'bisnes'].map(s => `<button data-act="space" data-v="${s}" class="${db.space === s ? 'on' : ''}">${s === 'peribadi' ? t('Peribadi') : t('Bisnes')}</button>`).join('')}
</div>`;
const header = (title, right = spaceSwitch()) => `<header><h1>${title}</h1>${right}</header>`;
const back = title => `<header><button class="link" data-tab="lagi">‹ ${t('Lagi')}</button>${spaceSwitch()}</header><h1 style="margin-bottom:14px">${title}</h1>`;
const empty = (text, btn = '') => `<div class="empty">${text}${btn}</div>`;

function entryRow(e) {
  const acc = db.accounts.find(a => a.id === e.acc);
  const to = db.accounts.find(a => a.id === e.toAcc);
  const c = e.type === 'transfer' ? ['', ICON.pindah, t('Pindahan')] : catOf(e.cat);
  const sub = e.type === 'transfer' ? `${esc(accName(acc))} → ${esc(accName(to))}` : `${c[2]} · ${esc(accName(acc))}`;
  const sign = e.type === 'income' ? '+' : e.type === 'expense' ? '−' : '';
  return `<button class="item" data-act="edit-entry" data-id="${e.id}">
    <span class="ico">${c[1]}</span>
    <span class="mid"><b>${esc(e.note || c[2])}</b><span>${sub}</span></span>
    <span class="amt num ${e.type === 'income' ? 'good' : ''}">${sign}${money(e.amt)}</span>
  </button>`;
}
const byNewest = (a, b) => b.date.localeCompare(a.date) || b.at - a.at;

function insight() {
  const now = new Date(), prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const unpaid = inSpace('bills').filter(b => !isPaid(b));
  const soon = unpaid.filter(b => (dueDate(b) - parseDay(ymd())) / 864e5 <= 3);
  if (soon.length) return [t('Peringatan bil'), t('{n} bil perlu dibayar ({v})', { n: soon.length, v: money(sum(soon)) }), 'bil'];
  const inc = monthTotal('income', ym(prev)), out = monthTotal('expense', ym(prev));
  if (inc > out) return [t('Ringkasan'), t('Anda simpan {v} pada bulan {m}', { v: money(inc - out), m: monthName(prev) }), 'laporan'];
  const spent = monthTotal('expense');
  if (spent) return [t('Ringkasan'), t('Belanja bulan {m}: {v}', { m: monthName(now), v: money(spent) }), 'laporan'];
  return [t('Mula di sini'), t('Tekan + untuk rekod belanja pertama'), ''];
}

function billRow(b) {
  const paid = isPaid(b), late = !paid && dueDate(b) < parseDay(ymd());
  const when = dueDate(b).toLocaleDateString(loc(), { day: 'numeric', month: 'short' });
  const status = paid ? t('Sudah bayar') : late ? t('Lewat sejak {d}', { d: when }) : t('Perlu bayar {d}', { d: when });
  const label = paid ? t('Tanda {name} belum dibayar', { name: esc(b.name) }) : t('Tanda {name} sudah dibayar', { name: esc(b.name) });
  return `<div class="item">
    <button class="tick ${paid ? 'on' : ''}" data-act="pay" data-id="${b.id}" aria-label="${label}">${paid ? '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>' : ''}</button>
    <button class="mid" style="text-align:left" data-act="edit-bill" data-id="${b.id}"><b>${esc(b.name)}</b><span class="${late ? 'bad' : ''}">${status}</span></button>
    <span class="amt num">${money(b.amt)}</span></div>`;
}
/* Satu baris dengan bar kemajuan, untuk kad di tab Matlamat */
const progressRow = (act, id, title, right, pct, note, over) => `<button class="prow" data-act="${act}" data-id="${id}">
  <span class="top"><b>${title}</b><b class="num">${right}</b></span>
  <span class="bar"><i class="${over ? 'over' : ''}" style="width:${Math.max(0, Math.min(100, pct || 0))}%"></i></span>
  <span class="small mute num">${note}</span></button>`;

/* ---------- dek kad akaun ---------- */
const bankOf = a => (BANKS[a.bank] ? a.bank : Object.values(BANKS).find(b => b[1].toLowerCase() === String(a.name).trim().toLowerCase())?.[0]);
const accLogo = a => bankLogo(bankOf(a)) || `<span class="logo">${a.id === 'a-tunai' ? '💵' : '🏦'}</span>`;
const GLOWS = ['var(--hero1, #12775b)', '#2f6bd8', '#c4622d', '#8b4fd0'];
const cardGlow = (a, i) => {
  const colour = BANKS[bankOf(a)]?.[2];
  if (!colour) return GLOWS[i % GLOWS.length];
  return lum(rgb(colour)) < 0.05 ? '#3b6fe0' : colour;
};
const KIND = { Bank: 'Akaun bank', 'Bank digital': 'Akaun bank digital', 'E-wallet': 'Dompet elektronik' };
const cardKind = a => {
  const group = BANK_GROUPS.find(g => g[1].some(b => b[0] === bankOf(a)))?.[0];
  return group ? t(KIND[group]) : t('Akaun');
};
/* "RM" dan sen lebih kecil daripada ringgit */
const balHTML = sen => {
  const m = fmt(sen).match(/^(-?)RM ([\d,]+)\.(\d\d)$/);
  return m ? `${m[1]}<small>RM</small> ${m[2]}<em>.${m[3]}</em>` : fmt(sen);
};

function deckHTML(accs, total) {
  const cards = accs.map((a, i) => {
    const mine = db.entries.filter(e => e.acc === a.id);
    return `<div class="dcard" role="button" data-act="edit-account" data-id="${a.id}" data-glow="${cardGlow(a, i)}" style="--glow:${cardGlow(a, i)}">
      <div class="cin">
        <div class="chead">${accLogo(a)}<span><b>${esc(accName(a))}</b><small>${cardKind(a)}</small></span></div>
        <div class="bline"><span class="bal num" data-sen="${balance(a)}">${db.hide ? money(0) : balHTML(balance(a))}</span>
          <button class="eye" data-act="hide" aria-label="${db.hide ? t('Tunjuk') : t('Sorok')}"><svg viewBox="0 0 24 24"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>${db.hide ? '<path d="M4 20 20 4"/>' : ''}</svg></button></div>
        <div class="row2 num"><span><small>${t('Masuk bulan ini')}</small>${money(monthTotal('income', ym(), mine))}</span>
          <span><small>${t('Keluar bulan ini')}</small>${money(monthTotal('expense', ym(), mine))}</span></div>
      </div></div>`;
  });
  cards.push(`<div class="dcard add" role="button" data-act="edit-account" data-glow="#6b7280" style="--glow:#6b7280">
    <div class="cin">
      <div><small>${t('Baki keseluruhan')}</small><span class="num sumline">${money(total)}</span></div>
      <div class="addmid"><i>+</i><b>${t('Tambah akaun')}</b><small>${t('Bank, e-wallet atau tunai')}</small></div>
    </div></div>`);
  const dots = cards.map((_, i) => i < accs.length
    ? `<button data-act="card" data-v="${i}" aria-label="${esc(accName(accs[i]))}"><i></i></button>`
    : `<button data-act="card" data-v="${i}" class="plusdot" aria-label="${t('Tambah akaun')}"><i>+</i></button>`);
  return `<div class="deckwrap"><div class="ambient"></div><div class="deck">${cards.join('')}</div><div class="dots">${dots.join('')}</div></div>`;
}

const ICON_LIST = '<svg viewBox="0 0 24 24"><path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01"/></svg>';
const ICON_CARDS = '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M6 5h12"/></svg>';

function compactHTML(accs, total, bills) {
  const rows = accs.map((a, i) => {
    const mine = db.entries.filter(e => e.acc === a.id);
    const inc = monthTotal('income', ym(), mine), out = monthTotal('expense', ym(), mine);
    const note = inc || out ? `${inc ? `<span class="good">+${money(inc)}</span>` : ''} ${out ? `<span class="bad">−${money(out)}</span>` : ''}` : t('Tiada aktiviti');
    return `<button class="item arow ${i === ui.card ? 'on' : ''}" data-act="pick" data-v="${i}" style="--glow:${cardGlow(a, i)}">
      ${accLogo(a)}<span class="mid"><b>${esc(accName(a))}</b><span>${cardKind(a)}</span></span>
      <span class="amt num">${money(balance(a))}<small class="mute">${note}</small></span><span class="mute">›</span></button>`;
  }).join('');
  return `<div class="funds">
      <div class="fleft"><div class="small mute">${t('Baki keseluruhan')} <button class="link" data-act="hide">${db.hide ? t('Tunjuk') : t('Sorok')}</button></div>
        <div class="big num" data-sen="${total}">${money(total)}</div>
        <div class="mute small num">${t('{v} selepas bil belum bayar', { v: money(total - bills) })}</div></div>
      <button class="iconbtn" data-act="compact" aria-label="${t('Papar sebagai kad')}" title="${t('Papar sebagai kad')}">${ICON_CARDS}</button>
    </div>
    <div class="list alist">${rows}<button class="item" data-act="edit-account"><span class="ico">+</span><span class="mid"><b>${t('Tambah akaun')}</b><span>${t('Bank, e-wallet atau tunai')}</span></span></button></div>`;
}

function recentHTML() {
  const a = accounts()[ui.card], all = entries();
  const list = all.filter(e => !a || e.acc === a.id || e.toAcc === a.id).sort(byNewest).slice(0, 6);
  return `<h2><span class="rt">${t('Terkini')}${a ? ' · ' + esc(accName(a)) : ''}</span> <button class="link" data-tab="transaksi">${t('Semua')}</button></h2>
    ${list.length ? `<div class="list">${list.map(entryRow).join('')}</div>`
      : all.length ? empty(t('Belum ada rekod untuk akaun ini.'))
      : empty(t('Belum ada rekod.'), `<button class="btn ghost" data-act="demo">${t('Isi data contoh')}</button>`)}`;
}

/* pos boleh pecahan semasa diheret: 0.4 bermaksud 40% ke kad seterusnya */
function layoutDeck(pos, snap) {
  const cards = view.querySelectorAll('.dcard');
  if (!cards.length) return;
  cards.forEach((el, i) => {
    const d = i - pos, back = Math.max(0, Math.min(d, 2)), out = Math.min(0, d);
    el.classList.toggle('snap', snap);
    el.style.transform = `translateX(calc(${out * 100}% + ${out * 40 + back * 14}px)) rotate(${Math.max(out, -1) * 4}deg) scale(${1 - back * 0.055})`;
    el.style.opacity = d > 2 ? Math.max(0, 3 - d) : 1;
    el.style.zIndex = cards.length - i;
    el.style.setProperty('--show', Math.max(0, 1 - Math.max(0, d) * 1.25));
  });
  const at = Math.max(0, Math.min(cards.length - 1, Math.round(pos)));
  cards.forEach((el, i) => {
    el.tabIndex = i === at ? 0 : -1;
    el.setAttribute('aria-hidden', i !== at);
    el.querySelectorAll('button').forEach(b => { b.tabIndex = i === at ? 0 : -1; });
  });
  view.querySelectorAll('.dots button').forEach((b, i) => b.classList.toggle('on', i === at));
  view.querySelector('.ambient').style.background = cards[at].dataset.glow;
}

function goCard(i) {
  const max = view.querySelectorAll('.dcard').length - 1, next = Math.max(0, Math.min(max, i)), changed = next !== ui.card;
  ui.card = next;
  layoutDeck(next, true);
  const recent = view.querySelector('#recent');
  if (!changed || !recent) return;
  recent.innerHTML = recentHTML();
  if (motion()) recent.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
}

/* Heret kad dengan jari atau tetikus; skrol menegak kekal berfungsi */
let drag = null, swallowClick = false;
view.addEventListener('pointerdown', ev => {
  swallowClick = false;
  const deck = ev.target.closest('.deck');
  if (!deck || ev.button) return;
  drag = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp, width: deck.querySelector('.dcard').offsetWidth || 300, from: ui.card, moving: false, id: ev.pointerId };
});
addEventListener('pointermove', ev => {
  if (!drag || ev.pointerId !== drag.id) return;
  const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
  if (!drag.moving) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
    if (Math.abs(dx) < 8) return;
    drag.moving = true;
  }
  const max = view.querySelectorAll('.dcard').length - 1;
  let pos = drag.from - dx / drag.width;
  if (pos < 0) pos /= 4;
  if (pos > max) pos = max + (pos - max) / 4;
  layoutDeck(Math.max(drag.from - 1, Math.min(drag.from + 1, pos)), false);
});
const endDrag = ev => {
  if (!drag || ev.pointerId !== drag.id) return;
  const { x, t: t0, from, moving, width } = drag;
  drag = null;
  if (!moving) return;
  swallowClick = true;
  const dx = ev.clientX - x, fast = Math.abs(dx) / Math.max(1, ev.timeStamp - t0) > 0.45;
  const go = ev.type !== 'pointercancel' && (Math.abs(dx) > width * 0.25 || (fast && Math.abs(dx) > 30));
  goCard(go ? from - Math.sign(dx) : from);
};
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);
/* Lepas heret, jangan buka borang; tekan kad di belakang membawanya ke depan */
addEventListener('click', ev => {
  if (swallowClick) { swallowClick = false; ev.stopPropagation(); ev.preventDefault(); return; }
  const card = ev.target.closest('.dcard');
  if (!card) return;
  const i = [...card.parentElement.children].indexOf(card);
  if (i !== ui.card) { ev.stopPropagation(); goCard(i); }
}, true);
view.addEventListener('keydown', ev => {
  if (!ev.target.matches('.dcard')) return;
  if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); goCard(ui.card + (ev.key === 'ArrowRight' ? 1 : -1)); view.querySelectorAll('.dcard')[ui.card].focus(); }
  if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.target.click(); }
});

/* Tema dikumpulkan dalam folder yang dibuka dan ditutup */
function themeFolders() {
  return FOLDERS.map(([key, title, list]) => {
    const open = ui.folder === key, active = list.find(h => 'h:' + h[0] === db.theme);
    return `<div class="folder ${open ? 'open' : ''}">
      <button class="fhead" data-act="folder" data-v="${key}" aria-expanded="${open}">
        <span class="fico">${list.slice(0, 4).map(h => `<i style="--c1:${h[2]};--c2:${h[3]}"></i>`).join('')}</span>
        <span class="mid"><b>${key === 'marvel' ? title : t(title)}</b><small>${t('{n} tema', { n: list.length })}${active ? `<em> · ✓ ${themeName(active)}</em>` : ''}</small></span>
        <span class="chev">›</span>
      </button>
      ${open ? `<div class="heroes">${list.map(h => `<button data-act="theme" data-v="h:${h[0]}" class="${db.theme === 'h:' + h[0] ? 'on' : ''}" aria-pressed="${db.theme === 'h:' + h[0]}" style="--c1:${h[2]};--c2:${h[3]}"><i>${h[4] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${SEASON_ICON[h[4]]}</svg>` : ''}</i><span>${themeName(h)}</span></button>`).join('')}</div>` : ''}
    </div>`;
  }).join('');
}

/* ---------- pelaburan ---------- */
/* [id, nama, singkatan, warna, logo bank sedia ada]; untuk rekod sahaja, bukan cadangan */
const INVEST = [
  ['asnb', 'Amanah Saham (ASNB)', [
    ['asb', 'ASB', 'ASB', '#0b5cab'], ['asb2', 'ASB 2', 'ASB2', '#0b5cab'], ['asb3', 'ASB 3 Didik', 'ASB3', '#0b5cab'],
    ['asm', 'ASM', 'ASM', '#7a1f5c'], ['asm2', 'ASM 2 Wawasan', 'ASM2', '#7a1f5c'], ['asm3', 'ASM 3', 'ASM3', '#7a1f5c'], ['asn', 'ASN', 'ASN', '#a8562b']]],
  ['simpan', 'Simpanan & persaraan', [
    ['kwsp', 'KWSP (EPF)', 'KWSP', '#1a3f8f'], ['th', 'Tabung Haji', 'TH', '#0f7a4a'], ['sspn', 'Simpan SSPN', 'SSPN', '#c2410c'],
    ['prs', 'PRS (Skim Persaraan Swasta)', 'PRS', '#5b4bb5'], ['fd', 'Deposit tetap (FD) konvensional', 'FD', '#475569'], ['fdi', 'Deposit tetap-i (Islamik)', 'FD-i', '#0f766e'], ['goplus', 'GO+ (Touch \'n Go)', 'GO+', '#0057b8', 'tng'],
    ['versa', 'Versa', 'V', '#0f766e']]],
  ['robo', 'Robo-advisor', [
    ['stashaway', 'StashAway', 'SA', '#0e7490'], ['wahed', 'Wahed Invest', 'W', '#14532d'], ['kdi', 'KDI Invest', 'KDI', '#b91c1c'],
    ['mytheo', 'MYTHEO', 'MY', '#4f46e5'], ['akru', 'Akru', 'AK', '#be185d']]],
  ['saham', 'Saham', [
    ['bursa', 'Saham Bursa Malaysia', 'BM', '#1e3a8a'], ['sahamluar', 'Saham luar negara', 'US', '#334155'], ['etf', 'ETF', 'ETF', '#0369a1'],
    ['reit', 'REIT', 'REIT', '#7c2d12'], ['rakuten', 'Rakuten Trade', 'RT', '#bf0000'], ['moomoo', 'moomoo', 'mm', '#ea580c'],
    ['webull', 'Webull', 'WB', '#2563eb'], ['mplus', 'M+ Global', 'M+', '#0d9488']]],
  ['unit', 'Unit amanah & bon', [
    ['publicmutual', 'Public Mutual', 'PM', '#c8102e'], ['principal', 'Principal', 'P', '#0073cf'], ['aham', 'AHAM Capital', 'AH', '#14335e'],
    ['bimb', 'BIMB Investment', 'BI', '#cf2a52', 'bankislam'], ['unitlain', 'Unit amanah lain', 'UA', '#64748b'], ['sukuk', 'Sukuk', 'SK', '#166534'], ['bon', 'Bon konvensional', 'BON', '#475569']]],
  ['emas', 'Emas', [
    ['publicgold', 'Public Gold', 'PG', '#a16207'], ['miga', 'Maybank MIGA-i', 'Au', '#a16207', 'maybank'], ['cimbgold', 'CIMB e-Gold', 'Au', '#a16207', 'cimb'],
    ['emasfizikal', 'Emas fizikal', 'Au', '#a16207']]],
  ['kripto', 'Aset digital', [
    ['luno', 'Luno', 'LU', '#1d4ed8'], ['hata', 'HATA', 'HA', '#111827'], ['mxglobal', 'MX Global', 'MX', '#6d28d9'], ['sinegy', 'SINEGY', 'SG', '#0f766e'], ['kinetic', 'Kinetic DAX', 'KD', '#be123c']]],
  ['lain', 'Lain-lain', [
    ['hartanah', 'Hartanah', '🏠', '#92400e'], ['p2p', 'P2P / ECF', 'P2P', '#9333ea'], ['pelaburanlain', 'Pelaburan lain', '+', '#475569']]],
];
const invAll = INVEST.flatMap(([group, title, list]) => list.map(x => ({ id: x[0], name: x[1], short: x[2], colour: x[3], logo: x[4], group, title })));
/* Status Syariah lalai: 'ya' diperakui penyedia, 'tidak' produk konvensional,
   'semak' bergantung pada dana/kaunter/akaun atau ada perbezaan pandangan. Pengguna boleh ubah setiap rekod. */
const SYA = { ya: 'Patuh Syariah', tidak: 'Tidak patuh Syariah', semak: 'Perlu semak' };
const SYA_DEFAULT = { ya: ['asb', 'asb2', 'asb3', 'th', 'sspn', 'fdi', 'goplus', 'wahed', 'bimb', 'sukuk', 'publicgold', 'miga'], tidak: ['fd', 'bon', 'cimbgold'] };
const syaOf = id => Object.keys(SYA_DEFAULT).find(k => SYA_DEFAULT[k].includes(id)) || 'semak';
const SYA_NOTE = {
  asnb: 'ASNB: Majlis Fatwa Kebangsaan memutuskan ASB dan ASN harus; ada pandangan lain. Ikut dana dan pegangan awak.',
  kwsp: 'KWSP: ikut pilihan akaun, Simpanan Shariah atau Konvensional.',
  stashaway: 'StashAway: ada portfolio Syariah, yang lain konvensional.',
  kripto: 'Aset digital: Majlis Penasihat Syariah SC membenarkan dagangan di bursa berdaftar; pandangan lain berbeza.',
};
const syaNote = x => SYA_NOTE[x.id] || SYA_NOTE[x.group] || (syaOf(x.id) === 'semak' ? 'Ikut dana, kaunter atau akaun yang dipilih. Semak dengan penyedia.' : '');
const syaBadge = k => `<em class="sya ${k}">${t(SYA[k])}</em>`;
const recSya = r => r.sya || syaOf(r.inv);
const invOf = id => invAll.find(x => x.id === id) || invAll[invAll.length - 1];
const INV_ICON = {
  prs: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  fd: '<rect x="4" y="6" width="16" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M12 9v1M7 20v-2M17 20v-2"/>',
  bursa: '<path d="M7 5v14M7 8h0M5.500 9h3v6h-3zM17 3v16M15.500 7h3v7h-3zM12 8v12M10.500 11h3v5h-3z"/>',
  sahamluar: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 2.500 3 13.500 0 16M12 4c-3 2.500-3 13.500 0 16"/>',
  etf: '<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
  reit: '<path d="M5 20V5h9v15M14 10h5v10M8 9h3M8 13h3M8 17h3M3 20h18"/>',
  unitlain: '<path d="M12 4a8 8 0 1 0 8 8h-8zM15 3.500A7 7 0 0 1 20.500 9H15z"/>',
  fdi: '<rect x="4" y="6" width="16" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M12 9v1M7 20v-2M17 20v-2"/>',
  bon: '<path d="M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h3"/>',
  sukuk: '<path d="M6 3h9l3 3v15H6zM9 9h6M9 13h6"/><circle cx="14" cy="17" r="2"/>',
  emasfizikal: '<path d="M8 8h8l2 5H6zM3 15h7l1.500 5h-10zM14 15h7l1.500 5h-10z"/>',
  hartanah: '<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6"/>',
  p2p: '<circle cx="7" cy="8" r="3"/><circle cx="17" cy="16" r="3"/><path d="M13 6h6v4M11 18H5v-4"/>',
  pelaburanlain: '<path d="M12 5v14M5 12h14"/>',
};
/* ikon app rasmi dari App Store, untuk mengenal platform; semua dana ASNB guna ikon myASNB */
const INV_LOGOS = ['aham', 'asnb', 'bursa', 'hata', 'kdi', 'kinetic', 'kwsp', 'luno', 'moomoo', 'mplus', 'mxglobal', 'mytheo', 'principal', 'publicgold', 'publicmutual', 'rakuten', 'sinegy', 'sspn', 'stashaway', 'th', 'versa', 'wahed', 'webull'];
const invImg = x => { const id = x.group === 'asnb' ? 'asnb' : x.id; return INV_LOGOS.includes(id) ? `<span class="logo"><img src="logos/${id}.jpg" alt=""></span>` : ''; };
const invLogo = x => bankLogo(x.logo) || invImg(x) || `<span class="logo invlogo" style="background:${x.colour}">${INV_ICON[x.id] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${INV_ICON[x.id]}</svg>` : x.short}</span>`;
const signed = sen => (sen > 0 ? '+' : sen < 0 ? '−' : '') + money(Math.abs(sen));
const pct = (gain, cost) => (cost && !db.hide ? ` (${gain > 0 ? '+' : ''}${(gain / cost * 100).toFixed(1)}%)` : '');
const gainClass = g => (g > 0 ? 'good' : g < 0 ? 'bad' : 'mute');

function invPicker(value) {
  const now = invOf(value);
  return `<button type="button" class="catfield" data-act="cat-open"><span class="ico">${invLogo(now)}</span><span class="mid"><small>${t('Jenis pelaburan')}</small><b>${t(now.name)}</b></span><span class="mute">›</span></button>
    <div class="catpick"><div class="sheet-head"><b>${t('Jenis pelaburan')}</b><button type="button" class="xbtn" data-act="cat-close" aria-label="${t('Tutup')}">✕</button></div>
    <div class="seg syaseg">${[['', 'Semua'], ['ya', 'Patuh'], ['tidak', 'Tidak patuh'], ['semak', 'Semak']].map(([k, label]) => `<button type="button" data-act="sya-filter" data-v="${k}" class="${k ? '' : 'on'}">${t(label)}</button>`).join('')}</div>
    ${INVEST.map(([group, title]) => `<div class="invgroup"><h3 class="invhead">${t(title)}</h3><div class="list">${invAll.filter(x => x.group === group).map(x => `<label class="item catrow" data-sya="${syaOf(x.id)}"><input type="radio" name="cat" value="${x.id}" data-act="cat-pick" ${x.id === value ? 'checked' : ''}><span class="ico">${invLogo(x)}</span><span class="mid"><b>${t(x.name)}</b>${syaBadge(syaOf(x.id))}</span><span class="tick">✓</span></label>`).join('')}</div></div>`).join('')}
    </div>`;
}

document.addEventListener('change', ev => {
  if (ev.target.name !== 'cat') return;
  const form = ev.target.form, sya = form?.querySelector('[name=sya]'); if (!sya) return;
  sya.value = syaOf(ev.target.value);
  form.querySelector('.syanote').textContent = t(syaNote(invOf(ev.target.value)));
});

function investForm(id) {
  const v = db.investments.find(x => x.id === id);
  openSheet(v ? t('Sunting pelaburan') : t('Pelaburan baru'), `
    ${invPicker(v?.inv || 'asb')}
    ${select(t('Status Syariah'), 'sya', Object.entries(SYA).map(([k, label]) => [k, t(label)]), v ? recSya(v) : syaOf('asb'))}
    <p class="small mute syanote">${t(syaNote(invOf(v?.inv || 'asb')))}</p>
    ${field(t('Nama (pilihan)'), 'name', v?.name, `maxlength="40" placeholder="${t('cth. Simpanan anak')}"`)}
    ${moneyField(t('Modal dilabur (RM)'), 'cost', v?.cost)}
    ${moneyField(t('Nilai sekarang (RM)'), 'value', v?.value)}
    ${v ? moneyField(t('Tambah modal baru (RM)'), 'add', 0) : ''}
    <p class="small mute" style="margin:0 4px 4px">${t('Kosongkan nilai sekarang jika sama dengan modal.')}</p>
  `, f => {
    const add = toSen(f.add || 0), cost = toSen(f.cost);
    const value = (f.value.trim() ? toSen(f.value) : cost) + add;
    if (cost + add <= 0 && value <= 0) return toast(t('Masukkan jumlah'));
    upsert('investments', { id: v?.id || uid(), space: v?.space || db.space, inv: f.cat, sya: f.sya, name: f.name.trim(), cost: Math.max(0, cost + add), value: Math.max(0, value), date: ymd() });
  }, v && (() => remove('investments', v.id, t('Padam rekod pelaburan ini?'))));
}

/* ---------- harga emas ----------
   Harga spot dunia: semasa dari gold-api.com (USD), sejarah harian dan kadar tukaran dari currency-api (jsDelivr).
   Hanya dibaca bila halaman emas dibuka; tiada data pengguna dihantar. Disimpan berasingan daripada data app. */
const GOLD_KEY = 'poketku-emas', OZ = 31.1034768;
const RANGES = { '1B': [30, 1], '3B': [90, 3], '1T': [360, 12] };
const gold = { range: '1B', busy: false, failed: false, tried: {}, data: { days: {}, live: null } };
try { const d = JSON.parse(localStorage.getItem(GOLD_KEY)); if (d?.days) gold.data = d; } catch (e) { /* cache rosak: ambil semula */ }

const dayAgo = n => ymd(new Date(Date.now() - n * 864e5));
const goldDates = range => { const [span, step] = RANGES[range], list = []; for (let n = span; n > 0; n -= step) list.push(dayAgo(n)); return list; };
async function getJSON(url) {
  const res = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout?.(15000) });
  if (!res.ok) throw new Error(res.status);
  return res.json();
}
async function goldDay(date) {
  if (gold.data.days[date]) return true;
  try {
    const d = await getJSON(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies/xau.min.json`);
    if (!(d.xau?.myr > 0 && d.xau?.usd > 0)) return false;
    gold.data.days[date] = [d.xau.myr, d.xau.usd];
    return true;
  } catch (e) { return false; }
}
const lastDay = () => Object.keys(gold.data.days).sort().pop();

async function goldSync(force) {
  const range = gold.range;
  if (gold.busy || (!force && Date.now() - (gold.tried[range] || 0) < 55000)) return;
  gold.busy = true; gold.tried[range] = Date.now();
  if (tab === 'emas') render();
  let live = false;
  try {
    /* kadar tukaran: hari terbaru yang sudah diterbitkan */
    for (let n = 0; n < 4; n++) if (await goldDay(dayAgo(n))) break;
    const want = goldDates(range).filter(d => !gold.data.days[d]);
    for (let i = 0; i < want.length; i += 6) await Promise.all(want.slice(i, i + 6).map(goldDay));
    const p = await getJSON('https://api.gold-api.com/price/XAU');
    if (p.price > 0) { gold.data.live = { usd: p.price, at: Date.now() }; live = true; }
  } catch (e) { /* tiada internet: guna simpanan */ }
  gold.failed = !live;
  const keep = dayAgo(400);
  Object.keys(gold.data.days).forEach(d => { if (d < keep) delete gold.data.days[d]; });
  try { localStorage.setItem(GOLD_KEY, JSON.stringify(gold.data)); } catch (e) { /* storan penuh: guna dalam memori */ }
  gold.busy = false;
  if (tab === 'emas') render();
  if (gold.range !== range) goldSync();
}
setInterval(() => { if (tab === 'emas' && !document.hidden) goldSync(); }, 60000);

/* RM segram */
function goldNow() {
  const day = lastDay(); if (!day) return null;
  const [myr, usd] = gold.data.days[day], live = gold.data.live;
  return live ? { g: live.usd * (myr / usd) / OZ, at: live.at } : { g: myr / OZ, day };
}
function goldSeries() {
  const pts = goldDates(gold.range).filter(d => gold.data.days[d]).map(d => ({ d, v: gold.data.days[d][0] / OZ }));
  const now = goldNow();
  if (now) pts.push({ d: ymd(new Date(now.at || Date.now())), v: now.g });
  return pts;
}
const rm = v => 'RM ' + v.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const goldDate = d => new Date(d + 'T00:00').toLocaleDateString(LANG === 'en' ? 'en-MY' : 'ms-MY', { day: 'numeric', month: 'short', year: 'numeric' });

const GW = 340, GH = 180, GT = 10, GB = 22, GR = 40;
function goldGeo(pts) {
  const vals = pts.map(p => p.v), lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo || hi * .02) * .12;
  const min = lo - pad, max = hi + pad;
  return { min, max, x: i => (i / (pts.length - 1)) * (GW - GR - 6) + 3, y: v => GT + (1 - (v - min) / (max - min)) * (GH - GT - GB) };
}
function goldChart(pts) {
  const g = goldGeo(pts), line = pts.map((p, i) => `${i ? 'L' : 'M'}${g.x(i).toFixed(1)} ${g.y(p.v).toFixed(1)}`).join('');
  const end = pts.length - 1, mid = end >> 1;
  return `<svg class="goldsvg" viewBox="0 0 ${GW} ${GH}" role="img" aria-label="${t('Carta harga emas segram')}">
    ${[.12, .5, .88].map(f => { const v = g.max - (g.max - g.min) * f, y = g.y(v).toFixed(1); return `<line class="grid" x1="0" x2="${GW - GR}" y1="${y}" y2="${y}"/><text x="${GW}" y="${+y + 4}" text-anchor="end">${Math.round(v)}</text>`; }).join('')}
    <path class="area" d="${line}L${g.x(end).toFixed(1)} ${GH - GB}L${g.x(0).toFixed(1)} ${GH - GB}Z"/><path class="line" d="${line}"/>
    ${[[0, 'start'], [mid, 'middle'], [end, 'end']].map(([i, a]) => `<text x="${g.x(i).toFixed(1)}" y="${GH - 5}" text-anchor="${a}">${new Date(pts[i].d + 'T00:00').toLocaleDateString(LANG === 'en' ? 'en-MY' : 'ms-MY', gold.range === '1T' ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' })}</text>`).join('')}
    <line class="cross" y1="${GT}" y2="${GH - GB}" x1="0" x2="0" hidden/><circle class="dot" cx="${g.x(end).toFixed(1)}" cy="${g.y(pts[end].v).toFixed(1)}" r="4.500"/>
  </svg>`;
}
/* sentuh atau gerakkan jari pada carta untuk baca harga pada tarikh itu */
function goldPoint(ev) {
  const svg = ev.target.closest?.('.goldsvg'); if (!svg) return;
  const pts = goldSeries(), g = goldGeo(pts), box = svg.getBoundingClientRect();
  const x = (ev.clientX - box.left) / box.width * GW;
  const i = Math.max(0, Math.min(pts.length - 1, Math.round((x - 3) / (GW - GR - 6) * (pts.length - 1))));
  const cross = svg.querySelector('.cross'), dot = svg.querySelector('.dot');
  cross.removeAttribute('hidden'); cross.setAttribute('x1', g.x(i)); cross.setAttribute('x2', g.x(i));
  dot.setAttribute('cx', g.x(i)); dot.setAttribute('cy', g.y(pts[i].v));
  document.getElementById('goldread').innerHTML = `<b>${rm(pts[i].v)}</b> · ${goldDate(pts[i].d)}`;
}
document.addEventListener('pointerdown', goldPoint);
document.addEventListener('pointermove', goldPoint);

/* ---------- panduan kewangan ----------
   Kos sara hidup daripada budget.js (Belanjawanku 2026). Had tahap dan sasaran dana kecemasan ialah panduan umum app ini.
   Semua kiraan dalam telefon. */
const GUIDE_ROWS = [ /* [nama, baris BW, kategori Poketku] */
  ['Makan & runcit', [0], ['makan', 'runcit']], ['Rumah / sewa', [1], ['rumah']], ['Pengangkutan', [2], ['kereta']], ['Bil & utiliti', [3], ['bil']],
  ['Kesihatan & penjagaan diri', [4, 5], ['sihat']], ['Penjagaan anak & pendidikan', [6], ['belajar']],
  ['Sosial, hiburan & hadiah', [8], ['hiburan', 'travel', 'beri']], ['Shopping & lain-lain', [7, 9], ['beli', 'lain', 'langgan', 'keluarga']],
];
const guideKids = p => (p.status === 'bujang' ? 0 : p.kids);
function guideColumn(p) {
  const kids = guideKids(p);
  if (p.status === 'kahwin') return kids ? Math.min(4, 2 + kids) : p.age >= 60 ? 6 : 2;
  if (p.status === 'tunggal' && kids) return kids > 1 ? 8 : 7;
  return p.age >= 60 ? 5 : p.car ? 1 : 0;
}
function guideCalc(p) {
  const [state, city, proxy] = BW_STATES.find(s => s[0] === p.state) || BW_STATES[3];
  const col = guideColumn(p), v = BW[city].map(row => row[col] * 100);
  const save = v[10], cost = sum(v, x => x) - save;
  const income = p.salary + (p.status === 'kahwin' ? p.spouse : 0);
  const free = income - cost - p.debt, ratio = (cost + p.debt) / income;
  const level = ratio <= .7 ? 'ya' : ratio <= 1 ? 'semak' : 'tidak';
  const months = p.months || (p.status === 'kahwin' || guideKids(p) ? 6 : 3);
  const target = cost * months, left = Math.max(0, target - p.saved);
  return { state, city, proxy, col, v, save, cost, income, free, ratio, level, months, target, left, eta: free > 0 ? Math.ceil(left / free) : 0 };
}
const LEVEL = { ya: 'Selesa', semak: 'Sederhana', tidak: 'Tak cukup' };
const ageTip = age => age < 30 ? 'Bawah 30: utamakan dana kecemasan dan elak hutang pengguna seperti kad kredit dan PayLater.'
  : age < 45 ? '30 hingga 44: semak perlindungan takaful atau insurans, dan mula simpan untuk pendidikan anak jika ada.'
  : age < 60 ? '45 hingga 59: fokus lunaskan hutang dan semak cukup tidak simpanan persaraan di KWSP.'
  : '60 ke atas: jaga aliran tunai bulanan. Angka warga emas tidak memasukkan simpanan baharu.';

function guideForm() {
  const p = db.guide || { status: 'bujang', car: true, kids: 0 };
  const wrap = (key, html) => `<div data-for="${key}">${html}</div>`;
  openSheet(t('Profil kewangan saya'), `
    ${field(t('Umur'), 'age', p.age || '', 'type="number" min="16" max="100" inputmode="numeric"')}
    ${select(t('Status'), 'status', [['bujang', t('Bujang')], ['kahwin', t('Berkahwin')], ['tunggal', t('Ibu/bapa tunggal')]], p.status)}
    ${wrap('kids', field(t('Bilangan anak yang ditanggung'), 'kids', p.kids || 0, 'type="number" min="0" max="20" inputmode="numeric"'))}
    ${moneyField(t('Gaji bersih sebulan (RM)'), 'salary', p.salary)}
    ${wrap('spouse', moneyField(t('Gaji bersih pasangan (RM)'), 'spouse', p.spouse))}
    ${select(t('Negeri'), 'state', [['', t('Pilih negeri')], ...BW_STATES.map(s => [s[0], s[0]])], p.state || '')}
    ${wrap('car', select(t('Kenderaan'), 'car', [['1', t('Ada kereta')], ['0', t('Pengangkutan awam')]], p.car ? '1' : '0'))}
    ${moneyField(t('Ansuran hutang lain sebulan (RM)'), 'debt', p.debt)}
    <p class="small mute" style="margin:-4px 4px 10px">${t('Contoh: PTPTN, kad kredit, pinjaman peribadi, PayLater. Jangan masukkan sewa rumah atau ansuran kereta.')}</p>
    ${moneyField(t('Simpanan kecemasan sedia ada (RM)'), 'saved', p.saved)}
  `, f => {
    const age = parseInt(f.age, 10), salary = toSen(f.salary), spouse = toSen(f.spouse || 0);
    if (!(age >= 16 && age <= 100)) return toast(t('Isi umur antara 16 hingga 100'));
    if (salary + (f.status === 'kahwin' ? spouse : 0) <= 0) return toast(t('Isi gaji bersih'));
    if (!f.state) return toast(t('Pilih negeri'));
    db.guide = { age, status: f.status, kids: Math.max(0, parseInt(f.kids, 10) || 0), salary, spouse, state: f.state, car: f.car === '1',
      debt: Math.max(0, toSen(f.debt || 0)), saved: Math.max(0, toSen(f.saved || 0)), months: db.guide?.months || 0 };
    done(t('Disimpan'));
  });
  guideFields(sheet.querySelector('form'));
}
/* tunjuk hanya soalan yang berkaitan */
function guideFields(form) {
  const status = form.querySelector('[name=status]').value, age = +form.querySelector('[name=age]').value;
  const show = { kids: status !== 'bujang', spouse: status === 'kahwin', car: status === 'bujang' && !(age >= 60) };
  form.querySelectorAll('[data-for]').forEach(el => { el.hidden = !show[el.dataset.for]; });
}
document.addEventListener('input', ev => {
  const form = ev.target.form;
  if (form?.querySelector('[data-for]')) guideFields(form);
});

function guidePage() {
  const p = db.guide;
  const head = `<header><button class="link" data-tab="lagi">‹ ${t('Lagi')}</button></header><h1 style="margin-bottom:14px">${t('Panduan kewangan')}</h1>`;
  const foot = `<p class="small mute" style="margin:12px 4px 0">${t('Panduan umum, bukan nasihat kewangan berlesen. Kos sara hidup daripada Belanjawanku 2026 (SWRC, Universiti Malaya).')}</p>`;
  if (!p) return `${head}${empty(t('Isi umur, status, gaji dan negeri. App kira kos sara hidup, berapa boleh disimpan dan langkah seterusnya.'))}
    <button class="btn" data-act="guide-edit">${t('Mula isi')}</button>${foot}`;

  const r = guideCalc(p);
  const month = ym(), spent = cats => sum(db.entries.filter(e => e.space === 'peribadi' && e.type === 'expense' && e.date.startsWith(month) && cats.includes(e.cat)));
  const rows = [...GUIDE_ROWS.map(([name, idx, cats]) => [name, sum(idx, i => r.v[i]), spent(cats)]), ['Ansuran lain', p.debt, spent(['hutang'])]].filter(x => x[1] || x[2]);
  const actual = sum(rows, x => x[2]);
  const status = { bujang: t('Bujang'), kahwin: t('Berkahwin'), tunggal: t('Ibu/bapa tunggal') }[p.status];
  const line = (label, value, cls = '') => `<div class="gline"><span>${label}</span><b class="num ${cls}">${value}</b></div>`;
  const step = (n, title, body) => `<div class="box gstep"><i>${n}</i><div><b>${title}</b>${body}</div></div>`;
  const big = [...rows].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => `${t(x[0])} ${money(x[1])}`).join(', ');
  const starter = 100000;
  const emergency = `<div class="seg gseg">${[3, 6].map(m => `<button data-act="guide-months" data-v="${m}" class="${r.months === m ? 'on' : ''}">${t('{n} bulan', { n: m })}</button>`).join('')}</div>
    <p>${t('Sasaran {a}. Ada sekarang {b}.', { a: `<b class="num">${money(r.target)}</b>`, b: money(p.saved) })}</p>
    <div class="bar"><i style="width:${Math.min(100, r.target ? p.saved / r.target * 100 : 0)}%"></i></div>
    <p class="small mute">${!r.left ? t('Sasaran dah cukup. Teruskan simpan untuk matlamat lain.')
      : r.eta ? t('Lebih kurang {n} bulan lagi kalau simpan {v} sebulan.', { n: r.eta, v: money(r.free) })
      : t('Belum boleh dikira sebab tiada baki bulanan.')}${p.saved < starter ? ' ' + t('Sasaran pertama: {v}.', { v: money(starter) }) : ''}</p>`;

  return `${head}
    <div class="box">
      <div class="gtop"><span class="small mute">${t('{n} tahun', { n: p.age })} · ${status}${guideKids(p) ? ' · ' + t('{n} anak', { n: guideKids(p) }) : ''} · ${r.state}</span><button class="link" data-act="guide-edit">${t('Ubah')}</button></div>
      <div class="small mute">${r.free > 0 ? t('Boleh disimpan sebulan') : t('Kurang sebulan')}</div>
      <div class="big num ${r.free > 0 ? '' : 'bad'}">${money(Math.abs(r.free))}</div>
      <em class="sya ${r.level}">${t(LEVEL[r.level])} · ${t('kos {n}% daripada gaji', { n: Math.round(r.ratio * 100) })}</em>
      <div class="glines">${line(t('Gaji bersih'), money(r.income))}${line(t('Kos sara hidup ({city})', { city: BW_CITY[r.city] }), money(r.cost))}${p.debt ? line(t('Ansuran lain'), money(p.debt)) : ''}</div>
    </div>
    <h2>${t('3 langkah awak')}</h2>
    ${r.free > 0
      ? step(1, t('Simpan dulu'), `<p>${t('Setiap kali gaji masuk, asingkan {v} sebelum belanja.', { v: `<b class="num">${money(r.free)}</b>` })}</p>${r.save ? `<p class="small mute">${t('Panduan minimum: {v} sebulan.', { v: money(r.save) })}</p>` : ''}`)
      : step(1, t('Rapatkan jurang dulu'), `<p>${t('Kurangkan belanja atau tambah pendapatan sekurang-kurangnya {v} sebulan.', { v: `<b class="num">${money(Math.max(0, -r.free))}</b>` })}</p><p class="small mute">${t('Semak tiga yang terbesar: {v}.', { v: big })}</p>${p.debt ? `<p class="small mute">${t('Kalau ansuran membebankan, AKPK beri kaunseling kewangan percuma.')}</p>` : ''}`)}
    ${step(2, t('Dana kecemasan'), emergency)}
    ${step(3, t('Semak setiap bulan'), `<p>${t('Rekod belanja dalam Poketku, lepas tu banding dengan bajet di bawah.')}</p>`)}
    <h2>${t('Bajet panduan vs belanja bulan ini')}</h2>
    <div class="box">${rows.map(([name, guide, used]) => `<div class="share"><div class="top"><b class="small">${t(name)}</b><span class="small num ${used > guide ? 'bad' : 'mute'}">${money(used)} / ${money(guide)}</span></div><div class="bar"><i class="${used > guide ? 'over' : ''}" style="width:${guide ? Math.min(100, used / guide * 100) : used ? 100 : 0}%"></i></div></div>`).join('')}
      <div class="gline gsum"><span>${t('Jumlah')}</span><b class="num">${money(actual)} / ${money(r.cost + p.debt)}</b></div></div>
    <div class="box small">${t(ageTip(p.age))}</div>
    ${p.debt && r.free > 0 && p.debt / r.income > .4 ? `<div class="box small bad">${t('Ansuran lain melebihi 40% gaji. Elak hutang baharu; AKPK beri kaunseling percuma.')}</div>` : ''}
    ${guideKids(p) > 2 ? `<p class="small mute" style="margin:6px 4px 0">${t('Data hanya sehingga 2 anak, jadi kos sebenar awak mungkin lebih tinggi.')}</p>` : ''}
    ${r.proxy ? `<p class="small mute" style="margin:6px 4px 0">${t('{state} tiada dalam kajian, jadi angka {city} digunakan.', { state: r.state, city: BW_CITY[r.city] })}</p>` : ''}
    ${foot}
    <p class="small mute" style="margin:6px 4px 0">${t('Angka untuk kawasan bandar; luar bandar mungkin lebih murah. Bujang dikira sewa bilik.')}</p>`;
}

const views = {
  panduan: guidePage,

  emas() {
    setTimeout(goldSync);
    const now = goldNow(), pts = goldSeries();
    const diff = pts.length > 1 ? pts[pts.length - 1].v - pts[0].v : 0;
    const status = !now ? '' : now.at
      ? `${gold.failed ? t('Tiada sambungan. Harga terakhir') : t('Dikemas kini')} ${new Date(now.at).toLocaleString(LANG === 'en' ? 'en-MY' : 'ms-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}`
      : t('Harga penutup {d}', { d: goldDate(now.day) });
    return `<header><button class="link" data-tab="pelaburan">‹ ${t('Pelaburan')}</button><button class="link" data-act="gold-refresh">${gold.busy ? t('Mengemas kini…') : t('Kemas kini')}</button></header>
      <h1 style="margin-bottom:14px">${t('Harga emas')}</h1>
      ${now ? `<div class="box"><div class="small mute">${t('Emas 999.9 · segram')}</div><div class="big num">${rm(now.g)}</div>
        <div class="small mute num">${t('{v} seauns', { v: rm(now.g * OZ) })}</div><div class="small mute">${status}</div></div>` : ''}
      <div class="seg goldseg">${Object.keys(RANGES).map(k => `<button data-act="gold-range" data-v="${k}" class="${gold.range === k ? 'on' : ''}">${t(k === '1B' ? '1 bulan' : k === '3B' ? '3 bulan' : '1 tahun')}</button>`).join('')}</div>
      ${pts.length > 1 ? `<div class="box goldbox"><div class="small num"><b class="${gainClass(diff)}">${diff > 0 ? '▲ +' : diff < 0 ? '▼ −' : ''}${rm(Math.abs(diff))} (${(diff / pts[0].v * 100).toFixed(1)}%)</b> <span class="mute">· ${t('sejak {d}', { d: goldDate(pts[0].d) })}</span></div>
        <div class="small mute num" id="goldread">${t('Sentuh carta untuk baca harga')}</div>${goldChart(pts)}</div>
        <details class="box goldtable"><summary>${t('Jadual harga')}</summary>${pts.slice().reverse().map(p => `<div><span>${goldDate(p.d)}</span><b class="num">${rm(p.v)}</b></div>`).join('')}</details>`
      : empty(gold.busy ? t('Sedang ambil harga…') : t('Harga tidak dapat diambil. Semak internet dan cuba lagi.'))}
      <p class="small mute" style="margin:12px 4px 0">${t('Harga spot pasaran dunia, ditukar ke ringgit. Harga jual di kedai dan bank lebih tinggi, harga belian balik lebih rendah.')}</p>
      <p class="small mute" style="margin:6px 4px 0">${t('Sumber: gold-api.com dan currency-api. Harga rasmi Kijang Emas: laman BNM.')}</p>`;
  },

  pelaburan() {
    const list = inSpace('investments').slice().sort((a, b) => b.value - a.value);
    const value = sum(list, x => x.value), cost = sum(list, x => x.cost), gain = value - cost;
    const groups = INVEST.map(([group, title]) => [title, sum(list.filter(x => invOf(x.inv).group === group), x => x.value)])
      .filter(g => g[1] > 0).sort((a, b) => b[1] - a[1]);
    const now = goldNow();
    return `${back(t('Pelaburan'))}
      <button class="item goldlink" data-tab="emas"><span class="logo invlogo" style="background:#a16207">Au</span><span class="mid"><b>${t('Harga emas')}</b><span>${now ? t('{v} segram', { v: rm(now.g) }) : t('Carta harga semasa')}</span></span><span class="mute">›</span></button>
      <div class="box"><div class="small mute">${t('Nilai sekarang')} <button class="link" data-act="hide" style="padding:0 0 0 8px">${db.hide ? t('Tunjuk') : t('Sorok')}</button></div>
        <div class="big num" data-sen="${value}">${money(value)}</div>
        <div class="small num mute">${t('Modal {v}', { v: money(cost) })} · <b class="${gainClass(gain)}">${signed(gain)}${pct(gain, cost)}</b></div></div>
      ${groups.length > 1 ? `<div class="box">${groups.map(([title, v]) => `<div class="share"><div class="top"><b class="small">${t(title)}</b><span class="small mute num">${db.hide ? '' : Math.round(v / value * 100) + '% · '}${money(v)}</span></div><div class="bar"><i style="width:${v / value * 100}%"></i></div></div>`).join('')}</div>` : ''}
      ${list.length ? Object.keys(SYA).map(k => {
        const part = list.filter(x => recSya(x) === k); if (!part.length) return '';
        const total = sum(part, x => x.value);
        return `<div class="day syahead ${k}"><span>${t(SYA[k])}</span><span class="num">${db.hide || !value ? '' : Math.round(total / value * 100) + '% · '}${money(total)}</span></div><div class="list">${part.map(x => {
          const kind = invOf(x.inv), g = x.value - x.cost;
          return `<button class="item" data-act="edit-invest" data-id="${x.id}">${invLogo(kind)}<span class="mid"><b>${esc(x.name || t(kind.name))}</b><span>${x.name ? t(kind.name) : t(kind.title)}</span></span>
            <span class="amt num">${money(x.value)}<small class="${gainClass(g)}">${g ? signed(g) + pct(g, x.cost) : ''}</small></span></button>`;
        }).join('')}</div>`;
      }).join('') : empty(t('Rekod ASB, Tabung Haji, KWSP, saham, emas atau apa-apa pelaburan awak.'))}
      <button class="btn" data-act="edit-invest">${t('+ Tambah pelaburan')}</button>
      <p class="small mute" style="margin:12px 4px 0">${t('Untuk rekod sahaja, bukan cadangan pelaburan. Semak lesen di laman SC atau BNM sebelum melabur.')}</p>
      <p class="small mute" style="margin:6px 4px 0">${t('Label Syariah ialah panduan umum setakat Disember 2026, bukan fatwa. Semak dengan penyedia.')}</p>`;
  },
  utama() {
    const accs = accounts();
    ui.card = Math.max(0, Math.min(ui.card || 0, db.compact && accs.length ? accs.length - 1 : accs.length));
    const [k, msg, go] = insight();
    const hi = db.name ? t('Hai, {name}', { name: esc(db.name) }) : 'Poketku';
    const bills = sum(inSpace('bills').filter(b => !isPaid(b)));
    const total = sum(accs, balance);
    return `<header class="greet"><h1>${hi}</h1>${spaceSwitch()}</header>
      <button class="banner" ${go ? `data-tab="${go}"` : 'data-act="add-entry"'}><small>${k}</small><b>${msg}</b></button>
      <div id="accounts">${db.compact && accs.length ? compactHTML(accs, total, bills) : `<div class="total"><span class="mute">${t('Baki keseluruhan')}</span> <b class="num" data-sen="${total}">${money(total)}</b>
        <button class="link" data-act="hide">${db.hide ? t('Tunjuk') : t('Sorok')}</button>
        <button class="iconbtn small-btn" data-act="compact" aria-label="${t('Kecilkan jadi senarai')}" title="${t('Kecilkan jadi senarai')}">${ICON_LIST}</button>
        <div class="mute small num">${t('{v} selepas bil belum bayar', { v: money(total - bills) })}</div></div>
      ${deckHTML(accs, total)}`}</div>
      <div class="shortcuts">
        <button data-act="scan"><svg viewBox="0 0 24 24"><path d="M4 8V5h4M16 5h4v3M20 16v3h-4M8 19H4v-3M7 12h10"/></svg>${t('Imbas')}</button>
        <button data-tab="bil"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>${t('Bil')}</button>
        <button data-tab="bajet"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.500 9H15z"/></svg>${t('Bajet')}</button>
        <button data-act="split"><svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2.500 20a5.500 5.500 0 0 1 11 0M14 20a4.500 4.500 0 0 1 7.500-3"/></svg>${t('Split bil')}</button>
        <button data-tab="laporan"><svg viewBox="0 0 24 24"><path d="M5 20v-8M12 20V4M19 20v-11"/></svg>${t('Laporan')}</button>
        <button data-tab="pelaburan"><svg viewBox="0 0 24 24"><path d="m3 17 6-6 4 4 8-8M15 7h6v6"/></svg>${t('Pelaburan')}</button>
        <button class="wide" data-tab="panduan"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/></svg>${t('Panduan kewangan')}</button>
      </div>
      <div id="recent">${recentHTML()}</div>`;
  },

  transaksi() {
    return `${header(t('Transaksi'))}
      <input class="search" id="q" type="search" placeholder="${t('Cari nota, kategori, akaun…')}" value="${esc(ui.q)}">
      <div class="seg wide">${[['semua', t('Semua')], ['expense', t('Keluar')], ['income', t('Masuk')], ['transfer', t('Pindah')]]
        .map(([v, lbl]) => `<button data-act="filter" data-v="${v}" class="${ui.type === v ? 'on' : ''}">${lbl}</button>`).join('')}</div>
      <div id="results">${results()}</div>`;
  },

  matlamat() {
    const month = ym(), budgets = db.budgets[db.space], kinds = debtKinds();
    const spentOn = c => sum(entries().filter(e => e.type === 'expense' && e.cat === c && e.date.startsWith(month)));
    const bills = inSpace('bills').slice().sort((a, b) => a.day - b.day);
    const debts = inSpace('debts');
    const loans = debts.filter(d => d.kind === 'pinjaman' || d.kind === 'paylater');
    const people = debts.filter(d => d.kind === 'saya' || d.kind === 'orang');
    const debtRow = d => progressRow('edit-debt', d.id, esc(d.name), money(Math.max(0, d.total - d.paid)), d.paid / d.total * 100,
      `${kinds[d.kind]} · ${t('dibayar {a} daripada {b}', { a: money(d.paid), b: money(d.total) })}`);
    const card = (id, title, act, kind, body, lead, hint) => `<section class="gcard" id="${id}">
      <div class="ghead"><h3>${title}</h3><button class="plus" data-act="${act}" ${kind ? `data-v="${kind}"` : ''} aria-label="${t('Tambah')}: ${title}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div>
      ${body || `<p class="mute"><b>${lead}</b> ${hint}</p>`}</section>`;
    const current = ui.goal || 'g-spend';
    return `${header(t('Matlamat'))}
      <p class="mute" style="margin:-8px 2px 12px">${t('Rancang, simpan dan selesaikan hutang')}</p>
      <div class="seg wide goal-tabs">${[['g-spend', t('Belanja')], ['g-save', t('Simpan')], ['g-owe', t('Hutang')], ['g-people', t('Orang')]]
        .map(([v, lbl]) => `<button data-act="jump" data-v="${v}" class="${current === v ? 'on' : ''}">${lbl}</button>`).join('')}</div>
      ${card('g-spend', t('Bajet bulanan'), 'edit-budget', '',
        Object.keys(budgets).map(c => {
          const lim = budgets[c], spent = spentOn(c);
          return progressRow('edit-budget', c, `${catOf(c)[1]} ${catOf(c)[2]}`, money(Math.abs(lim - spent)), spent / lim * 100,
            `${spent > lim ? t('Lebih {v}', { v: money(spent - lim) }) : t('Baki {v}', { v: money(lim - spent) })} · ${t('{a} daripada {b}', { a: money(spent), b: money(lim) })}`, spent > lim);
        }).join(''),
        t('Rancang bulan ini.'), t('Tetapkan had belanja ikut kategori.'))}
      ${card('g-subs', t('Langganan & bil'), 'edit-bill', '',
        bills.length ? `<p class="small mute num">${t('{v} sebulan', { v: money(sum(bills)) })}</p><div class="rows">${bills.map(billRow).join('')}</div>` : '',
        t('Tiada langganan.'), t('Jejak tarikh bayaran dan kos bulanan.'))}
      ${card('g-save', t('Matlamat simpanan'), 'edit-goal', '',
        inSpace('goals').map(g => progressRow('edit-goal', g.id, esc(g.name), Math.min(100, Math.round(g.saved / g.target * 100)) + '%', g.saved / g.target * 100,
          t('{a} daripada {b} · baki {c}', { a: money(g.saved), b: money(g.target), c: money(Math.max(0, g.target - g.saved)) }))).join(''),
        t('Pilih sesuatu untuk disimpan.'), t('Tetapkan sasaran dan rekod duit yang ditambah.'))}
      ${card('g-owe', t('Pinjaman & BNPL'), 'edit-debt', 'pinjaman', loans.map(debtRow).join(''),
        t('Tiada pinjaman atau BNPL.'), t('Jejak Atome, SPayLater, Grab dan pembiayaan bank.'))}
      ${card('g-people', t('Siapa hutang siapa'), 'edit-debt', 'orang', people.map(debtRow).join(''),
        t('Tiada hutang direkod.'), t('Catat duit yang dipinjamkan atau dipinjam.'))}`;
  },

  lagi() {
    const net = sum(db.accounts, balance) + sum(db.goals, g => g.saved) + sum(db.investments, x => x.value)
      + sum(db.debts, d => (d.kind === 'orang' ? 1 : -1) * Math.max(0, d.total - d.paid));
    const row = (ico, title, sub, attr) => `<button class="item" ${attr}><span class="ico">${ico}</span><span class="mid"><b>${title}</b><span>${sub}</span></span><span class="mute">›</span></button>`;
    return `${header(t('Lagi'), langSwitch())}
      <div class="box"><div class="small mute">${t('Nilai bersih (semua ruang)')}</div><div class="big num">${money(net)}</div>
        <div class="small mute">${t('Akaun + simpanan matlamat + pelaburan − hutang. Jangan kira duit sama dua kali.')}</div></div>
      <div class="list">
        ${row('🧾', t('Bil & langganan'), t('Senarai bayar bulan ini'), 'data-tab="bil"')}
        ${row('🎯', t('Bajet bulanan'), t('Had belanja ikut kategori'), 'data-tab="bajet"')}
        ${row('📊', t('Laporan'), t('Duit pergi ke mana, eksport CSV'), 'data-tab="laporan"')}
        ${row('🧭', t('Panduan kewangan'), t('Kira ikut gaji, status dan negeri'), 'data-tab="panduan"')}
        ${row('📈', t('Pelaburan'), t('ASB, Tabung Haji, saham, emas dan lain-lain'), 'data-tab="pelaburan"')}
        ${row('💳', t('Hutang & pinjaman'), t('Loan, PayLater, siapa hutang siapa'), 'data-tab="hutang"')}
        ${row('🍽️', t('Split bil'), t('Bahagi bil ramai-ramai'), 'data-act="split"')}
      </div>
      <h2>${t('Penampilan')}</h2>
      <div class="box look">
        <div class="small mute">${t('Warna tema')}</div>
        <div class="swatches">
          ${THEMES.map(([hex, name]) => `<button data-act="theme" data-v="${hex}" class="${!heroTheme() && theme() === hex ? 'on' : ''}" style="--sw:${hex}" aria-label="${t(name)}" title="${t(name)}"></button>`).join('')}
          <label class="custom ${heroTheme() || THEMES.some(x => x[0] === theme()) ? '' : 'on'}" title="${t('Warna sendiri')}"><input type="color" id="theme-custom" value="${theme()}" aria-label="${t('Warna sendiri')}"></label>
        </div>
        ${themeFolders()}
        <div class="opt"><span>${t('Animasi')}</span>
          <div class="seg">${[['1', t('Hidup')], ['0', t('Mati')]].map(([v, lbl]) => `<button data-act="anim" data-v="${v}" class="${(db.anim !== false) === (v === '1') ? 'on' : ''}">${lbl}</button>`).join('')}</div></div>
      </div>
      <h2>${t('Pasang & kongsi')}</h2>
      <div class="list">
        ${row('📲', t('Pasang di telefon'), t('Langkah untuk iPhone dan Android'), 'data-act="install"')}
        ${row('🔗', t('Kongsi app'), t('Hantar link kepada kawan'), 'data-act="share-app"')}
      </div>
      <h2>${t('Data')}</h2>
      <div class="list">
        ${row('👤', t('Nama saya'), esc(db.name || t('Belum ditetapkan')), 'data-act="name"')}
        ${row('⬇️', t('Simpan sandaran'), db.lastBackup ? t('Terakhir: {d}', { d: dayLabel(db.lastBackup) }) : t('Belum pernah. Disyorkan.'), 'data-act="backup"')}
        ${row('⬆️', t('Pulihkan sandaran'), t('Ganti data dengan fail .json'), 'data-act="restore"')}
        ${row('📋', t('Salin sandaran'), t('Salin sebagai teks (tampal di telefon lain)'), 'data-act="copy-backup"')}
        ${row('📥', t('Tampal sandaran'), t('Pulihkan dari teks yang disalin'), 'data-act="paste-backup"')}
        ${row('🗑️', t('Padam semua data'), t('Mula semula dari kosong'), 'data-act="wipe"')}
      </div>
      <p class="small mute" style="margin:14px 4px">${t('Data disimpan dalam telefon ini sahaja. Tiada akaun, tiada server. Buat sandaran sekali-sekala.')}</p>`;
  },

  bil() {
    const bills = inSpace('bills').slice().sort((a, b) => a.day - b.day);
    return `${back(t('Bil & langganan'))}
      <div class="box"><div class="small mute">${t('Belum dibayar bulan {m}', { m: monthName(new Date()) })}</div>
        <div class="big num">${money(sum(bills.filter(b => !isPaid(b))))}</div></div>
      ${bills.length ? `<div class="list">${bills.map(billRow).join('')}</div>` : empty(t('Tambah sewa, bil elektrik, internet, langganan…'))}
      <button class="btn" data-act="edit-bill">${t('+ Bil baru')}</button>`;
  },

  bajet() {
    const b = db.budgets[db.space], month = ym();
    const spentOn = c => sum(entries().filter(e => e.type === 'expense' && e.cat === c && e.date.startsWith(month)));
    const rows = Object.keys(b).map(c => [c, b[c], spentOn(c)]);
    return `${back(t('Bajet {m}', { m: monthName(new Date()) }))}
      ${rows.length ? `<div class="box"><div class="small mute">${t('Baki bajet')}</div><div class="big num">${money(sum(rows, r => r[1]) - sum(rows, r => r[2]))}</div></div>` : ''}
      ${rows.map(([c, lim, spent]) => `<button class="box" data-act="edit-budget" data-id="${c}">
        <div class="top"><b>${catOf(c)[1]} ${catOf(c)[2]}</b><span class="small num ${spent > lim ? 'bad' : 'mute'}">${spent > lim ? t('Lebih {v}', { v: money(spent - lim) }) : t('Baki {v}', { v: money(lim - spent) })}</span></div>
        <div class="bar"><i class="${spent > lim ? 'over' : ''}" style="width:${Math.min(100, spent / lim * 100)}%"></i></div>
        <div class="small mute num">${t('{a} daripada {b}', { a: money(spent), b: money(lim) })}</div></button>`).join('') || empty(t('Tetapkan had bulanan untuk makan, minyak, shopping…'))}
      <button class="btn" data-act="edit-budget">${t('+ Bajet kategori')}</button>`;
  },

  laporan() {
    const [from, to, label] = range();
    const list = entries().filter(e => e.date >= from && e.date <= to);
    const out = list.filter(e => e.type === 'expense'), inc = sum(list.filter(e => e.type === 'income')), spent = sum(out);
    const cats = {};
    out.forEach(e => { cats[e.cat] = (cats[e.cat] || 0) + e.amt; });
    return `${back(t('Laporan'))}
      <div class="seg wide">${[['minggu', t('Minggu')], ['bulan', t('Bulan')], ['suku', t('Suku')], ['tahun', t('Tahun')]]
        .map(([v, lbl]) => `<button data-act="period" data-v="${v}" class="${ui.period === v ? 'on' : ''}">${lbl}</button>`).join('')}</div>
      <header><button class="link" data-act="step" data-v="-1">‹ ${t('Sebelum')}</button><b>${label}</b><button class="link" data-act="step" data-v="1">${t('Lepas')} ›</button></header>
      <div class="box"><div class="small mute">${t('Belanja')}</div><div class="big num">${money(spent)}</div>
        <div class="small num"><span class="good">${t('Masuk {v}', { v: money(inc) })}</span> · ${t('Lebihan {v}', { v: money(inc - spent) })}</div></div>
      ${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="box">
        <div class="top"><b>${catOf(c)[1]} ${catOf(c)[2]}</b><b class="num">${money(v)}</b></div>
        <div class="bar"><i style="width:${v / spent * 100}%"></i></div><div class="small mute">${Math.round(v / spent * 100)}%</div></div>`).join('') || empty(t('Tiada belanja dalam tempoh ini.'))}
      <button class="btn ghost" data-act="csv">${t('Eksport CSV (tempoh ini)')}</button>`;
  },

  hutang() {
    const debts = inSpace('debts'), kinds = debtKinds();
    return `${back(t('Hutang & pinjaman'))}
      ${debts.map(d => {
        const left = Math.max(0, d.total - d.paid), p = Math.min(100, d.paid / d.total * 100);
        return `<button class="box" data-act="edit-debt" data-id="${d.id}">
          <div class="top"><b>${esc(d.name)}</b><b class="num">${money(left)}</b></div>
          <div class="bar"><i style="width:${p}%"></i></div>
          <div class="small mute num">${kinds[d.kind]} · ${t('dibayar {a} daripada {b}', { a: money(d.paid), b: money(d.total) })}</div></button>`;
      }).join('') || empty(t('Rekod loan kereta, PayLater, atau duit yang dipinjamkan.'))}
      <button class="btn" data-act="edit-debt">${t('+ Rekod hutang')}</button>`;
  },
};

function results() {
  const q = ui.q.trim().toLowerCase();
  const list = entries().filter(e => (ui.type === 'semua' || e.type === ui.type) &&
    (!q || [e.note, e.type === 'transfer' ? t('Pindahan') : catOf(e.cat)[2], accName(db.accounts.find(a => a.id === e.acc)), (e.amt / 100).toFixed(2)]
      .join(' ').toLowerCase().includes(q))).sort(byNewest);
  if (!list.length) return empty(t('Tiada rekod.'));
  const days = {};
  list.forEach(e => (days[e.date] ||= []).push(e));
  return Object.entries(days).map(([d, es]) => {
    const net = sum(es, e => e.type === 'income' ? e.amt : e.type === 'expense' ? -e.amt : 0);
    return `<div class="day"><span>${dayLabel(d)}</span><span class="num">${money(net)}</span></div><div class="list">${es.map(entryRow).join('')}</div>`;
  }).join('');
}

function range() {
  const n = new Date(), o = ui.offset, y = n.getFullYear(), m = n.getMonth();
  let a, b, label;
  const short = d => d.toLocaleDateString(loc(), { day: 'numeric', month: 'short' });
  if (ui.period === 'minggu') {
    a = new Date(y, m, n.getDate() - (n.getDay() + 6) % 7 + o * 7);
    b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6);
    label = `${short(a)} – ${short(b)}`;
  } else if (ui.period === 'bulan') {
    a = new Date(y, m + o, 1); b = new Date(y, m + o + 1, 0);
    label = a.toLocaleDateString(loc(), { month: 'long', year: 'numeric' });
  } else if (ui.period === 'suku') {
    a = new Date(y, Math.floor(m / 3) * 3 + o * 3, 1); b = new Date(a.getFullYear(), a.getMonth() + 3, 0);
    label = t('Suku {n} {y}', { n: a.getMonth() / 3 + 1, y: a.getFullYear() });
  } else {
    a = new Date(y + o, 0, 1); b = new Date(y + o, 11, 31);
    label = String(y + o);
  }
  return [ymd(a), ymd(b), label];
}

/* "Hai, nama" sentiasa sebaris: kecilkan sedikit; kalau masih tak muat, butang ruang turun ke bawah */
function fitGreeting() {
  const head = view.querySelector('header.greet'); if (!head) return;
  const h = head.querySelector('h1');
  head.classList.remove('stack'); h.style.fontSize = '';
  const base = parseFloat(getComputedStyle(h).fontSize);
  const shrink = min => {
    let size = base; h.style.fontSize = '';
    while (h.scrollWidth > h.clientWidth && size > min) h.style.fontSize = `${--size}px`;
    return h.scrollWidth <= h.clientWidth;
  };
  if (!shrink(base * 0.8)) { head.classList.add('stack'); shrink(16); }
}
addEventListener('resize', fitGreeting);

function render(enter = false) {
  syncLang();
  syncTheme();
  document.documentElement.classList.toggle('no-anim', db.anim === false);
  view.classList.toggle('enter', enter);
  view.innerHTML = views[tab]();
  layoutDeck(ui.card || 0, false);
  fitGreeting();
  if (enter) countUp();
  const main = ['utama', 'transaksi', 'matlamat'].includes(tab) ? tab : 'lagi';
  document.querySelectorAll('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === main));
}

/* ---------- sheets / forms ---------- */
let onSubmit = null, onDelete = null;

function openSheet(title, body, submit, del, label = t('Simpan')) {
  onSubmit = submit; onDelete = del || null;
  sheet.innerHTML = `<form novalidate>
    <div class="sheet-head"><b>${title}</b><button type="button" class="link" data-act="close">${t('Tutup')}</button></div>
    ${body}
    ${submit ? `<button class="btn">${label}</button>` : ''}
    ${del ? `<button type="button" class="btn danger" data-act="delete">${t('Padam')}</button>` : ''}
  </form>`;
  clearTimeout(closeSheet.timer);
  sheet.classList.remove('closing');
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
function closeSheet() {
  if (!sheet.open) return;
  if (!motion()) return sheet.close();
  onSubmit = onDelete = null;
  sheet.classList.add('closing');
  closeSheet.timer = setTimeout(() => { sheet.classList.remove('closing'); sheet.close(); }, 180);
}
const done = msg => { save(); closeSheet(); render(); if (msg) toast(msg); };

const field = (label, name, value = '', attrs = '') => `<label class="f">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
const moneyField = (label, name, sen, cls = '') => field(label, name, sen ? (sen / 100).toFixed(2) : '', `inputmode="decimal" placeholder="0.00" autocomplete="off" class="${cls}"`);
const select = (label, name, opts, value) => `<label class="f">${label}<select name="${name}">${opts.map(([v, lbl]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select></label>`;
/* Baris "Kategori" yang membuka senarai penuh di dalam borang */
const catPicker = (list, value) => {
  const now = list.find(c => c[0] === value);
  return `<button type="button" class="catfield" data-act="cat-open"><span class="ico">${now[1]}</span><span class="mid"><small>${t('Kategori')}</small><b>${now[2]}</b></span><span class="mute">›</span></button>
    <div class="catpick"><div class="sheet-head"><b>${t('Kategori')}</b><button type="button" class="xbtn" data-act="cat-close" aria-label="${t('Tutup')}">✕</button></div>
    <div class="list">${list.map(([id, ico, lbl]) => `<label class="item catrow"><input type="radio" name="cat" value="${id}" data-act="cat-pick" ${id === value ? 'checked' : ''}><span class="ico">${ico}</span><span class="mid"><b>${lbl}</b></span><span class="tick">✓</span></label>`).join('')}</div></div>`;
};
function closeCats() {
  const form = sheet.querySelector('form');
  form.classList.remove('picking');
  sheet.scrollTop = closeCats.top || 0;
  const field = form.querySelector('.catfield');
  const row = form.querySelector('.catrow input:checked').closest('.catrow');
  field.querySelector('.ico').innerHTML = row.querySelector('.ico').innerHTML;
  field.querySelector('b').textContent = row.querySelector('b').textContent;
  field.focus({ preventScroll: true });
}
const accOpts = () => accounts().map(a => [a.id, accName(a)]);

function entryForm(entry, type, draft) {
  const e = entry ? { ...entry } : { type: type || 'expense', amt: 0, note: '', date: ymd(), acc: accounts()[0]?.id, ...draft };
  if (type) e.type = type;
  if (!accounts().length) return accountForm();
  const cats = CATS[e.type] && catList(e.type, e.cat);
  const cat = cats?.some(c => c[0] === e.cat) ? e.cat : cats?.[0][0];
  openSheet(entry ? t('Sunting rekod') : draft ? t('Semak resit') : t('Rekod baru'), `
    ${draft ? draft.preview : entry ? '' : `<button type="button" class="btn ghost scan" data-act="scan">📷 ${t('Imbas resit')}</button>`}
    <div class="seg wide">${[['expense', t('Keluar')], ['income', t('Masuk')], ['transfer', t('Pindah')]]
      .map(([v, lbl]) => `<button type="button" data-act="type" data-v="${v}" class="${e.type === v ? 'on' : ''}">${lbl}</button>`).join('')}</div>
    ${moneyField(t('Jumlah (RM)'), 'amt', e.amt, 'money')}
    ${cats ? catPicker(cats, cat) : ''}
    ${select(e.type === 'transfer' ? t('Dari akaun') : t('Akaun'), 'acc', accOpts(), e.acc)}
    ${e.type === 'transfer' ? select(t('Ke akaun'), 'toAcc', accOpts(), e.toAcc || accOpts().find(a => a[0] !== e.acc)?.[0]) : ''}
    ${field(t('Nota'), 'note', e.note, `placeholder="${t('cth. Nasi lemak')}" maxlength="60"`)}
    ${field(t('Tarikh'), 'date', e.date, 'type="date"')}
  `, f => {
    const amt = toSen(f.amt);
    if (amt <= 0) return toast(t('Masukkan jumlah'));
    if (e.type === 'transfer' && (!f.toAcc || f.acc === f.toAcc)) return toast(t('Pilih dua akaun berbeza'));
    const rec = { id: e.id || uid(), at: e.at || Date.now(), space: db.space, type: e.type, amt, acc: f.acc, note: f.note.trim(), date: f.date || ymd() };
    if (e.type === 'transfer') rec.toAcc = f.toAcc; else rec.cat = f.cat;
    if (e.billId) Object.assign(rec, { billId: e.billId, billMonth: e.billMonth });
    const i = db.entries.findIndex(x => x.id === rec.id);
    if (i < 0) db.entries.push(rec); else db.entries[i] = rec;
    done(t('Disimpan'));
  }, entry && (() => remove('entries', entry.id, t('Padam rekod ini?'))));
  sheet.entry = entry;
}

function remove(key, id, question) {
  if (!confirm(question)) return;
  db[key] = db[key].filter(x => x.id !== id);
  done(t('Dipadam'));
}
function upsert(key, rec) {
  const i = db[key].findIndex(x => x.id === rec.id);
  if (i < 0) db[key].push(rec); else db[key][i] = rec;
  done(t('Disimpan'));
}

const bankPicker = chosen => `<div class="small mute pick-title">${t('Bank / e-wallet')}</div>
  <div class="banks">
    <label class="other"><input type="radio" name="bank" value="" ${BANKS[chosen] ? '' : 'checked'}><span><i class="logo">✎</i>${t('Lain-lain')}</span></label>
    ${BANK_GROUPS.map(([group, list]) => `<h3>${t(group)}</h3>${list.map(([id, name]) =>
      `<label><input type="radio" name="bank" value="${id}" ${id === chosen ? 'checked' : ''}><span>${bankLogo(id)}${esc(name)}</span></label>`).join('')}`).join('')}
  </div>`;
/* Isi nama akaun ikut bank yang dipilih, selagi pengguna belum menaip nama sendiri */
function fillBankName(id) {
  const input = sheet.querySelector('[name=name]');
  const auto = ['', ...Object.values(BANKS).map(b => b[1]), ...Object.values(DEFAULT_ACC).flat()];
  if (input && auto.includes(input.value.trim())) input.value = BANKS[id]?.[1] || '';
}

function accountForm(id) {
  const a = db.accounts.find(x => x.id === id);
  openSheet(a ? t('Sunting akaun') : t('Akaun baru'), `
    ${bankPicker(a && bankOf(a))}
    ${field(t('Nama akaun'), 'name', a ? accName(a) : '', `placeholder="${t('cth. Maybank, TnG')}" maxlength="30"`)}
    ${moneyField(a ? t('Baki semasa (RM)') : t('Baki sekarang (RM)'), 'bal', a ? balance(a) : 0)}
  `, f => {
    if (!f.name.trim()) return toast(t('Isi nama akaun'));
    const want = toSen(f.bal);
    const open = a ? a.open + want - balance(a) : want;
    /* Nama lalai yang tak diubah kekal supaya terus mengikut bahasa */
    const name = a && f.name.trim() === accName(a) ? a.name : f.name.trim();
    if (!a) ui.card = accounts().length;
    upsert('accounts', { id: a?.id || uid(), space: a?.space || db.space, name: properName(name), open, bank: BANKS[f.bank] ? f.bank : undefined });
  }, a && (() => {
    if (db.entries.some(e => e.acc === a.id || e.toAcc === a.id)) return toast(t('Akaun ini masih ada rekod'));
    remove('accounts', a.id, t('Padam akaun {name}?', { name: accName(a) }));
  }));
}

function goalForm(id) {
  const g = db.goals.find(x => x.id === id);
  openSheet(g ? t('Sunting matlamat') : t('Matlamat baru'), `
    ${field(t('Nama'), 'name', g?.name, 'maxlength="40"')}
    ${moneyField(t('Sasaran (RM)'), 'target', g?.target)}
    ${moneyField(t('Sudah disimpan (RM)'), 'saved', g?.saved)}
    ${g ? moneyField(t('Tambah simpanan (RM)'), 'add', 0) : ''}
  `, f => {
    const target = toSen(f.target);
    if (!f.name.trim() || target <= 0) return toast(t('Isi nama dan sasaran'));
    upsert('goals', { id: g?.id || uid(), space: g?.space || db.space, name: f.name.trim(), target, saved: Math.max(0, toSen(f.saved) + toSen(f.add || 0)) });
  }, g && (() => remove('goals', g.id, t('Padam matlamat ini?'))));
}

function billForm(id) {
  const b = db.bills.find(x => x.id === id);
  openSheet(b ? t('Sunting bil') : t('Bil baru'), `
    ${field(t('Nama bil'), 'name', b?.name, `maxlength="40" placeholder="${t('cth. Elektrik')}"`)}
    ${moneyField(t('Jumlah (RM)'), 'amt', b?.amt)}
    ${field(t('Hari bayar setiap bulan (1–31)'), 'day', b?.day || 1, 'type="number" min="1" max="31" inputmode="numeric"')}
    ${select(t('Kategori'), 'cat', catList('expense', b?.cat).map(c => [c[0], c[2]]), b?.cat || 'bil')}
    ${select(t('Bayar dari'), 'acc', accOpts(), b?.acc)}
  `, f => {
    const amt = toSen(f.amt), day = Math.round(Number(f.day));
    if (!f.name.trim() || amt <= 0 || day < 1 || day > 31) return toast(t('Semak nama, jumlah dan hari'));
    if (!f.acc) return toast(t('Tambah akaun dahulu'));
    upsert('bills', { id: b?.id || uid(), space: b?.space || db.space, name: f.name.trim(), amt, day, cat: f.cat, acc: f.acc });
  }, b && (() => remove('bills', b.id, t('Padam bil ini? Rekod bayaran lama dikekalkan.'))));
}

function togglePaid(id) {
  const b = db.bills.find(x => x.id === id);
  if (isPaid(b)) {
    if (!confirm(t('Tanda {name} belum dibayar? Rekod belanjanya akan dibuang.', { name: b.name }))) return;
    db.entries = db.entries.filter(e => !(e.billId === id && e.billMonth === ym()));
  } else {
    const acc = db.accounts.find(a => a.id === b.acc) || accounts()[0];
    if (!acc) return toast(t('Tambah akaun dahulu'));
    db.entries.push({ id: uid(), at: Date.now(), space: b.space, type: 'expense', amt: b.amt, cat: b.cat, acc: acc.id, note: b.name, date: ymd(), billId: id, billMonth: ym() });
    toast(t('Dibayar dan direkod'));
  }
  save(); render();
}

function budgetForm(cat) {
  const b = db.budgets[db.space];
  openSheet(cat ? t('Sunting bajet') : t('Bajet baru'), `
    ${cat ? `<p style="margin-bottom:10px"><b>${catOf(cat)[1]} ${catOf(cat)[2]}</b></p>` : select(t('Kategori'), 'cat', catList('expense').filter(c => !b[c[0]]).map(c => [c[0], c[2]]))}
    ${moneyField(t('Had sebulan (RM)'), 'lim', b[cat])}
  `, f => {
    const lim = toSen(f.lim), c = cat || f.cat;
    if (!c || lim <= 0) return toast(t('Masukkan had'));
    b[c] = lim; done(t('Disimpan'));
  }, cat && (() => { if (confirm(t('Padam bajet ini?'))) { delete b[cat]; done(t('Dipadam')); } }));
}

function debtForm(id, kind) {
  const d = db.debts.find(x => x.id === id);
  openSheet(d ? t('Sunting hutang') : t('Rekod hutang'), `
    ${select(t('Jenis'), 'kind', Object.entries(debtKinds()), d?.kind || kind || 'pinjaman')}
    ${field(t('Nama'), 'name', d?.name, `maxlength="40" placeholder="${t('cth. Loan kereta / Ali')}"`)}
    ${moneyField(t('Jumlah asal (RM)'), 'total', d?.total)}
    ${moneyField(t('Sudah dibayar (RM)'), 'paid', d?.paid)}
    ${d ? moneyField(t('Bayaran baru (RM)'), 'add', 0) : ''}
  `, f => {
    const total = toSen(f.total);
    if (!f.name.trim() || total <= 0) return toast(t('Isi nama dan jumlah'));
    upsert('debts', { id: d?.id || uid(), space: d?.space || db.space, kind: f.kind, name: f.name.trim(), total, paid: Math.max(0, toSen(f.paid) + toSen(f.add || 0)) });
  }, d && (() => remove('debts', d.id, t('Padam rekod hutang ini?'))));
}

function splitSheet() {
  openSheet(t('Split bil'), `
    ${moneyField(t('Jumlah bil (RM)'), 'total', 0, 'money')}
    ${field(t('Bilangan orang'), 'n', 2, 'type="number" min="1" inputmode="numeric"')}
    ${select(t('Caj tambahan'), 'tax', [['0', t('Tiada')], ['6', t('SST 6%')], ['8', t('SST 8%')], ['10', t('Servis 10%')], ['16', t('Servis 10% + SST 6%')]], '0')}
    <div class="box"><div class="small mute">${t('Seorang bayar')}</div><div class="big num" id="each">RM 0.00</div><div class="small mute num" id="grand"></div></div>
    <button type="button" class="btn" data-act="share">${t('Kongsi / salin')}</button>
  `);
}
/* Bundar ke atas ikut sen supaya kutipan cukup */
function splitCalc() {
  const f = Object.fromEntries(new FormData(sheet.querySelector('form')));
  const n = Math.max(1, Math.round(Number(f.n)) || 1);
  const grand = Math.round(toSen(f.total) * (100 + Number(f.tax)) / 100);
  return { n, grand, each: Math.ceil(grand / n) };
}

/* ---------- imbas resit ---------- */
let scanJob = 0, lastPhoto = '';

function scanSheet() {
  if (!accounts().length) return accountForm();
  scanJob++;
  openSheet(t('Imbas resit'), `
    <label class="btn">📷 ${t('Ambil gambar resit')}<input type="file" id="photo-cam" accept="image/*" capture="environment" hidden></label>
    <label class="btn ghost">🖼️ ${t('Pilih dari galeri')}<input type="file" id="photo" accept="image/*" hidden></label>
    <p class="small mute" style="margin:10px 4px">${t('Letak resit rata, cukup cahaya, penuhkan skrin. Gambar dibaca dalam telefon dan tidak dihantar ke mana-mana.')}</p>
    <div id="scan-status" class="small" role="status"></div>
    <label class="f" style="margin-top:14px">${t('Atau tampal teks resit (salin dengan Live Text iPhone)')}<textarea id="paste" rows="4" placeholder="${t('Tampal di sini')}"></textarea></label>
    <button type="button" class="btn ghost" data-act="read-paste">${t('Baca teks')}</button>
  `);
}

function reviewReceipt(text, photo) {
  const r = parseReceipt(text);
  const warn = !r.amt ? t('Jumlah tidak dapat dibaca. Sila isi sendiri.')
    : !r.sure ? t('Saya teka jumlah ini. Sila semak.') : t('Semak dahulu sebelum tekan Simpan.');
  const preview = `<p class="small ${r.sure ? 'mute' : 'bad'}" style="margin:0 4px 10px">${warn}${r.date ? '' : ' ' + t('Tarikh tidak jumpa, guna hari ini.')}</p>
    ${photo ? `<details class="receipt"><summary>${t('Lihat gambar resit')}</summary><img src="${photo}" alt="${t('Resit')}"></details>` : ''}
    <details class="receipt"><summary>${t('Teks yang dibaca')}</summary><pre>${esc(text)}</pre></details>`;
  entryForm(null, 'expense', { amt: r.amt, note: r.note, cat: r.cat, date: r.date || ymd(), preview });
}

async function scanPhoto(file) {
  const job = ++scanJob;
  const current = () => job === scanJob && sheet.open && $('#scan-status');
  URL.revokeObjectURL(lastPhoto);
  lastPhoto = URL.createObjectURL(file);
  try {
    const text = await readReceipt(file, (msg, p) => {
      if (current()) current().textContent = p ? `${msg} ${Math.round(p * 100)}%` : msg;
    });
    if (!current()) return;
    if (!text.trim()) { current().textContent = t('Tiada tulisan dikesan. Cuba ambil gambar semula.'); return; }
    reviewReceipt(text, lastPhoto);
  } catch (e) {
    console.error(e);
    if (current()) current().textContent = e.message === 'offline'
      ? t('Pembaca belum dimuat turun. Sambung internet dan cuba lagi.')
      : t('Gagal membaca gambar. Cuba lagi atau tampal teks resit.');
  }
}

/* ---------- files ---------- */
async function giveFile(name, text, type) {
  const file = new File([text], name, { type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; }
    catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return true;
}

function exportCsv() {
  const [from, to] = range();
  const cell = v => {
    let s = String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const kinds = { expense: t('Keluar'), income: t('Masuk'), transfer: t('Pindah') };
  const rows = entries().filter(e => e.date >= from && e.date <= to).sort(byNewest).map(e => [
    e.date, kinds[e.type], e.type === 'transfer' ? '' : catOf(e.cat)[2],
    accName(db.accounts.find(a => a.id === e.acc)), e.note, (e.amt / 100).toFixed(2),
  ].map(cell).join(','));
  const head = [t('Tarikh'), t('Jenis'), t('Kategori'), t('Akaun'), t('Nota'), t('Jumlah')].map(cell).join(',');
  giveFile(`poketku-${from}-${to}.csv`, '﻿' + head + '\n' + rows.join('\n'), 'text/csv');
}

function restore() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json';
  input.onchange = async () => {
    try {
      const data = JSON.parse(await input.files[0].text());
      if (!valid(data)) throw new Error('format');
      if (!confirm(t('Ganti semua data semasa dengan sandaran ini?'))) return;
      db = upgrade(data); save(); render(); toast(t('Sandaran dipulihkan'));
    } catch (e) { toast(t('Fail tidak sah')); }
  };
  input.click();
}

function demo() {
  const n = new Date();
  const at = (back, monthsAgo = 0) => ymd(new Date(n.getFullYear(), n.getMonth() - monthsAgo, Math.max(1, n.getDate() - back)));
  const e = (type, amt, cat, note, date, acc = 'a-bank') => ({ id: uid(), at: Date.now(), space: 'peribadi', type, amt: amt * 100, cat, note, date, acc });
  fresh();
  db.accounts[0].open = 250000; db.accounts[1].open = 40000;
  db.entries = [
    e('income', 4500, 'gaji', t('Gaji'), at(0, 1)), e('expense', 1200, 'rumah', t('Sewa'), at(3, 1)), e('expense', 640, 'makan', t('Makan'), at(5, 1)),
    e('income', 4500, 'gaji', t('Gaji'), at(10)), e('expense', 8.5, 'makan', 'Nasi lemak', at(0), 'a-tunai'), e('expense', 80, 'kereta', t('Petrol'), at(1)),
    e('expense', 142.3, 'runcit', t('Barang dapur'), at(2)), e('expense', 59.9, 'beli', t('Kasut'), at(4)),
  ];
  db.bills = [
    { id: uid(), space: 'peribadi', name: t('Elektrik'), amt: 13820, day: Math.min(28, n.getDate() + 2), cat: 'bil', acc: 'a-bank' },
    { id: uid(), space: 'peribadi', name: 'Internet', amt: 12900, day: 25, cat: 'bil', acc: 'a-bank' },
  ];
  db.budgets.peribadi = { makan: 60000, kereta: 30000, beli: 20000 };
  db.goals = [{ id: uid(), space: 'peribadi', name: t('Dana kecemasan'), target: 1000000, saved: 235000 }];
  save(); render();
}

/* ---------- events ---------- */
let installEvent = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });

const actions = {
  'add-entry': () => entryForm(),
  'edit-entry': id => entryForm(db.entries.find(e => e.id === id)),
  'edit-account': accountForm,
  'edit-goal': goalForm,
  'edit-bill': billForm,
  'edit-budget': budgetForm,
  'edit-debt': debtForm,
  'edit-invest': investForm,
  'guide-edit': () => guideForm(),
  'guide-months': (_, v) => { db.guide.months = +v; save(); render(); },
  'gold-range': (_, v) => { gold.range = v; render(); goldSync(); },
  'gold-refresh': () => goldSync(true),
  'sya-filter': (_, v = '') => {
    const box = sheet.querySelector('.catpick');
    box.querySelectorAll('.syaseg button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    box.querySelectorAll('.catrow').forEach(r => { r.hidden = !!v && r.dataset.sya !== v; });
    box.querySelectorAll('.invgroup').forEach(g => { g.hidden = !g.querySelector('.catrow:not([hidden])'); });
  },
  pay: id => {
    togglePaid(id);
    const tick = view.querySelector(`.tick.on[data-id="${id}"]`);
    tick?.classList.add('just');
  },
  split: splitSheet,
  scan: scanSheet,
  'read-paste': () => {
    const text = $('#paste').value;
    if (!text.trim()) return toast(t('Tampal teks dahulu'));
    scanJob++;
    reviewReceipt(text);
  },
  demo,
  csv: exportCsv,
  restore,
  close: () => { scanJob++; closeSheet(); },
  delete: () => onDelete?.(),
  jump: (_, v) => {
    ui.goal = v;
    view.querySelectorAll('.goal-tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    document.getElementById(v)?.scrollIntoView({ behavior: motion() ? 'smooth' : 'auto', block: 'start' });
  },
  lang: (_, v) => { db.lang = v; save(); render(); },
  folder: (_, v) => { ui.folder = ui.folder === v ? '' : v; render(); },
  theme: (_, v) => {
    db.theme = v; save();
    const apply = () => { render(); const h = heroTheme(); if (h) toast(t('Tema {v} dipakai', { v: themeName(h) })); };
    /* seluruh skrin bertukar warna secara lembut, jika pelayar menyokong */
    if (motion() && document.startViewTransition) document.startViewTransition(apply); else apply();
  },
  anim: (_, v) => { db.anim = v === '1'; save(); render(db.anim); },
  space: (_, v) => { db.space = v; ui.card = 0; save(); render(); },
  card: (_, v) => goCard(Number(v)),
  compact: () => {
    db.compact = !db.compact; save(); render();
    if (motion()) view.querySelector('#accounts')?.animate([{ opacity: 0, transform: db.compact ? 'scale(1.04)' : 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
  },
  /* Tekan sekali untuk pilih akaun, tekan lagi untuk sunting */
  pick: (_, v) => {
    const i = Number(v);
    if (i === ui.card) return accountForm(accounts()[i].id);
    ui.card = i;
    view.querySelectorAll('.arow').forEach(el => el.classList.toggle('on', Number(el.dataset.v) === i));
    view.querySelector('#recent').innerHTML = recentHTML();
  },
  hide: () => { db.hide = !db.hide; save(); render(); },
  filter: (_, v) => { ui.type = v; render(); },
  period: (_, v) => { ui.period = v; ui.offset = 0; render(); },
  step: (_, v) => { ui.offset += Number(v); render(); },
  /* Tukar Keluar/Masuk/Pindah tanpa hilang apa yang sudah ditaip */
  'cat-open': () => {
    const form = sheet.querySelector('form');
    closeCats.top = sheet.scrollTop;
    form.classList.add('picking');
    sheet.scrollTop = 0;
    const on = form.querySelector('.catrow input:checked');
    on.focus({ preventScroll: true });
    on.closest('.catrow').scrollIntoView({ block: 'nearest' });
  },
  'cat-close': () => closeCats(),
  'cat-pick': () => closeCats(),
  type: (_, v) => {
    const f = Object.fromEntries(new FormData(sheet.querySelector('form')));
    const old = sheet.entry;
    entryForm(old, v);
    const form = sheet.querySelector('form');
    ['amt', 'note', 'date', 'acc'].forEach(k => { if (f[k] !== undefined) form.elements[k].value = f[k]; });
  },
  share: async () => {
    const { n, grand, each } = splitCalc();
    const text = t('Bil {grand} dibahagi {n} orang: seorang {each}', { grand: fmt(grand), n, each: fmt(each) });
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast(t('Disalin')); }
    } catch (e) { /* dibatalkan */ }
  },
  name: () => openSheet(t('Nama saya'), field(t('Nama panggilan'), 'name', db.name, 'maxlength="20"'), f => { db.name = f.name.trim(); done(t('Disimpan')); }),
  backup: async () => {
    const prev = db.lastBackup; db.lastBackup = ymd();
    if (await giveFile(`poketku-sandaran-${ymd()}.json`, JSON.stringify(db), 'application/json')) { save(); render(); }
    else db.lastBackup = prev;
  },
  'copy-backup': async () => {
    const prev = db.lastBackup; db.lastBackup = ymd();
    try { await navigator.clipboard.writeText(JSON.stringify(db)); save(); render(); toast(t('Sandaran disalin')); }
    catch (e) { db.lastBackup = prev; toast(t('Gagal salin. Guna Simpan sandaran.')); }
  },
  'paste-backup': () => openSheet(t('Tampal sandaran'),
    `<label class="f">${t('Tampal teks sandaran di sini')}<textarea name="json" rows="7" autocomplete="off"></textarea></label>`,
    f => {
      let d = null;
      try { d = JSON.parse(f.json); } catch (e) { /* bukan JSON */ }
      if (!valid(d)) return toast(t('Teks sandaran tidak sah'));
      if (!confirm(t('Ganti semua data semasa dengan sandaran ini?'))) return;
      db = upgrade(d); done(t('Sandaran dipulihkan'));
    }, null, t('Pulihkan')),
  install: () => openSheet(t('Pasang di telefon'), `
    ${installEvent ? `<button type="button" class="btn" data-act="do-install">${t('Pasang sekarang')}</button>` : ''}
    <div class="box"><b>iPhone (Safari)</b><p class="small mute">${t('Tekan Share (atau ⋯ dahulu), pilih Add to Home Screen, hidupkan Open as Web App, kemudian Add.')}</p></div>
    <div class="box"><b>Android (Chrome)</b><p class="small mute">${t('Tekan menu ⋮, pilih Install app atau Add to Home screen.')}</p></div>
    <p class="small mute" style="margin:8px 4px">${t('Data setiap orang disimpan dalam telefon masing-masing. Rekod awak tidak dikongsi dengan sesiapa.')}</p>`),
  'do-install': async () => {
    installEvent.prompt(); await installEvent.userChoice; installEvent = null; closeSheet();
  },
  'share-app': async () => {
    const url = location.origin + location.pathname.replace(/index\.html$/, '');
    try {
      if (navigator.share) await navigator.share({ title: 'Poketku', text: t('Jejak duit dengan Poketku'), url });
      else { await navigator.clipboard.writeText(url); toast(t('Link disalin')); }
    } catch (e) { /* dibatalkan */ }
  },
  wipe: () => {
    if (!confirm(t('Padam SEMUA data? Tindakan ini tidak boleh diundur.'))) return;
    fresh(); save(); render(); toast(t('Semua data dipadam'));
  },
};

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act], [data-tab]');
  if (!el) return;
  if (el.dataset.tab) {
    tab = el.dataset.tab; ui.offset = 0;
    render(true); window.scrollTo(0, 0);
  } else {
    actions[el.dataset.act]?.(el.dataset.id, el.dataset.v);
  }
});

sheet.addEventListener('submit', ev => {
  ev.preventDefault();
  onSubmit?.(Object.fromEntries(new FormData(ev.target)));
});
sheet.addEventListener('change', ev => {
  if (ev.target.name === 'bank') return fillBankName(ev.target.value);
  if (ev.target.matches('#photo, #photo-cam') && ev.target.files[0]) scanPhoto(ev.target.files[0]);
});
sheet.addEventListener('input', () => {
  if (!$('#each')) return;
  const { n, grand, each } = splitCalc();
  $('#each').textContent = fmt(each);
  $('#grand').textContent = grand ? t('Jumlah {grand} ÷ {n}', { grand: fmt(grand), n }) : '';
});
view.addEventListener('input', ev => {
  /* Pemilih warna: tukar terus tanpa lukis semula, supaya pemilih tidak tertutup */
  if (ev.target.id === 'theme-custom') {
    db.theme = ev.target.value; save(); syncTheme();
    view.querySelectorAll('.swatches > *').forEach(el => el.classList.toggle('on', el.matches('.custom')));
    view.querySelectorAll('.heroes button').forEach(el => el.classList.remove('on'));
    view.querySelectorAll('.fhead em').forEach(el => el.remove());
    return;
  }
  if (ev.target.id !== 'q') return;
  ui.q = ev.target.value;
  $('#results').innerHTML = results();
});

render(true);
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
