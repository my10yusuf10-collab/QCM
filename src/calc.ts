export const BASES:Record<string,number>={'Asam palmitat (256,4)':256.4,'Asam oleat (282,5)':282.5,'Asam laurat (200,3)':200.3}
export const ffa=(V:number,B:number,N:number,BE:number,W:number)=>((V-B)*N*BE)/(10*W)
export const av=(V:number,B:number,N:number,W:number)=>((V-B)*N*56.1)/W
export const soxhlet=(w:number,empty:number,fin:number)=>((fin-empty)/w)*100
