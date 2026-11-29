import {createContext,useContext,useState,ReactNode} from 'react'
import {db,sha,User,Role,seedUsers} from './db'
const P:Record<Role,string[]>={'Super Admin':['write','standard'],'QC Manager':['write','standard'],'QC Supervisor':['write'],'Laboratory Analyst':['write'],'QC Inspector':['write'],Viewer:[]}
interface Ctx{user:User|null;login:(u:string,p:string)=>Promise<boolean>;logout:()=>void;can:(a:string)=>boolean}
const C=createContext<Ctx>(null as unknown as Ctx)
export const useAuth=()=>useContext(C)
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(()=>{try{return JSON.parse(sessionStorage.getItem('qcu')||'null')}catch{return null}})
 const login=async(u:string,p:string)=>{await seedUsers();const r=await db.users.where('username').equals(u.trim().toLowerCase()).first()
  if(!r||r.hash!==await sha(p))return false;sessionStorage.setItem('qcu',JSON.stringify(r));setUser(r);return true}
 const logout=()=>{sessionStorage.removeItem('qcu');setUser(null)}
 const can=(a:string)=>!!user&&P[user.role].includes(a)
 return <C.Provider value={{user,login,logout,can}}>{children}</C.Provider>}
export function Login(){const {login}=useAuth();const [u,setU]=useState('');const [p,setP]=useState('');const [e,setE]=useState('')
 return <div className="min-h-screen bg-navy flex items-center justify-center p-4"><div className="card w-full max-w-sm space-y-3">
 <div className="text-xl font-bold text-navy">QC MASTER PRO</div><input className="inp" placeholder="Username" value={u} onChange={x=>setU(x.target.value)}/>
 <input className="inp" type="password" placeholder="Password" value={p} onChange={x=>setP(x.target.value)}/>
 {e&&<div className="text-red-600 text-sm">{e}</div>}<button className="btn w-full" onClick={async()=>!(await login(u,p))&&setE('Username/password salah')}>Masuk</button>
 <div className="text-xs text-slate-500">Demo: admin, manager, supervisor, analis, inspektor, viewer — password: demo123. Login ini hanya lokal di browser, bukan keamanan produksi.</div></div></div>}
