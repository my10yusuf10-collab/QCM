import Dexie, { Table } from 'dexie'
export type Status='Registered'|'Waiting'|'In Progress'|'Completed'|'Approved'|'Rejected'|'On Hold'
export const STATUSES:Status[]=['Registered','Waiting','In Progress','Completed','Approved','Rejected','On Hold']
export interface Sample{id?:number;no:string;date:string;product:string;batch:string;supplier:string;type:string;status:Status;note:string}
export interface Calc{id?:number;kind:string;date:string;sampleNo:string;analyst:string;inputs:string;result:number;unit:string}
class DB extends Dexie{samples!:Table<Sample,number>;calcs!:Table<Calc,number>
constructor(){super('qcmaster');this.version(1).stores({samples:'++id,no,status',calcs:'++id,kind'})}}
export const db=new DB()
export async function nextNo(){const n=await db.samples.count()+1;return `SMP-${new Date().getFullYear()}-${String(n).padStart(4,'0')}`}
export async function seedDemo(){const t=new Date().toISOString().slice(0,10);const P=['CPO','RBD Olein','Kernel','Kopra'];
for(let i=0;i<8;i++)await db.samples.add({no:await nextNo(),date:t,product:P[i%4],batch:`B${100+i}`,supplier:'Demo Supplier',type:i%2?'Produk Jadi':'Bahan Baku',status:STATUSES[i%7],note:'DATA DEMO'})}
