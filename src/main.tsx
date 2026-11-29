import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {HashRouter,Routes,Route,NavLink} from 'react-router-dom'
import {LayoutDashboard,FlaskConical,Calculator,Ruler,ClipboardCheck,LogOut} from 'lucide-react'
import {AuthProvider,useAuth,Login} from './auth'
import {Standards,Tests,SampleDetail} from './stage2'
import {Dashboard,Samples,Calculators} from './pages'
import './index.css'
const nav=[['/',LayoutDashboard,'Dashboard'],['/samples',FlaskConical,'Sampel'],['/tests',ClipboardCheck,'Pengujian'],['/standards',Ruler,'Standar'],['/calc',Calculator,'Kalkulator']] as const
function Shell(){const {user,logout}=useAuth();if(!user)return <Login/>;return <HashRouter><div className="min-h-screen md:flex bg-slate-50">
<aside className="bg-navy text-white md:w-56 p-3 flex md:flex-col gap-1 overflow-x-auto"><div className="hidden md:block font-bold text-teal p-2">QC MASTER PRO</div>
{nav.map(([to,I,t])=><NavLink key={to} to={to} end className={({isActive})=>`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${isActive?'bg-teal/20 text-teal':'hover:bg-white/10'}`}><I size={18}/>{t}</NavLink>)}<div className="md:mt-auto text-xs text-slate-300 p-2 whitespace-nowrap">{user.name}<br/>{user.role}<button className="flex items-center gap-1 mt-1 text-teal" onClick={logout}><LogOut size={14}/>Keluar</button></div></aside>
<main className="flex-1 p-4"><Routes><Route path="/" element={<Dashboard/>}/><Route path="/samples" element={<Samples/>}/><Route path="/samples/:id" element={<SampleDetail/>}/><Route path="/tests" element={<Tests/>}/><Route path="/standards" element={<Standards/>}/><Route path="/calc" element={<Calculators/>}/></Routes></main></div></HashRouter>}
function App(){return <AuthProvider><Shell/></AuthProvider>}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register(import.meta.env.BASE_URL+'service-worker.js')
