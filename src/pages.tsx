import {useState} from 'react'
import {Link} from 'react-router-dom'
import {useAuth} from './auth'
import {useLiveQuery} from 'dexie-react-hooks'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import * as XLSX from 'xlsx'
import {jsPDF} from 'jspdf'
import {db,STATUSES,nextNo,seedDemo,Status} from './db'
import {BASES,ffa,av,soxhlet} from './calc'

export function Dashboard(){
 const s=useLiveQuery(()=>db.samples.toArray(),[])||[]
 const c=(x:Status)=>s.filter(i=>i.status===x).length
 const data=STATUSES.map(x=>({name:x,jumlah:c(x)}))
 const done=c('Approved')+c('Rejected'),pass=done?Math.round(c('Approved')/done*100):0
 const cards:[string,number|string][]=[['Total Sampel',s.length],['Sedang Diuji',c('In Progress')],['Menunggu',c('Waiting')+c('Registered')],['Approved/Release',c('Approved')],['Rejected',c('Rejected')],['On Hold',c('On Hold')],['% Kelulusan',pass+'%']]
 return <div className="space-y-4"><h1 className="text-xl font-semibold">Executive Dashboard</h1>
 <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{cards.map(([k,v])=><div key={k} className="card"><div className="text-xs text-slate-500">{k}</div><div className="text-2xl font-bold text-navy">{v}</div></div>)}</div>
 <div className="card h-72"><ResponsiveContainer><BarChart data={data}><XAxis dataKey="name" fontSize={11}/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="jumlah" fill="#14b8a6"/></BarChart></ResponsiveContainer></div>
 {!s.length&&<button className="btn" onClick={seedDemo}>Muat data demo</button>}</div>}

export function Samples(){
 const {can}=useAuth()
 const s=useLiveQuery(()=>db.samples.toArray(),[])||[]
 const [q,setQ]=useState('');const [f,setF]=useState({product:'',batch:'',supplier:'',type:'Bahan Baku',note:''})
 const add=async()=>{if(!f.product.trim()||!f.batch.trim())return alert('Produk dan batch wajib diisi');
  await db.samples.add({...f,no:await nextNo(),date:new Date().toISOString().slice(0,10),status:'Registered'});setF({...f,product:'',batch:'',note:''})}
 const shown=s.filter(i=>JSON.stringify(i).toLowerCase().includes(q.toLowerCase()))
 const xl=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(shown),'Sampel');XLSX.writeFile(wb,'laporan-sampel.xlsx')}
 return <div className="space-y-4"><h1 className="text-xl font-semibold">Sample Management</h1>
 {can('write')&&<div className="card grid md:grid-cols-5 gap-2">
 {(['product','batch','supplier','note'] as const).map(k=><input key={k} className="inp" placeholder={k} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}
 <select className="inp" value={f.type} onChange={e=>setF({...f,type:e.target.value})}><option>Bahan Baku</option><option>Produk Jadi</option></select>
 <button className="btn md:col-span-5" onClick={add}>Registrasi Sampel</button></div>}
 <div className="flex gap-2"><input className="inp" placeholder="Cari..." value={q} onChange={e=>setQ(e.target.value)}/><button className="btn" onClick={xl}>Excel</button></div>
 <div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th>No</th><th>Produk</th><th>Batch</th><th>Status</th><th></th></tr></thead><tbody>
 {shown.map(i=><tr key={i.id} className="border-t"><td className="py-1"><Link className="text-teal" to={`/samples/${i.id}`}>{i.no}</Link></td><td>{i.product}</td><td>{i.batch}</td>
 <td><select className="inp !py-1" value={i.status} disabled={!can('write')} onChange={e=>db.samples.update(i.id!,{status:e.target.value as Status})}>{STATUSES.map(x=><option key={x}>{x}</option>)}</select></td>
 <td>{can('standard')&&<button className="text-red-600 text-xs" onClick={()=>confirm('Hapus?')&&db.samples.delete(i.id!)}>Hapus</button>}</td></tr>)}</tbody></table></div></div>}

