'use strict';

const KEY = 'poketku-v1';
const $ = s => document.querySelector(s);
const view = $('#view'), sheet = $('#sheet');

/* [id, ikon, nama BM, nama EN] */
const CATS = {
  expense: [
    ['makan', '🍛', 'Makan', 'Food & drinks'], ['runcit', '🛒', 'Runcit', 'Groceries'], ['kereta', '⛽', 'Minyak & tol', 'Fuel & toll'], ['bil', '🧾', 'Bil', 'Bills'],
    ['rumah', '🏠', 'Sewa/rumah', 'Rent/home'], ['beli', '🛍️', 'Shopping', 'Shopping'], ['sihat', '💊', 'Kesihatan', 'Health'], ['keluarga', '👨‍👩‍👧', 'Keluarga', 'Family'],
    ['hiburan', '🎬', 'Hiburan', 'Entertainment'], ['hutang', '💳', 'Ansuran', 'Instalments'], ['modal', '📦', 'Modal/stok', 'Stock/capital'], ['lain', '✨', 'Lain-lain', 'Other'],
  ],
  income: [
    ['gaji', '💼', 'Gaji', 'Salary'], ['jualan', '🏷️', 'Jualan', 'Sales'], ['freelance', '💻', 'Freelance', 'Freelance'], ['komisen', '🤝', 'Komisen', 'Commission'],
    ['sewaan', '🔑', 'Sewaan', 'Rental'], ['dividen', '📈', 'Dividen', 'Dividends'], ['hadiah', '🎁', 'Hadiah', 'Gift'], ['lainm', '✨', 'Lain-lain', 'Other'],
  ],
};
const catName = c => (LANG === 'en' ? c[3] : c[2]);
const catList = type => CATS[type].map(c => [c[0], c[1], catName(c)]);
const catOf = id => {
  const c = [...CATS.expense, ...CATS.income].find(x => x[0] === id) || CATS.expense[11];
  return [c[0], c[1], catName(c)];
};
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
  entries: [], bills: [], budgets: { peribadi: {}, bisnes: {} }, goals: [], debts: [],
});

