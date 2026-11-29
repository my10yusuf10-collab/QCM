import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {HashRouter,Routes,Route,NavLink} from 'react-router-dom'
import {LayoutDashboard,FlaskConical,Calculator} from 'lucide-react'
import {Dashboard,Samples,Calculators} from './pages'
import './index.css'
const nav=[['/',LayoutDashboard,'Dashboard'],['/samples',FlaskConical,'Sampel'],['/calc',Calculator,'Kalkulator']] as const
function App(){return <HashRouter><div className="min-h-screen md:flex bg-slate-50">
<aside className="bg-navy text-white md:w-56 p-3 flex md:flex-col gap-1 overflow-x-auto"><div className="hidden md:block font-bold text-teal p-2">QC MASTER PRO</div>
{nav.map(([to,I,t])=><NavLink key={to} to={to} end className={({isActive})=>`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${isActive?'bg-teal/20 text-teal':'hover:bg-white/10'}`}><I size={18}/>{t}</NavLink>)}</aside>
<main className="flex-1 p-4"><Routes><Route path="/" element={<Dashboard/>}/><Route path="/samples" element={<Samples/>}/><Route path="/calc" element={<Calculators/>}/></Routes></main></div></HashRouter>}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register(import.meta.env.BASE_URL+'service-worker.js')
