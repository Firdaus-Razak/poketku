/* Senarai bank dan e-wallet Malaysia untuk borang akaun.
   [id, nama, warna jenama, huruf ringkas, warna huruf]
   Logo dibaca dari logos/<id>.jpg jika id tersenarai dalam LOGOS; jika tidak, huruf ringkas dipapar.
   Nama dan logo ialah tanda dagangan pemilik masing-masing, digunakan untuk mengenal pasti akaun sahaja. */
const BANK_GROUPS = [
  ['Bank', [
    ['maybank', 'Maybank', '#ffc800', 'MB', '#111'],
    ['cimb', 'CIMB', '#ec1c24', 'CI'],
    ['publicbank', 'Public Bank', '#d4111e', 'PB'],
    ['rhb', 'RHB', '#0067b1', 'RHB'],
    ['hlb', 'Hong Leong', '#003a70', 'HL'],
    ['ambank', 'AmBank', '#e4002b', 'Am'],
    ['bankislam', 'Bank Islam', '#cf2a52', 'BI'],
    ['bankrakyat', 'Bank Rakyat', '#1d4f91', 'BR'],
    ['bsn', 'BSN', '#00a19a', 'BSN'],
    ['muamalat', 'Muamalat', '#e8762c', 'BM'],
    ['affin', 'Affin', '#00529b', 'Af'],
    ['alliance', 'Alliance', '#002f6c', 'Al'],
    ['agrobank', 'Agrobank', '#c8262c', 'Ag'],
    ['mbsb', 'MBSB', '#1c6fb5', 'MB'],
    ['ocbc', 'OCBC', '#e2001a', 'OC'],
    ['uob', 'UOB', '#0b3b8c', 'UOB'],
    ['hsbc', 'HSBC', '#db0011', 'HS'],
    ['stanchart', 'StanChart', '#0473ea', 'SC'],
    ['alrajhi', 'Al Rajhi', '#2a36b0', 'AR'],
    ['kfh', 'KFH', '#00704a', 'KFH'],
  ]],
  ['Bank digital', [
    ['gxbank', 'GXBank', '#7b2cf5', 'GX'],
    ['boostbank', 'Boost Bank', '#ee2e24', 'BB'],
    ['aeonbank', 'AEON Bank', '#d535ab', 'AE'],
    ['kaf', 'KAF Digital', '#a8432a', 'KAF'],
    ['ryt', 'Ryt Bank', '#0b22e8', 'Ryt'],
  ]],
  ['E-wallet', [
    ['tng', "Touch 'n Go", '#005abb', 'TNG'],
    ['grabpay', 'GrabPay', '#00b14f', 'Gr'],
    ['shopeepay', 'ShopeePay', '#ee4d2d', 'SP'],
    ['boost', 'Boost', '#ee2e24', 'B'],
    ['mae', 'MAE', '#ffc800', 'MAE', '#111'],
    ['bigpay', 'BigPay', '#2fa8c4', 'BP'],
    ['setel', 'Setel', '#00a0e9', 'St'],
    ['aeonwallet', 'AEON Wallet', '#a62b7d', 'AW'],
  ]],
];
const BANKS = Object.fromEntries(BANK_GROUPS.flatMap(g => g[1]).map(b => [b[0], b]));
const LOGOS = Object.keys(BANKS);

function bankLogo(id) {
  const b = BANKS[id];
  if (!b) return '';
  const [, , colour, letters, ink = '#fff'] = b;
  return LOGOS.includes(id)
    ? `<span class="logo"><img src="logos/${id}.jpg" alt=""></span>`
    : `<span class="logo" style="background:${colour};color:${ink}">${letters}</span>`;
}

if (typeof module !== 'undefined') module.exports = { BANK_GROUPS, BANKS, LOGOS };
