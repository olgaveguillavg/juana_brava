// A cold project waits before committing the history entry. Later navigation cancels it.
export function createNavigationGate({requires,ready,load}){
 let epoch=0;
 return {
  cancel:()=>{epoch++},
  run(path,commit,fallback){
   const ticket=++epoch;
   if(!requires(path)||ready()){commit();return;}
   return Promise.resolve().then(load).then(
    ()=>{if(ticket===epoch)commit()},
    error=>{if(ticket===epoch)fallback(error)}
   );
  }
 };
}
