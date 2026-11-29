// Pure helpers; process snapshots contain cumulative CPU seconds and RSS bytes.
export function processTree(rows, root) {
  const ids = new Set([root]);
  let changed;
  do { changed=false; for(const r of rows) if(ids.has(r.ppid)&&!ids.has(r.pid)){ids.add(r.pid);changed=true;} } while(changed);
  return rows.filter(r=>ids.has(r.pid));
}
export function summarize(rows, root, timestamp) {
  const tree=processTree(rows,root);
  if(!tree.some(r=>r.pid===root)) throw Error('Browser root process missing');
  return {timestamp, processCount:tree.length, rssBytes:tree.reduce((a,r)=>a+r.rss,0), privateBytes:tree.every(r=>Number.isFinite(r.privateBytes)&&r.privateBytes>=0)?tree.reduce((a,r)=>a+r.privateBytes,0):null, processes:tree};
}
export function cpuBetween(a,b) {
  const previous=new Map(a.processes.map(r=>[`${r.pid}:${r.start}`,r.cpu]));
  let seconds=0, matched=0;
  for(const r of b.processes){const old=previous.get(`${r.pid}:${r.start}`);if(old!==undefined){seconds+=Math.max(0,r.cpu-old);matched++;}}
  const elapsed=(b.timestamp-a.timestamp)/1000;
  return elapsed>0?{oneCorePercent:100*seconds/elapsed, elapsedSeconds:elapsed,matched,processChurn:matched!==a.processCount||matched!==b.processCount}:null;
}
export function parseMem(text){const out={};for(const key of ['MemTotal','MemFree','MemAvailable','SwapTotal']){const m=text.match(new RegExp(`(?:^|\\n)${key}:\\s+(\\d+) kB`));if(m)out[key+'KiB']=Number(m[1]);}if(!Number.isFinite(out.MemTotalKiB))throw Error('Guest MemTotal missing');return out;}
