import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/manrope';
import {
  Activity, ArrowDownLeft, ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, CircleHelp,
  Clock3, FileCheck2, FileText, FolderOpen, LayoutList, Plus, Scale, Search, ShieldCheck, CircleX,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { api, documentTitle, formatDate, labels, sourceForms, terminal } from './model';
import { CaseWorkspace } from './workspace';
import './styles.css';

function useLocation() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || 'kes');
  useEffect(() => {
    const listen = () => setRoute(window.location.hash.slice(1) || 'kes');
    window.addEventListener('hashchange', listen);
    return () => window.removeEventListener('hashchange', listen);
  }, []);
  return route;
}

function App() {
  const route = useLocation();
  const id = /^kes\/(\d+)$/.exec(route)?.[1];
  const guide = route === 'panduan';
  const [screen, setScreen] = useState({ route: null });
  const [create, setCreate] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let active = true;
    if (guide) return;
    const pending = id ? Promise.all([api('cases/' + id), api('forms')]) : api('cases');
    pending.then(body => { if (active) setScreen({ route, body }); })
      .catch(error => { if (active) setScreen({ route, error: error.message }); });
    return () => { active = false; };
  }, [route, id, guide]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3700);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => { window.scrollTo(0, 0); }, [route]);

  const openCreate = (sample = false) => setCreate(sample ? {
    reference: 'DEMO-' + String(Date.now()).slice(-6), name: 'Pegawai Contoh', placement: 'Bahagian Operasi Contoh',
  } : {});
  return (
    <>
      <div className="app-shell">
        <aside className="sidebar">
          <a href="#kes" className="brand"><span className="brand-icon"><Scale size={21}/></span><span>Ruang<span>Tatatertib</span></span></a>
          <nav aria-label="Navigasi utama">
            <a href="#kes" aria-current={!guide ? 'page' : undefined}><LayoutList size={18}/> Daftar kes</a>
            <a href="#panduan" aria-current={guide ? 'page' : undefined}><BookOpen size={18}/> Panduan borang</a>
          </nav>
          <div className="local"><span className="local-icon"><ShieldCheck size={17}/></span><span><strong>Demo tempatan</strong><small>Data rekaan sahaja</small></span></div>
        </aside>
        <div className="page">
          <header className="topbar">
            <div className="breadcrumbs"><a href="#kes">Ruang kerja</a><ChevronRight size={14}/><span>{guide ? 'Panduan borang' : id ? 'Butiran kes' : 'Daftar kes'}</span></div>
            <a className="help-link" href="#panduan" aria-label="Buka panduan borang"><CircleHelp size={17}/> <span>Panduan</span></a>
          </header>
          <main className="content" id="content">
            {guide ? <Guide/> : screen.route !== route ? <p role="status" className="loading">Memuatkan rekod…</p>
              : screen.error ? <div className="error-box" role="alert">{screen.error}</div>
              : id ? <CaseWorkspace key={id} initial={screen.body[0]} schema={screen.body[1]} onNotice={setToast}/>
              : <Dashboard cases={screen.body} onCreate={openCreate}/>}
          </main>
        </div>
      </div>
      {create && <NewCase initial={create} close={() => setCreate(null)} complete={created => {
        setCreate(null);
        window.location.hash = 'kes/' + created.id;
        setToast('Kes baharu didaftarkan.');
      }}/>}
      {toast && <div className="toast" role="status"><Check size={17}/> {toast}</div>}
    </>
  );
}