const num=(v:string)=>v.trim()===''?NaN:Number(v.replace(',','.'))
export function Calculators(){
 const [kind,setKind]=useState('FFA');const [v,setV]=useState<Record<string,string>>({});const [base,setBase]=useState(Object.keys(BASES)[0])
 const [out,setOut]=useState<{r:number;unit:string;formula:string}|null>(null);const [err,setErr]=useState('')
 const hist=useLiveQuery(()=>db.calcs.orderBy('id').reverse().limit(10).toArray(),[])||[]
 const fields:Record<string,string[]>={FFA:['W','V','Vb','N'],AV:['W','V','Vb','N'],Soxhlet:['W','Empty','Final']}
 const lbl:Record<string,string>={W:'Berat sampel (g)',V:'Volume titrasi (mL)',Vb:'Volume blanko (mL)',N:'Normalitas (N)',Empty:'Berat labu kosong (g)',Final:'Berat labu akhir (g)'}
 const run=()=>{setErr('');setOut(null);const x:Record<string,number>={};for(const k of fields[kind]){x[k]=num(v[k]??'');if(!isFinite(x[k]))return setErr(`${lbl[k]} wajib angka`)}
  if(x.W<=0)return setErr('Berat sampel harus > 0')
  if(kind!=='Soxhlet'&&(x.V<x.Vb))return setErr('Volume titrasi tidak boleh < blanko')
  if(kind==='Soxhlet'&&x.Final<x.Empty)return setErr('Berat labu akhir < labu kosong')
  let r=0,unit='%',fm=''
  if(kind==='FFA'){const BE=BASES[base];r=ffa(x.V,x.Vb,x.N,BE,x.W);fm=`FFA = ((${x.V}-${x.Vb}) × ${x.N} × ${BE}) / (10 × ${x.W}) = ${r.toFixed(4)} %`}
  if(kind==='AV'){r=av(x.V,x.Vb,x.N,x.W);unit='mg KOH/g';fm=`AV = ((${x.V}-${x.Vb}) × ${x.N} × 56,1) / ${x.W} = ${r.toFixed(4)} mg KOH/g`}
  if(kind==='Soxhlet'){r=soxhlet(x.W,x.Empty,x.Final);fm=`Lemak = ((${x.Final}-${x.Empty}) / ${x.W}) × 100 = ${r.toFixed(4)} %`}
  setOut({r,unit,formula:fm})}
 const save=()=>out&&db.calcs.add({kind,date:new Date().toISOString(),sampleNo:v.no||'',analyst:v.analyst||'',inputs:JSON.stringify(v),result:out.r,unit:out.unit})
 const pdf=()=>{if(!out)return;const d=new jsPDF();d.setFontSize(16);d.text('QC MASTER PRO - Laporan '+kind,14,20);d.setFontSize(11);d.text(`Sampel: ${v.no||'-'}   Analis: ${v.analyst||'-'}`,14,32);d.text(out.formula.replace(/×/g,'x'),14,44);d.text('Analis: ________    Approver: ________',14,70);d.save(`${kind}.pdf`)}
 return <div className="space-y-4"><h1 className="text-xl font-semibold">Kalkulator Laboratorium</h1>
 <div className="flex gap-2">{Object.keys(fields).map(k=><button key={k} className={`btn ${k===kind?'':'!bg-slate-400'}`} onClick={()=>{setKind(k);setOut(null);setErr('')}}>{k}</button>)}</div>
 <div className="card grid md:grid-cols-2 gap-2">
 <input className="inp" placeholder="No. sampel" value={v.no||''} onChange={e=>setV({...v,no:e.target.value})}/><input className="inp" placeholder="Analis" value={v.analyst||''} onChange={e=>setV({...v,analyst:e.target.value})}/>
 {fields[kind].map(k=><input key={k} className="inp" inputMode="decimal" placeholder={lbl[k]} value={v[k]||''} onChange={e=>setV({...v,[k]:e.target.value})}/>)}
 {kind==='FFA'&&<select className="inp" value={base} onChange={e=>setBase(e.target.value)}>{Object.keys(BASES).map(b=><option key={b}>{b}</option>)}</select>}
 <button className="btn md:col-span-2" onClick={run}>Hitung</button></div>
 {err&&<div className="text-red-600 text-sm">{err}</div>}
 {out&&<div className="card"><div className="text-3xl font-bold text-navy">{out.r.toFixed(3)} {out.unit}</div><div className="text-sm text-slate-600 my-2 break-words">{out.formula}</div><div className="flex gap-2"><button className="btn" onClick={save}>Simpan riwayat</button><button className="btn" onClick={pdf}>PDF</button></div></div>}
 <div className="card"><div className="font-medium mb-1">Riwayat</div>{hist.map(h=><div key={h.id} className="text-sm border-t py-1">{h.kind} · {h.sampleNo||'-'} · {h.result.toFixed(3)} {h.unit}</div>)}</div></div>}
