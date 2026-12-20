'use strict';

/* Baca resit: gambar -> teks (Tesseract, dalam telefon) -> jumlah, kedai, tarikh, kategori. */

const OCR_LIB = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';

/* Kedai biasa di Malaysia: [corak, nama, kategori] */
const SHOPS = [
  [/petronas/i, 'Petronas', 'kereta'], [/\bshell\b/i, 'Shell', 'kereta'], [/\bpetron\b/i, 'Petron', 'kereta'],
  [/caltex/i, 'Caltex', 'kereta'], [/\bbhp(etrol)?\b/i, 'BHPetrol', 'kereta'],
  [/99\s*speed\s*mart/i, '99 Speedmart', 'runcit'], [/kk\s*(super\s*)?mart/i, 'KK Mart', 'runcit'], [/7\s*-?\s*eleven/i, '7-Eleven', 'runcit'],
  [/family\s*mart/i, 'FamilyMart', 'runcit'], [/mydin/i, 'Mydin', 'runcit'], [/lotus'?s\b/i, "Lotus's", 'runcit'], [/\baeon\b/i, 'AEON', 'runcit'],
  [/econsave/i, 'Econsave', 'runcit'], [/\bgiant\b/i, 'Giant', 'runcit'],
  [/mc\s*donald/i, "McDonald's", 'makan'], [/\bkfc\b/i, 'KFC', 'makan'], [/tealive/i, 'Tealive', 'makan'], [/zus\s*coffee/i, 'ZUS Coffee', 'makan'],
  [/starbucks/i, 'Starbucks', 'makan'],
  [/watson'?s/i, 'Watsons', 'sihat'], [/\bguardian\b/i, 'Guardian', 'sihat'],
  [/mr\.?\s*d\.?\s*i\.?\s*y/i, 'MR DIY', 'beli'], [/eco[\s-]*shop/i, 'Eco-Shop', 'beli'],
  [/tenaga\s*nasional/i, 'TNB', 'bil'], [/\bunifi\b/i, 'Unifi', 'bil'], [/air\s*selangor/i, 'Air Selangor', 'bil'],
];
const HINTS = [
  [/\bron\s*9[57]\b|\bdiesel\b|\bpetrol\b|\bparking\b|\btol\b/i, 'kereta'],
  [/farmasi|pharmacy|klinik|clinic|hospital|dental/i, 'sihat'],
  [/restoran|restaurant|\bkafe\b|\bcafe\b|kopitiam|\bnasi\b|\bmee\b|\bkopi\b|\bteh\b|bakery|\bfood\b|pizza|burger|ayam/i, 'makan'],
  [/\bmart\b|market|grocer|pasaraya|runcit/i, 'runcit'],
];

const AMOUNT = /(?<![\d.,])(\d{1,3}(?:,\d{3})+|\d+)\s?[.,]\s?(\d{2})(?![\d%]|[.,]\d)/g;
const amountsIn = line => [...line.matchAll(AMOUNT)].map(m => Number(m[1].replace(/,/g, '')) * 100 + Number(m[2]));

const MONTHS = { jan: 1, feb: 2, mac: 3, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, ogo: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dis: 12, dec: 12 };

function findTotal(lines) {
  const paidWith = /change|baki|tendered|\bcash\b|tunai|diterima|received/i;
  let best = null;
  lines.forEach((line, i) => {
    let score = 0;
    if (/grand\s*total|nett?\s*total|total\s*\(?\s*(amount|sales|due|payable|rm|incl|after)|jumlah\s*(besar|keseluruhan|bayaran|perlu)|amount\s*(due|payable)/i.test(line)) score = 3;
    else if (/\b(total|jumlah|amaun|amount)\b/i.test(line)) score = 2;
    if (!score) return;
    if (/sub\s*-?\s*total|excl|total\s*(qty|quantity|item|disc|saving|tax|sst|gst|point)|change|tendered/i.test(line)) return;
    let found = amountsIn(line);
    /* Jumlah di baris bawah: hanya jika baris itu nombor sahaja */
    if (!found.length && /^\W*(rm)?\s*[\d.,\s]+$/i.test(lines[i + 1] || '')) found = amountsIn(lines[i + 1]);
    const value = found[found.length - 1];
    if (value > 0 && (!best || score >= best.score)) best = { score, value };
  });
  if (best) return { amt: best.value, sure: true };
  const all = lines.filter(l => !paidWith.test(l)).flatMap(amountsIn);
  return { amt: all.length ? Math.max(...all) : 0, sure: false };
}

function findDate(text, today = new Date()) {
  const found = [];
  const add = (y, m, d) => {
    if (y < 100) y += 2000;
    const date = new Date(y, m - 1, d);
    if (date.getMonth() !== m - 1 || date.getDate() !== d) return;
    const age = (today - date) / 864e5;
    if (age < -1 || age > 730) return;
    found.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  };
  for (const m of text.matchAll(/\b(20\d{2})[\/\-.](\d{1,2})[\/\-.](\d{1,2})\b/g)) add(+m[1], +m[2], +m[3]);
  for (const m of text.matchAll(/(?<![\d\/\-.])(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4}|\d{2})(?![\d\/\-.])/g)) add(+m[3], +m[2], +m[1]);
  for (const m of text.matchAll(/\b(\d{1,2})[\s\-]*(jan|feb|mac|mar|apr|mei|may|jun|jul|ogo|aug|sep|okt|oct|nov|dis|dec)[a-z]*[\s\-,']*(\d{4}|\d{2})\b/gi)) add(+m[3], MONTHS[m[2].toLowerCase()], +m[1]);
  return found[0] || null;
}

function parseReceipt(text, today) {
  const lines = String(text).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const all = lines.join('\n');
  const shop = SHOPS.find(s => s[0].test(all));
  let name = shop?.[1];
  if (!name) {
    name = lines.slice(0, 6).find(l => {
      const letters = (l.match(/[a-z]/gi) || []).length;
      return letters >= 4 && letters / l.replace(/\s/g, '').length > 0.6 &&
        !/receipt|resit|invoice|invois|welcome|selamat|terima|\btel\b|\bno\b|cashier|juruwang|date|tarikh|total/i.test(l);
    })?.replace(/^[^a-z0-9]+|[^a-z0-9).]+$/gi, '').slice(0, 40) || '';
  }
  const cat = shop?.[2] || HINTS.find(h => h[0].test(all))?.[1] || 'lain';
  return { ...findTotal(lines), note: name, date: findDate(all, today), cat };
}

/* ---------- OCR (pelayar sahaja) ---------- */
function loadOcr() {
  if (window.Tesseract) return Promise.resolve();
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = OCR_LIB; s.crossOrigin = 'anonymous';
    s.integrity = 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F';
    s.onload = ok;
    s.onerror = () => { s.remove(); fail(new Error('offline')); };
    document.head.appendChild(s);
  });
}

/* Laraskan saiz dan jadikan kelabu; Tesseract urus kontras sendiri */
async function prepareImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(2, 1800 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    const data = g.getImageData(0, 0, c.width, c.height), px = data.data;
    for (let i = 0; i < px.length; i += 4) {
      px[i] = px[i + 1] = px[i + 2] = Math.round(px[i] * .299 + px[i + 1] * .587 + px[i + 2] * .114);
    }
    g.putImageData(data, 0, 0);
    return c;
  } finally { URL.revokeObjectURL(url); }
}

async function readReceipt(file, onProgress) {
  onProgress(t('Sediakan gambar…'), 0);
  const canvas = await prepareImage(file);
  onProgress(t('Muat pembaca (kali pertama agak lama)…'), 0);
  await loadOcr();
  const worker = await window.Tesseract.createWorker('eng', 1, {
    logger: m => { if (m.status === 'recognizing text') onProgress(t('Membaca resit…'), m.progress); },
  });
  try {
    await worker.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
    return (await worker.recognize(canvas)).data.text;
  } finally { await worker.terminate(); }
}

if (typeof module !== 'undefined') module.exports = { parseReceipt };
