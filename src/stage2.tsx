import {useState} from 'react'
import {Link,useParams} from 'react-router-dom'
import {useLiveQuery} from 'dexie-react-hooks'
import {db,nextTestNo,Standard} from './db'
import {pickStd,judge} from './calc'
import {useAuth} from './auth'
const n=(v:string)=>v.trim()===''?undefined:Number(v.replace(',','.'))
const Badge=({s}:{s:string})=><span className={`px-2 py-0.5 rounded text-xs font-semibold ${s==='PASS'?'bg-green-100 text-green-700':s==='FAIL'?'bg-red-100 text-red-700':'bg-slate-200 text-slate-600'}`}>{s}</span>

export function Standards(){
 const {can}=useAuth();const L=useLiveQuery(()=>db.standards.toArray(),[])||[]
 const [f,setF]=useState({parameter:'',product:'',min:'',max:'',unit:'',method:'',ref:'',effective:new Date().toISOString().slice(0,10),version:'1'})
 const add=async()=>{const mn=n(f.min),mx=n(f.max);if(!f.parameter.trim()||!f.unit.trim())return alert('Parameter dan satuan wajib')
  if((mn!=null&&isNaN(mn))||(mx!=null&&isNaN(mx)))return alert('Min/Max harus angka');if(mn==null&&mx==null)return alert('Isi minimal salah satu: Min atau Max')
  if(mn!=null&&mx!=null&&mn>mx)return alert('Min tidak boleh > Max')
  const s:Standard={parameter:f.parameter.trim(),product:f.product.trim(),min:mn,max:mx,unit:f.unit,method:f.method,ref:f.ref,effective:f.effective,version:f.version};await db.standards.add(s);setF({...f,parameter:'',min:'',max:''})}
 const ph:Record<string,string>={parameter:'Parameter (mis. FFA)',product:'Produk (kosong = semua)',min:'Min',max:'Max',unit:'Satuan',method:'Metode uji',ref:'Referensi standar',version:'Versi'}
 return <div className="space-y-4"><h1 className="text-xl font-semibold">Standar Mutu</h1>
 <div className="text-sm text-slate-600">Nilai standar diisi sendiri sesuai spesifikasi perusahaan Anda dan perlu diverifikasi.</div>
 {can('standard')?<div className="card grid md:grid-cols-4 gap-2">{Object.keys(ph).map(k=><input key={k} className="inp" placeholder={ph[k]} value={(f as Record<string,string>)[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}
 <input type="date" className="inp" value={f.effective} onChange={e=>setF({...f,effective:e.target.value})}/><button className="btn md:col-span-4" onClick={add}>Tambah Standar</button></div>:<div className="text-sm text-slate-500">Role Anda tidak dapat mengubah standar.</div>}
 <div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th>Parameter</th><th>Produk</th><th>Min</th><th>Max</th><th>Satuan</th><th>Metode</th><th>Berlaku</th><th>Ver</th><th></th></tr></thead><tbody>
 {L.map(s=><tr key={s.id} className="border-t"><td>{s.parameter}</td><td>{s.product||'Semua'}</td><td>{s.min??'-'}</td><td>{s.max??'-'}</td><td>{s.unit}</td><td>{s.method}</td><td>{s.effective}</td><td>{s.version}</td>
 <td>{can('standard')&&<button className="text-red-600 text-xs" onClick={()=>confirm('Hapus?')&&db.standards.delete(s.id!)}>Hapus</button>}</td></tr>)}</tbody></table></div></div>}

export function Tests(){
 const {user,can}=useAuth();const S=useLiveQuery(()=>db.samples.toArray(),[])||[];const St=useLiveQuery(()=>db.standards.toArray(),[])||[];const T=useLiveQuery(()=>db.tests.orderBy('id').reverse().toArray(),[])||[]
 const [f,setF]=useState({sampleNo:'',parameter:'',method:'',value:'',note:''});const [err,setErr]=useState('')
 const smp=S.find(s=>s.no===f.sampleNo);const std=smp&&f.parameter?pickStd(St,f.parameter,smp.product):undefined
 const save=async()=>{setErr('');const v=n(f.value);if(!smp)return setErr('Pilih sampel');if(!f.parameter.trim())return setErr('Parameter wajib');if(v==null||isNaN(v))return setErr('Hasil harus angka')
  await db.tests.add({no:await nextTestNo(),sampleNo:smp.no,parameter:f.parameter.trim(),method:f.method,value:v,unit:std?.unit||'',min:std?.min,max:std?.max,stdVer:std?.version||'',status:judge(v,std),analyst:user!.name,date:new Date().toISOString(),note:f.note});setF({...f,value:'',note:''})}
 return <div className="space-y-4"><h1 className="text-xl font-semibold">Pengujian Laboratorium</h1>
 {can('write')?<div className="card grid md:grid-cols-2 gap-2"><select className="inp" value={f.sampleNo} onChange={e=>setF({...f,sampleNo:e.target.value})}><option value="">Pilih sampel</option>{S.map(s=><option key={s.id} value={s.no}>{s.no} – {s.product}</option>)}</select>
 <input className="inp" placeholder="Parameter (sama dengan di Standar)" value={f.parameter} onChange={e=>setF({...f,parameter:e.target.value})}/>
 <input className="inp" placeholder="Metode analisis" value={f.method} onChange={e=>setF({...f,method:e.target.value})}/><input className="inp" inputMode="decimal" placeholder="Hasil" value={f.value} onChange={e=>setF({...f,value:e.target.value})}/>
 <input className="inp md:col-span-2" placeholder="Catatan analis" value={f.note} onChange={e=>setF({...f,note:e.target.value})}/>
 <div className="text-sm md:col-span-2">{std?`Standar: ${std.min??'-'} s/d ${std.max??'-'} ${std.unit} (v${std.version})`:'Belum ada standar yang cocok → status NO STANDARD'}</div>
 {err&&<div className="text-red-600 text-sm">{err}</div>}<button className="btn md:col-span-2" onClick={save}>Simpan Hasil Uji</button></div>:<div className="text-sm text-slate-500">Mode baca saja.</div>}
 <div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-slate-500"><th>No</th><th>Sampel</th><th>Parameter</th><th>Hasil</th><th>Status</th><th>Analis</th></tr></thead><tbody>
 {T.map(t=><tr key={t.id} className="border-t"><td>{t.no}</td><td><Link className="text-teal" to={`/samples/${S.find(s=>s.no===t.sampleNo)?.id}`}>{t.sampleNo}</Link></td><td>{t.parameter}</td><td>{t.value} {t.unit}</td><td><Badge s={t.status}/></td><td>{t.analyst}</td></tr>)}</tbody></table></div></div>}

export function SampleDetail(){
 const {id}=useParams();const s=useLiveQuery(()=>db.samples.get(Number(id)),[id]);const T=useLiveQuery(()=>s?db.tests.where('sampleNo').equals(s.no).toArray():[],[s])||[]
 if(!s)return <div>Sampel tidak ditemukan. <Link className="text-teal" to="/samples">Kembali</Link></div>
 return <div className="space-y-4"><Link className="text-teal text-sm" to="/samples">← Sampel</Link><h1 className="text-xl font-semibold">{s.no}</h1>
 <div className="card grid grid-cols-2 gap-2 text-sm">{([['Produk',s.product],['Batch',s.batch],['Supplier',s.supplier],['Jenis',s.type],['Tanggal',s.date],['Status',s.status],['Catatan',s.note]] as const).map(([k,v])=><div key={k}><span className="text-slate-500">{k}: </span>{v||'-'}</div>)}</div>
 <div className="card"><div className="font-medium mb-1">Riwayat Pengujian</div>{T.length?T.map(t=><div key={t.id} className="border-t py-1 text-sm flex gap-3"><span>{t.no}</span><span>{t.parameter}: {t.value} {t.unit}</span><Badge s={t.status}/><span className="text-slate-500">{t.analyst}</span></div>):<div className="text-sm text-slate-500">Belum ada pengujian.</div>}</div></div>}