function valid(d) {
  return d && d.v === 1 && ['accounts', 'entries', 'bills', 'goals', 'debts'].every(k => Array.isArray(d[k])) && d.budgets;
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (valid(d)) return d;
  } catch (e) { /* data rosak: mula semula */ }
  return blank();
}
let db = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { toast(t('Gagal simpan. Storan penuh?')); }
}
/* Mula semula tetapi kekalkan pilihan bahasa */
const fresh = () => { const lang = db.lang; db = blank(); if (lang) db.lang = lang; };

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
const accName = a => {
  const d = a && DEFAULT_ACC[a.id];
  return d && a.name === d[0] ? d[LANG === 'en' ? 1 : 0] : a?.name;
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
const ui = { q: '', type: 'semua', period: 'bulan', offset: 0 };

const spaceSwitch = () => `<div class="seg">
  ${['peribadi', 'bisnes'].map(s => `<button data-act="space" data-v="${s}" class="${db.space === s ? 'on' : ''}">${s === 'peribadi' ? t('Peribadi') : t('Bisnes')}</button>`).join('')}
</div>`;
const header = (title, right = spaceSwitch()) => `<header><h1>${title}</h1>${right}</header>`;
const back = title => `<header><button class="link" data-tab="lagi" style="padding-left:0">‹ ${t('Lagi')}</button>${spaceSwitch()}</header><h1 style="margin-bottom:14px">${title}</h1>`;
const empty = (text, btn = '') => `<div class="empty">${text}${btn}</div>`;

function entryRow(e) {
  const acc = db.accounts.find(a => a.id === e.acc);
  const to = db.accounts.find(a => a.id === e.toAcc);
  const c = e.type === 'transfer' ? ['', '🔁', t('Pindahan')] : catOf(e.cat);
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

const views = {
  utama() {
    const accs = accounts(), list = entries().slice().sort(byNewest).slice(0, 6);
    const [k, msg, go] = insight();
    const hi = db.name ? t('Hai, {name}', { name: esc(db.name) }) : 'Poketku';
    const bills = sum(inSpace('bills').filter(b => !isPaid(b)));
    const total = sum(accs, balance);
    return `${header(hi)}
      <button class="banner" ${go ? `data-tab="${go}"` : 'data-act="add-entry"'}><small>${k}</small><b>${msg}</b></button>
      <div class="total"><span class="mute">${t('Baki keseluruhan')}</span> <b class="num">${money(total)}</b>
        <button class="link" data-act="hide">${db.hide ? t('Tunjuk') : t('Sorok')}</button>
        <div class="mute small num">${t('{v} selepas bil belum bayar', { v: money(total - bills) })}</div></div>
      <div class="cards">
        ${accs.map((a, i) => {
          const mine = db.entries.filter(e => e.acc === a.id);
          return `<button class="acc c${i % 4}" data-act="edit-account" data-id="${a.id}">
            <b>${esc(accName(a))}</b>
            <span class="bal num">${money(balance(a))}</span>
            <span class="row2 num"><span><small>${t('Masuk bulan ini')}</small>${money(monthTotal('income', ym(), mine))}</span>
            <span><small>${t('Keluar bulan ini')}</small>${money(monthTotal('expense', ym(), mine))}</span></span>
          </button>`;
        }).join('')}
        <button class="acc new" data-act="edit-account">${t('+ Akaun')}</button>
      </div>
      <div class="shortcuts">
        <button data-act="scan"><svg viewBox="0 0 24 24"><path d="M4 8V5h4M16 5h4v3M20 16v3h-4M8 19H4v-3M7 12h10"/></svg>${t('Imbas')}</button>
        <button data-tab="bil"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>${t('Bil')}</button>
        <button data-tab="bajet"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.500 9H15z"/></svg>${t('Bajet')}</button>
        <button data-act="split"><svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2.500 20a5.500 5.500 0 0 1 11 0M14 20a4.500 4.500 0 0 1 7.500-3"/></svg>${t('Split bil')}</button>
        <button data-tab="laporan"><svg viewBox="0 0 24 24"><path d="M5 20v-8M12 20V4M19 20v-11"/></svg>${t('Laporan')}</button>
      </div>
      <h2>${t('Terkini')} <button class="link" data-tab="transaksi">${t('Semua')}</button></h2>
      ${list.length ? `<div class="list">${list.map(entryRow).join('')}</div>`
        : empty(t('Belum ada rekod.'), `<button class="btn ghost" data-act="demo">${t('Isi data contoh')}</button>`)}`;
  },

  transaksi() {
    return `${header(t('Transaksi'))}
      <input class="search" id="q" type="search" placeholder="${t('Cari nota, kategori, akaun…')}" value="${esc(ui.q)}">
      <div class="seg wide">${[['semua', t('Semua')], ['expense', t('Keluar')], ['income', t('Masuk')], ['transfer', t('Pindah')]]
        .map(([v, lbl]) => `<button data-act="filter" data-v="${v}" class="${ui.type === v ? 'on' : ''}">${lbl}</button>`).join('')}</div>
      <div id="results">${results()}</div>`;
  },

  matlamat() {
    const goals = inSpace('goals');
    return `${header(t('Matlamat'))}
      ${goals.map(g => {
        const p = Math.min(100, Math.round(g.saved / g.target * 100));
        return `<button class="box" data-act="edit-goal" data-id="${g.id}">
          <div class="top"><b>${esc(g.name)}</b><b>${p}%</b></div>
          <div class="bar"><i style="width:${p}%"></i></div>
          <div class="small mute num">${t('{a} daripada {b} · baki {c}', { a: money(g.saved), b: money(g.target), c: money(Math.max(0, g.target - g.saved)) })}</div>
        </button>`;
      }).join('') || empty(t('Contoh: dana kecemasan, deposit rumah, cuti.'))}
      <button class="btn" data-act="edit-goal">${t('+ Matlamat baru')}</button>`;
  },

  lagi() {
    const net = sum(db.accounts, balance) + sum(db.goals, g => g.saved)
      + sum(db.debts, d => (d.kind === 'orang' ? 1 : -1) * Math.max(0, d.total - d.paid));
    const row = (ico, title, sub, attr) => `<button class="item" ${attr}><span class="ico">${ico}</span><span class="mid"><b>${title}</b><span>${sub}</span></span><span class="mute">›</span></button>`;
    return `${header(t('Lagi'), langSwitch())}
      <div class="box"><div class="small mute">${t('Nilai bersih (semua ruang)')}</div><div class="big num">${money(net)}</div>
        <div class="small mute">${t('Akaun + simpanan matlamat − hutang. Jangan kira duit sama dua kali.')}</div></div>
      <div class="list">
        ${row('🧾', t('Bil & langganan'), t('Senarai bayar bulan ini'), 'data-tab="bil"')}
        ${row('🎯', t('Bajet bulanan'), t('Had belanja ikut kategori'), 'data-tab="bajet"')}
        ${row('📊', t('Laporan'), t('Duit pergi ke mana, eksport CSV'), 'data-tab="laporan"')}
        ${row('💳', t('Hutang & pinjaman'), t('Loan, PayLater, siapa hutang siapa'), 'data-tab="hutang"')}
        ${row('🍽️', t('Split bil'), t('Bahagi bil ramai-ramai'), 'data-act="split"')}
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
      ${bills.length ? `<div class="list">${bills.map(b => {
        const paid = isPaid(b), late = !paid && dueDate(b) < parseDay(ymd());
        const when = dueDate(b).toLocaleDateString(loc(), { day: 'numeric', month: 'short' });
        const status = paid ? t('Sudah bayar') : late ? t('Lewat sejak {d}', { d: when }) : t('Perlu bayar {d}', { d: when });
        const label = paid ? t('Tanda {name} belum dibayar', { name: esc(b.name) }) : t('Tanda {name} sudah dibayar', { name: esc(b.name) });
        return `<div class="item">
          <button class="tick ${paid ? 'on' : ''}" data-act="pay" data-id="${b.id}" aria-label="${label}">${paid ? '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>' : ''}</button>
          <button class="mid" style="text-align:left" data-act="edit-bill" data-id="${b.id}"><b>${esc(b.name)}</b><span class="${late ? 'bad' : ''}">${status}</span></button>
          <span class="amt num">${money(b.amt)}</span></div>`;
      }).join('')}</div>` : empty(t('Tambah sewa, bil elektrik, internet, langganan…'))}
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

function render() {
  syncLang();
  view.innerHTML = views[tab]();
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
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
const closeSheet = () => sheet.close();
const done = msg => { save(); closeSheet(); render(); if (msg) toast(msg); };

const field = (label, name, value = '', attrs = '') => `<label class="f">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
const moneyField = (label, name, sen, cls = '') => field(label, name, sen ? (sen / 100).toFixed(2) : '', `inputmode="decimal" placeholder="0.00" autocomplete="off" class="${cls}"`);
const select = (label, name, opts, value) => `<label class="f">${label}<select name="${name}">${opts.map(([v, lbl]) => `<option value="${v}" ${v === value ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select></label>`;
const chips = (list, value) => `<div class="chips">${list.map(([id, ico, lbl]) => `<label><input type="radio" name="cat" value="${id}" ${id === value ? 'checked' : ''}><span><i>${ico}</i>${lbl}</span></label>`).join('')}</div>`;
const accOpts = () => accounts().map(a => [a.id, accName(a)]);

function entryForm(entry, type, draft) {
  const e = entry ? { ...entry } : { type: type || 'expense', amt: 0, note: '', date: ymd(), acc: accounts()[0]?.id, ...draft };
  if (type) e.type = type;
  if (!accounts().length) return accountForm();
  const cats = CATS[e.type] && catList(e.type);
  const cat = cats?.some(c => c[0] === e.cat) ? e.cat : cats?.[0][0];
  openSheet(entry ? t('Sunting rekod') : draft ? t('Semak resit') : t('Rekod baru'), `
    ${draft ? draft.preview : entry ? '' : `<button type="button" class="btn ghost scan" data-act="scan">📷 ${t('Imbas resit')}</button>`}
    <div class="seg wide">${[['expense', t('Keluar')], ['income', t('Masuk')], ['transfer', t('Pindah')]]
      .map(([v, lbl]) => `<button type="button" data-act="type" data-v="${v}" class="${e.type === v ? 'on' : ''}">${lbl}</button>`).join('')}</div>
    ${moneyField(t('Jumlah (RM)'), 'amt', e.amt, 'money')}
    ${cats ? chips(cats, cat) : ''}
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

function accountForm(id) {
  const a = db.accounts.find(x => x.id === id);
  openSheet(a ? t('Sunting akaun') : t('Akaun baru'), `
    ${field(t('Nama akaun'), 'name', a ? accName(a) : '', `placeholder="${t('cth. Maybank, TnG')}" maxlength="30"`)}
    ${moneyField(a ? t('Baki semasa (RM)') : t('Baki sekarang (RM)'), 'bal', a ? balance(a) : 0)}
  `, f => {
    if (!f.name.trim()) return toast(t('Isi nama akaun'));
    const want = toSen(f.bal);
    const open = a ? a.open + want - balance(a) : want;
    /* Nama lalai yang tak diubah kekal supaya terus mengikut bahasa */
    const name = a && f.name.trim() === accName(a) ? a.name : f.name.trim();
    upsert('accounts', { id: a?.id || uid(), space: a?.space || db.space, name, open });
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
    ${select(t('Kategori'), 'cat', catList('expense').map(c => [c[0], c[2]]), b?.cat || 'bil')}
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

function debtForm(id) {
  const d = db.debts.find(x => x.id === id);
  openSheet(d ? t('Sunting hutang') : t('Rekod hutang'), `
    ${select(t('Jenis'), 'kind', Object.entries(debtKinds()), d?.kind || 'pinjaman')}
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
      db = data; save(); render(); toast(t('Sandaran dipulihkan'));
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
  pay: togglePaid,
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
  lang: (_, v) => { db.lang = v; save(); render(); },
  space: (_, v) => { db.space = v; save(); render(); },
  hide: () => { db.hide = !db.hide; save(); render(); },
  filter: (_, v) => { ui.type = v; render(); },
  period: (_, v) => { ui.period = v; ui.offset = 0; render(); },
  step: (_, v) => { ui.offset += Number(v); render(); },
  /* Tukar Keluar/Masuk/Pindah tanpa hilang apa yang sudah ditaip */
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
      db = d; done(t('Sandaran dipulihkan'));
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
    render(); window.scrollTo(0, 0);
  } else {
    actions[el.dataset.act]?.(el.dataset.id, el.dataset.v);
  }
});

sheet.addEventListener('submit', ev => {
  ev.preventDefault();
  onSubmit?.(Object.fromEntries(new FormData(ev.target)));
});
sheet.addEventListener('change', ev => {
  if (ev.target.matches('#photo, #photo-cam') && ev.target.files[0]) scanPhoto(ev.target.files[0]);
});
sheet.addEventListener('input', () => {
  if (!$('#each')) return;
  const { n, grand, each } = splitCalc();
  $('#each').textContent = fmt(each);
  $('#grand').textContent = grand ? t('Jumlah {grand} ÷ {n}', { grand: fmt(grand), n }) : '';
});
view.addEventListener('input', ev => {
  if (ev.target.id !== 'q') return;
  ui.q = ev.target.value;
  $('#results').innerHTML = results();
});

render();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
