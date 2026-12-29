export const terminal = ['closed', 'decided'];
export const labels = {
  profile: 'Maklumat pegawai', evidence: 'Fakta dan bukti',
  p35: 'Kertas LTT P35', review: 'Penemuan pengerusi', charge: 'Surat pertuduhan',
  response: 'Representasi', hearing: 'Keputusan LTT', notice: 'Makluman dan rayuan',
  closed: 'Ditutup', decided: 'Keputusan direkod',
};
export const short = { p35: 'Penentuan', review: 'Penemuan', charge: 'Pertuduhan',
  response: 'Representasi', hearing: 'Keputusan', notice: 'Makluman' };
export const order = ['p35','review','charge','response','hearing','notice'];
export const documentTitle = (tab, route) => {
  if (tab === 'review') return route === 'P36' ? 'Kertas Wujud Kesalahan P36' : route === 'P37' ? 'Kertas Prima Facie P37' : labels.review;
  if (tab === 'hearing' && route) return 'Kertas Jatuh Hukuman ' + route;
  return labels[tab];
};
export const panelName = route => route === 'P37' ? 'LTT Kumpulan Sokongan (No. 1)' : 'LTT Kumpulan Sokongan (No. 2)';

export const sourceForms = [
  { id: 'P35', name: 'Kertas LTT P35', actor: 'Pengerusi LTT No. 2', mapping: 'Penentuan jenis pelanggaran dan laluan. Lampiran C merekodkan pemilihan P36 atau P37. Lampiran D memaparkan penemuan P36 daripada rekod yang sama.' },
  { id: 'P36', name: 'Kertas Wujud Kesalahan P36', actor: 'Pengerusi LTT No. 2', mapping: 'Rekod sama ada wujud kesalahan tatatertib, alasan, bukti, perakuan dan draf pertuduhan. Apabila penemuan wujud, rekod surat dan akuan penerimaan boleh dibuka.' },
  { id: 'P37', name: 'Kertas Prima Facie P37', actor: 'Pengerusi LTT No. 1', mapping: 'Rekod sama ada wujud kes prima facie. Rujukan P35, bukti, perakuan, surat pertuduhan dan akuan penerimaan disambungkan kepada kes.' },
  { id: 'P36', name: 'Kertas Jatuh Hukuman P36', actor: 'LTT No. 2', mapping: 'Gabungkan pertuduhan, penerimaan, representasi dan ulasan untuk keputusan LTT. Rekod makluman, akuan penerimaan keputusan dan susulan rayuan selepas keputusan.' },
  { id: 'P37', name: 'Kertas Jatuh Hukuman P37', actor: 'LTT No. 1', mapping: 'Medan keputusan dan susulan setara dengan P36. Tajuk, borang keputusan dan surat keputusan menyebut LTT No. 1. Rujukan No. 2 di perenggan 4.1 perlu disahkan dengan pemilik templat.' },
];

const dates = new Intl.DateTimeFormat('ms-MY', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' });
export const formatDate = value => value ? dates.format(new Date(value)) : '—';
export function editable(tab, stage) {
  return tab === stage || (tab === 'notice' && stage === 'decided')
    || (['profile', 'evidence'].includes(tab) && !terminal.includes(stage));
}
export function availableTabs(record) {
  return ['profile', 'evidence', 'p35', ...order.slice(1).filter(tab =>
    tab === record.stage || Boolean(record.data[tab]) || (tab === 'notice' && record.stage === 'decided'))];
}
export function initialTab(record) {
  if (record.stage === 'closed') return 'review';
  if (record.stage === 'decided') return 'notice';
  return record.stage;
}
export async function api(path, options = {}) {
  const response = await fetch('/api/' + path, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => ({}));
    throw new Error(failure.message || 'Permintaan gagal (' + response.status + '). Cuba muat semula.');
  }
  return response.json();
}
