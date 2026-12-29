import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock3, FileText, LockKeyhole, Printer, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { api, availableTabs, documentTitle, editable, formatDate, initialTab, labels, order, panelName, short } from './model';
import { Preview } from './preview';

const hints = {
  profile: 'Butiran pegawai dan perkhidmatan yang digunakan dalam kertas kes.',
  evidence: 'Rekodkan kronologi, bukti dan rujukan lampiran. Kod lampiran mengikut kertas masing-masing.',
  p35: 'Rekodkan penentuan pengerusi dan laluan kes dalam Lampiran C.',
  review: 'Rekodkan penemuan pengerusi, sebab keputusan dan rujukan bukti.',
  charge: 'Rekodkan surat pertuduhan, tarikh pegawai terima surat dan bukti penyampaian.',
  response: 'Masukkan tarikh akhir yang disahkan dan rekod sama ada representasi diterima.',
  hearing: 'Rekodkan keputusan LTT yang telah dibuat serta butiran hukuman jika berkenaan.',
  notice: 'Kemas kini butiran surat keputusan, penerimaan dan susulan rayuan.',
};
const actions = {
  p35: 'Rekod penentuan P35', review: 'Rekod penemuan', charge: 'Sahkan penyampaian',
  response: 'Sahkan representasi', hearing: 'Rekod keputusan LTT',
};

