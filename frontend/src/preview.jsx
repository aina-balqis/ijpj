import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { documentTitle, panelName } from './model';

export function Preview({ record, schema, tab, onClose }) {
  const [doc, setDoc] = useState(tab);
  const choices = [[tab, documentTitle(tab, record.route)]];
  if (tab === 'p35' && record.route === 'P36' && record.snapshots.review) choices.push(['annexD', 'Lampiran D · Penemuan P36']);
  if (tab === 'charge') choices.push(['chargeAck', 'Akuan penerimaan pertuduhan']);
  if (tab === 'notice') choices.push(['noticeAck', 'Akuan penerimaan keputusan']);
  const title = choices.find(([key]) => key === doc)[1];
  const snapshot = doc === 'annexD' ? 'review' : tab;
  const data = record.snapshots[snapshot] || record.data;
  const profile = data.profile;
  const panel = panelName(tab === 'p35' ? '' : record.route);
  const officialDraft = ['charge','chargeAck','notice','noticeAck'].includes(doc);
  const groups = doc === 'p35' ? ['profile','evidence','p35']
    : doc === 'review' ? ['profile','evidence','p35','review']
    : doc === 'hearing' ? ['profile','evidence','review','charge','response','hearing'] : [tab];
  const letterSource = doc.startsWith('charge') ? data.charge : data.notice;

  function writeGroup(name, fields, values) {
    const entries = fields.filter(f => values?.[f.key]);
    if (!entries.length) return null;
    return <section className="paper-group" key={name}>
      <h3>{name}</h3><dl>{entries.map(f => <div key={f.key}><dt>{f.label}</dt><dd>{values[f.key]}</dd></div>)}</dl>
    </section>;
  }

  const paper = (
      <article className="paper">
        <div className="paper-stamp">DRAF DEMO</div>
        <p>{panel} · {profile.reference}</p>
        <h2>{title}</h2>
        {doc === 'annexD' ? <>
          <p>{profile.name} · {profile.position}</p>
          {schema.review.slice(1).map(group => writeGroup(group.title, group.fields, data.review))}
        </> : officialDraft ? <>
          <div className="letter-address"><strong>{profile.name}</strong>{profile.homeAddress && <div>{profile.homeAddress}</div>}
            {profile.officeAddress && <div>Melalui Ketua Jabatan<br/>{profile.officeAddress}</div>}</div>
          <p><strong>Rujukan surat:</strong> {letterSource?.reference || '_________________'}</p>
          <p><strong>Tarikh surat:</strong> {letterSource?.issued || '_________________'}</p>
          {doc.endsWith('Ack') ? <p>Saya, {profile.name}, mengakui penerimaan surat di atas pada {letterSource?.received || '_________________'}.</p>
            : doc === 'charge' ? <p className="letter-body">{data.charge?.text || 'Teks pertuduhan belum disimpan.'}</p>
            : <><p className="letter-body">{record.snapshots.hearing?.hearing?.outcome || 'Keputusan belum direkodkan.'}</p>
                {record.snapshots.hearing?.hearing?.sanction && <p className="letter-body">{record.snapshots.hearing.hearing.sanction}</p>}
                {data.notice?.appealDue && <p>Tarikh akhir rayuan yang direkodkan ialah {data.notice.appealDue}.</p>}</>}
          <p className="signature">_________________________<br/>{doc.endsWith('Ack') ? profile.name : 'Pengerusi LTT'}</p>
        </> : groups.flatMap(group => schema[group].map(part => writeGroup(part.title, part.fields, data[group])))}
      </article>
  );

  return <>
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="preview-dialog">
        <DialogHeader><DialogTitle>Pratonton dokumen</DialogTitle>
          <DialogDescription>Draf demo daripada rekod yang tersimpan.</DialogDescription></DialogHeader>
        <div className="preview-controls">
          <select className="select-field" value={doc} aria-label="Dokumen cetak" onChange={e => setDoc(e.target.value)}>
            {choices.map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <Button onClick={() => window.print()}><Printer/> Cetak / PDF</Button>
        </div>
        {paper}
      </DialogContent>
    </Dialog>
    {createPortal(<div className="print-only" aria-hidden="true">{paper}</div>, document.body)}
  </>;
}
