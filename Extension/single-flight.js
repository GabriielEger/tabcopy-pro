// Reject repeated commands while busy instead of accumulating a queue.
export function singleFlight(task) {
  let busy = false;
  return async (...args) => {
    if (busy) return {ok:false,message:'Operação em andamento; aguarde a conclusão.',code:'busy'};
    busy = true;
    try { return await task(...args); }
    finally { busy = false; }
  };
}
