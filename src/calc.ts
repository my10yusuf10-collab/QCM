export const BASES:Record<string,number>={'Asam palmitat (256,4)':256.4,'Asam oleat (282,5)':282.5,'Asam laurat (200,3)':200.3}
export const ffa=(V:number,B:number,N:number,BE:number,W:number)=>((V-B)*N*BE)/(10*W)
export const av=(V:number,B:number,N:number,W:number)=>((V-B)*N*56.1)/W
export const soxhlet=(w:number,empty:number,fin:number)=>((fin-empty)/w)*100
import type {Standard,TestRec} from './db'
export function pickStd(list:Standard[],param:string,product:string,today=new Date().toISOString().slice(0,10)){
 return list.filter(s=>s.parameter.toLowerCase()===param.toLowerCase()&&(!s.product||s.product.toLowerCase()===product.toLowerCase())&&s.effective<=today)
 .sort((a,b)=>(b.product?1:0)-(a.product?1:0)||b.effective.localeCompare(a.effective)||b.version.localeCompare(a.version))[0]}
export function judge(v:number,s?:Standard):TestRec['status']{if(!s||(s.min==null&&s.max==null))return 'NO STANDARD'
 return (s.min!=null&&v<s.min)||(s.max!=null&&v>s.max)?'FAIL':'PASS'}