export function CaseWorkspace({ initial, schema, onNotice }) {
  const [record, setRecord] = useState(initial);
  const [tab, setTab] = useState(initialTab(initial));
  const [editorKey, setEditorKey] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const errorRef = useRef(null);
  const tabs = availableTabs(record);
  const writable = editable(tab, record.stage);
  const canAdvance = tab === record.stage;
  const officer = record.data.profile;

  useEffect(() => {
    if (!dirty) return;
    const unload = event => { event.preventDefault(); event.returnValue = ''; };
    const navigate = event => {
      if (event.target.closest('a[href^="#"]') && !window.confirm('Buang perubahan borang yang belum disimpan?')) event.preventDefault();
    };
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', navigate, true);
    return () => {
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', navigate, true);
    };
  }, [dirty]);

  function switchTab(next) {
    if (next === tab || busy) return;
    if (dirty && !window.confirm('Buang perubahan borang yang belum disimpan?')) return;
    setDirty(false);
    setError('');
    setTab(next);
  }

  function submit(event) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (event.nativeEvent.submitter?.value === 'advance') setConfirm(values);
    else save(values, false);
  }

  async function save(values, advance) {
    setConfirm(null);
    setBusy(true);
    setError('');
    try {
      const updated = await api('cases/' + record.id, { method: 'PUT', body: { version: record.version, tab, values, advance } });
      setRecord(updated);
      setDirty(false);
      setEditorKey(key => key + 1);
      if (advance) {
        setTab(initialTab(updated));
        window.scrollTo(0, 0);
      }
      onNotice(advance ? 'Peringkat disahkan.' : 'Perubahan disimpan.');
    } catch (failure) {
      setError(failure.message);
      requestAnimationFrame(() => errorRef.current?.focus());
    } finally {
      setBusy(false);
    }
  }

  return <>
    <a className="back-link" href="#kes"><ArrowLeft size={16}/> Daftar kes</a>
    <div className="page-title case-title">
      <div><span className="case-ref">{officer.reference}</span><h1>{officer.name}</h1><p>{officer.placement || 'Penempatan belum diisi'}</p></div>
      <Badge className="case-status" variant="outline">{record.route && record.route + ' · '}{labels[record.stage]}</Badge>
    </div>
    <section className="surface progress" aria-label="Kemajuan kes">
      {order.map((item, index) => {
        const unlocked = tabs.includes(item);
        const done = Boolean(record.snapshots[item]);
        const selected = item === tab;
        const current = (record.stage === item || (item === 'notice' && record.stage === 'decided'));
        return <button type="button" className={selected ? 'selected' : ''} key={item} onClick={() => switchTab(item)}
          disabled={!unlocked} aria-current={selected ? 'step' : undefined}>
          <span className={done ? 'step complete' : current ? 'step current' : 'step'}>{done ? <Check size={15}/> : index + 1}</span>
          <span>{short[item]}</span>
        </button>;
      })}
    </section>
    <div className="case-grid">
      <Tabs className="case-tabs" value={tab} onValueChange={switchTab}>
        <TabsList aria-label="Bahagian rekod" className="section-tabs">
          {tabs.map(item => <TabsTrigger key={item} value={item}>{labels[item]}</TabsTrigger>)}
        </TabsList>
        <TabsContent value={tab} className="surface editor">
          <header>
            <div><h2>{documentTitle(tab, record.route)}</h2><p>{hints[tab]}</p></div>
            {order.includes(tab) && <Button type="button" variant="outline" onClick={() => {
              if (dirty) onNotice('Simpan perubahan dahulu untuk melihat draf terkini.');
              else setPreview(true);
            }}><Printer/> Pratonton</Button>}
          </header>
          {!writable && <div className="locked"><LockKeyhole size={15}/> Rekod peringkat ini boleh dibaca dan dicetak.</div>}
          <form id="case-editor" key={tab + editorKey} onSubmit={submit} onChange={() => setDirty(true)}>
            {schema[tab].map(group => <fieldset key={group.title}>
              <legend>{group.title}</legend>
              <div className="form-grid">
                {group.fields.map(field => <CaseField key={field.key} field={field}
                  value={record.data[tab]?.[field.key] ?? ''} locked={!writable || busy}/>)}
              </div>
            </fieldset>)}
            {error && <p tabIndex={-1} ref={errorRef} className="error-box" role="alert">{error}</p>}
            {writable && <div className="editor-actions">
              <Button type="submit" variant="outline" disabled={busy}><Save/> {busy ? 'Menyimpan…' : 'Simpan draf'}</Button>
              {canAdvance && <Button type="submit" value="advance" disabled={busy}>{actions[tab]} <ArrowRight/></Button>}
            </div>}
          </form>
        </TabsContent>
      </Tabs>
      <aside className="case-aside">
        <section className="surface routing"><div className="context-label">Laluan dan lembaga</div>
          <h2>{record.route ? panelName(record.route) : 'Penentuan P35'}</h2>
          <p>{record.route ? documentTitle('review', record.route) : 'LTT Kumpulan Sokongan (No. 2)'}</p>
        </section>
        <section className="surface timeline">
          <h2><Clock3 size={17}/> Sejarah peringkat</h2>
          <ol>{record.events.map((entry, i) => <li key={entry.at + '-' + i}><strong>{entry.detail}</strong><small>{formatDate(entry.at)}</small></li>)}</ol>
        </section>
      </aside>
    </div>
    {confirm && <AlertDialog open onOpenChange={open => { if (!open) setConfirm(null); }}>
      <AlertDialogContent className="dialog-card">
        <AlertDialogHeader><AlertDialogTitle>Sahkan peringkat ini?</AlertDialogTitle>
          <AlertDialogDescription>
            {tab === 'review' && confirm.finding === 'Tidak wujud'
              ? 'Penemuan tidak wujud akan menutup kes dalam demo. Rekod yang disahkan akan tersedia dalam mod baca sahaja.'
              : 'Keputusan atau rekod peringkat ini akan dikunci selepas disahkan.'}
          </AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Kembali</AlertDialogCancel>
          <AlertDialogAction onClick={() => save(confirm, true)}>Sahkan rekod</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>}
    {preview && <Preview record={record} schema={schema} tab={tab} onClose={() => setPreview(false)}/>}
  </>;
}

function CaseField({ field, value, locked }) {
  const { key, label, type, options, required } = field;
  const id = 'field-' + key;
  const props = { name: key, id, disabled: locked, defaultValue: value };
  let control;
  if (type === 'textarea') control = <Textarea {...props} maxLength={8000} rows={3}/>;
  else if (type === 'select') {
    control = <select {...props} className="select-field"><option value="">Pilih</option>
      {options.map(option => <option key={option}>{option}</option>)}</select>;
  } else {
    const limits = type === 'number' ? { min: 0, max: 99999, step: 1 } : { maxLength: 250 };
    control = <Input {...props} {...limits} type={type}/>;
  }
  return <div className={type === 'textarea' ? 'field span' : 'field'}>
    <Label htmlFor={id}>{label} {required && !locked && <span className="required-note">(wajib untuk sahkan)</span>}</Label>{control}
  </div>;
}