function Dashboard({ cases, onCreate }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const active = cases.filter(item => !terminal.includes(item.stage)).length;
  const decided = cases.filter(item => item.stage === 'decided').length;
  const totals = [
    ['Jumlah kes', cases.length, FolderOpen, 'blue'],
    ['Dalam tindakan', active, Clock3, 'amber'],
    ['Keputusan direkod', decided, FileCheck2, 'green'],
    ['Ditutup', cases.length - active - decided, CircleX, 'gray'],
  ];
  const search = query.trim().toLocaleLowerCase();
  const visible = cases.filter(item => (!status || item.stage === status) &&
    [item.reference, item.name, item.placement].some(value => value?.toLocaleLowerCase().includes(search)));

  return (
    <>
      <div className="page-title">
        <div><h1>Daftar kes tatatertib</h1><p>Semak status dan urus kertas tatatertib setiap kes.</p></div>
        <Button onClick={() => onCreate()}><Plus/> Kes baharu</Button>
      </div>
      <section className="workflow-banner" aria-label="Aliran kerja kes">
        <div className="banner-copy"><h2>Aliran tatatertib</h2><p>Mulakan dengan penentuan P35, kemudian ikut laluan yang direkodkan oleh pengerusi.</p>
          <a href="#panduan">Lihat panduan borang <ArrowRight size={15}/></a>
        </div>
        <div className="banner-flow" aria-hidden="true">
          <span className="flow-start"><FileText size={19}/><strong>P35</strong><small>Penentuan</small></span>
          <div className="flow-branch"><ArrowDownLeft size={17}/><ArrowDownLeft size={17}/></div>
          <div className="flow-choices">
            <span><strong>P36</strong><small>Wujud kesalahan</small></span>
            <span><strong>P37</strong><small>Prima facie</small></span>
          </div>
        </div>
      </section>
      <section className="metrics" aria-label="Ringkasan kes">
        {totals.map(([label, amount, Icon, tone]) => (
          <div className="metric" key={label}><span className={'metric-icon ' + tone}><Icon size={19}/></span>
            <div><p>{label}</p><strong>{amount}</strong></div></div>
        ))}
      </section>
      <section className="surface case-list">
        <header className="list-head">
          <div><h2>Senarai kes</h2><p>{visible.length} rekod</p></div>
          <div className="filters">
            <div className="search-box"><Search size={17}/><Input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Cari kes" aria-label="Carian kes" type="search"/></div>
            <div className="selector"><select value={status} onChange={e => setStatus(e.target.value)} aria-label="Tapis peringkat">
              <option value="">Semua peringkat</option>
              {['p35','review','charge','response','hearing','decided','closed'].map(stage => <option key={stage} value={stage}>{labels[stage]}</option>)}
            </select><ChevronDown size={15}/></div>
          </div>
        </header>
        {visible.length ? (
          <Table aria-label="Rekod kes tatatertib">
            <TableHeader><TableRow><TableHead>No. rujukan</TableHead><TableHead>Pegawai / Penempatan</TableHead>
              <TableHead>Laluan</TableHead><TableHead>Peringkat</TableHead><TableHead>Dikemas kini</TableHead><TableHead><span className="sr-only">Buka</span></TableHead></TableRow></TableHeader>
            <TableBody>{visible.map(item => (
              <TableRow key={item.id}>
                <TableCell><a className="reference" href={'#kes/' + item.id}>{item.reference}</a></TableCell>
                <TableCell><strong>{item.name}</strong><small>{item.placement || '—'}</small></TableCell>
                <TableCell>{item.route || '—'}</TableCell>
                <TableCell><Status item={item}/></TableCell>
                <TableCell className="muted">{formatDate(item.updated)}</TableCell>
                <TableCell><a className="open-case" href={'#kes/' + item.id} aria-label={'Buka kes ' + item.reference}><ChevronRight size={18}/></a></TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
        ) : (
          <div className="empty-list">
            <span className="empty-icon">{cases.length ? <Search size={23}/> : <FolderOpen size={25}/>}</span>
            <h3>{cases.length ? 'Tiada hasil carian' : 'Belum ada rekod kes'}</h3>
            <p>{cases.length ? 'Cuba kata kunci atau peringkat lain.' : 'Daftarkan kes rekaan untuk mencuba aliran P35, P36 dan P37.'}</p>
            {!cases.length && <Button variant="outline" onClick={() => onCreate(true)}>Isi contoh demo <ArrowRight/></Button>}
          </div>
        )}
      </section>
    </>
  );
}

function Status({ item }) {
  const tone = item.stage === 'decided' ? 'green' : item.stage === 'closed' ? 'gray'
    : ['charge', 'response'].includes(item.stage) ? 'amber' : 'blue';
  return <Badge variant="secondary" className={'status ' + tone}><span/>{documentTitle(item.stage, item.route)}</Badge>;
}

function NewCase({ initial, close, complete }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function create(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      complete(await api('cases', { method: 'POST', body: Object.fromEntries(new FormData(event.currentTarget)) }));
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }
  return <Dialog open onOpenChange={open => { if (!open && !busy) close(); }}>
    <DialogContent className="dialog-card">
      <DialogHeader><DialogTitle>Buka kes baharu</DialogTitle>
        <DialogDescription>Setiap kes bermula dengan penentuan P35.</DialogDescription></DialogHeader>
      <form onSubmit={create} className="new-form">
        <Label htmlFor="new-reference">No. rujukan kes</Label>
        <Input id="new-reference" name="reference" required maxLength={250} defaultValue={initial.reference} placeholder="DEMO-001"/>
        <Label htmlFor="new-name">Nama penuh pegawai</Label>
        <Input id="new-name" name="name" required maxLength={250} defaultValue={initial.name} placeholder="Pegawai Contoh"/>
        <Label htmlFor="new-placement">Negeri, bahagian atau penempatan</Label>
        <Input id="new-placement" name="placement" maxLength={250} defaultValue={initial.placement}/>
        {error && <p className="error-box" role="alert">{error}</p>}
        <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={close}>Batal</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Mendaftar…' : 'Buka kes'}</Button></DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}

function Guide() {
  return <>
    <a className="back-link" href="#kes"><ArrowLeft size={16}/> Daftar kes</a>
    <div className="page-title"><div><h1>Panduan borang</h1><p>Lima kertas sumber dan cara setiap keputusan direkodkan.</p></div></div>
    <div className="guide-layout">
      <section className="surface guide-forms">
        <h2>Pemetaan borang</h2>
        {sourceForms.map(({ id, name, actor, mapping }) => (
          <article key={name}>
            <span className="guide-icon"><FileText size={19}/></span>
            <div><h3>{name}</h3><small>{actor}</small><p>{mapping}</p></div>
            <Badge variant="outline">{id}</Badge>
          </article>
        ))}
      </section>
      <aside className="surface guide-aside">
        <Activity size={20}/><h2>Aliran rekod kes</h2>
        <ol><li>Daftar maklumat dan bukti</li><li>Rekod penentuan P35</li><li>Rekod penemuan P36 atau P37</li><li>Rekod surat dan penerimaan</li>
          <li>Sahkan status representasi</li><li>Rekod keputusan LTT</li><li>Kemas kini makluman dan rayuan</li></ol>
        <p>Dalam demo, penemuan tidak wujud menutup kes. Tarikh akhir representasi dan rayuan diisi selepas semakan urus setia.</p>
      </aside>
    </div>
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);

