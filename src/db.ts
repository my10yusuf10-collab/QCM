import Dexie, { Table } from 'dexie'
export type Status='Registered'|'Waiting'|'In Progress'|'Completed'|'Approved'|'Rejected'|'On Hold'
export const STATUSES:Status[]=['Registered','Waiting','In Progress','Completed','Approved','Rejected','On Hold']
export interface Sample{id?:number;no:string;date:string;product:string;batch:string;supplier:string;type:string;status:Status;note:string}
export interface Calc{id?:number;kind:string;date:string;sampleNo:string;analyst:string;inputs:string;result:number;unit:string}
export type Role='Super Admin'|'QC Manager'|'QC Supervisor'|'Laboratory Analyst'|'QC Inspector'|'Viewer'
export const ROLES:Role[]=['Super Admin','QC Manager','QC Supervisor','Laboratory Analyst','QC Inspector','Viewer']
export interface User{id?:number;username:string;name:string;role:Role;hash:string}
export interface Standard{id?:number;parameter:string;product:string;min?:number;max?:number;unit:string;method:string;ref:string;effective:string;version:string}
export interface TestRec{id?:number;no:string;sampleNo:string;parameter:string;method:string;value:number;unit:string;min?:number;max?:number;stdVer:string;status:'PASS'|'FAIL'|'NO STANDARD';analyst:string;date:string;note:string}
class DB extends Dexie{samples!:Table<Sample,number>;calcs!:Table<Calc,number>;users!:Table<User,number>;standards!:Table<Standard,number>;tests!:Table<TestRec,number>
constructor(){super('qcmaster');this.version(1).stores({samples:'++id,no,status',calcs:'++id,kind'});this.version(2).stores({users:'++id,&username',standards:'++id,parameter',tests:'++id,sampleNo'})}}
export const db=new DB()
export async function nextNo(){const n=await db.samples.count()+1;return `SMP-${new Date().getFullYear()}-${String(n).padStart(4,'0')}`}
export async function seedDemo(){const t=new Date().toISOString().slice(0,10);const P=['CPO','RBD Olein','Kernel','Kopra'];
for(let i=0;i<8;i++)await db.samples.add({no:await nextNo(),date:t,product:P[i%4],batch:`B${100+i}`,supplier:'Demo Supplier',type:i%2?'Produk Jadi':'Bahan Baku',status:STATUSES[i%7],note:'DATA DEMO'})}

export const sha=async(s:string)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('')
export async function seedUsers(){if(await db.users.count())return;const h=await sha('demo123')
for(const [u,n,r] of [['admin','Admin Demo','Super Admin'],['manager','Manager Demo','QC Manager'],['supervisor','Supervisor Demo','QC Supervisor'],['analis','Analis Demo','Laboratory Analyst'],['inspektor','Inspektor Demo','QC Inspector'],['viewer','Viewer Demo','Viewer']] as const)await db.users.add({username:u,name:n,role:r,hash:h})}
export async function nextTestNo(){const n=await db.tests.count()+1;return `TST-${new Date().getFullYear()}-${String(n).padStart(4,'0')}`}
