// Minimal volatile filesystem for Go js/wasm. Not a security boundary.
export function installMemFS(input, output) {
  const enc = new TextEncoder();
  const nodes = new Map(), handles = new Map();
  let nextFd = 3, nextIno = 1, cwd = '/', stdinPos = 0;
  const stdin = enc.encode(input);
  const C = {O_WRONLY:1,O_RDWR:2,O_CREAT:64,O_EXCL:128,O_TRUNC:512,O_APPEND:1024};
  const err = code => Object.assign(new Error(code), {code});
  function norm(p) {
    const a = []; for (const s of (p.startsWith('/') ? p : cwd+'/'+p).split('/')) {
      if (!s || s === '.') continue; if (s === '..') a.pop(); else a.push(s);
    } return '/'+a.join('/');
  }
  const parent = p => p.slice(0,p.lastIndexOf('/')) || '/';
  function make(dir, data = new Uint8Array()) { return {dir,data,ino:nextIno++,mode:dir?0o40755:0o100644}; }
  function get(p) {const n=nodes.get(norm(p)); if(!n) throw err('ENOENT'); return n;}
  function mkdirp(p) { p=norm(p); if(nodes.has(p)) return; if(p!=='/') mkdirp(parent(p)); nodes.set(p,make(true)); }
  function put(p,data) {p=norm(p);mkdirp(parent(p));nodes.set(p,make(false,typeof data==='string'?enc.encode(data):new Uint8Array(data)));}
  function readFile(p) {return get(p).data;}
  function handle(fd) {const h=handles.get(fd);if(!h)throw err('EBADF');return h;}
  function stats(n, special=false) {const t=Date.now();return {dev:1,ino:n.ino,mode:special?0o20666:n.mode,nlink:1,uid:0,gid:0,rdev:0,size:n.data.length,blksize:4096,blocks:Math.ceil(n.data.length/512),atimeMs:t,mtimeMs:t,ctimeMs:t,isDirectory:()=>n.dir};}
  function resize(n,len) {if(!Number.isSafeInteger(len)||len<0||len>128*1024*1024)throw err('EFBIG');const b=new Uint8Array(len); b.set(n.data.subarray(0,len));n.data=b;}
  const callback = fn => (...args) => { const cb=args.pop();let v;try{v=fn(...args)}catch(e){cb(e);return}cb(null,v);};
  function write(fd,buf,off,len,pos) {
    const b=buf.subarray(off,off+len);
    if(fd===1||fd===2){output(fd,b);return len;}
    const h=handle(fd), n=h.node;if(n.dir)throw err('EISDIR');
    const p=pos==null?(h.append?n.data.length:h.pos):pos;
    if(p+len>n.data.length)resize(n,p+len);n.data.set(b,p);if(pos==null)h.pos=p+len;return len;
  }
  mkdirp('/');mkdirp('/tmp');mkdirp('/work');
  const special=make(false);
  globalThis.fs={constants:C,writeSync:(fd,b)=>write(fd,b,0,b.length,null),write:callback(write),
    open:callback((path,flags,mode)=>{const p=norm(path);let n=nodes.get(p);if(!n){if(!(flags&C.O_CREAT))throw err('ENOENT');if(!get(parent(p)).dir)throw err('ENOTDIR');n=make(false);nodes.set(p,n);}else if((flags&C.O_CREAT)&&(flags&C.O_EXCL))throw err('EEXIST');if((flags&C.O_TRUNC)&&!n.dir)resize(n,0);const fd=nextFd++;handles.set(fd,{node:n,pos:0,append:!!(flags&C.O_APPEND)});return fd;}),
    close:callback(fd=>{handles.delete(fd);}),stat:callback(p=>stats(get(p))),lstat:callback(p=>stats(get(p))),fstat:callback(fd=>fd<3?stats(special,true):stats(handle(fd).node)),
    read:callback((fd,b,off,len,pos)=>{let src,p,h;if(fd===0){src=stdin;p=stdinPos;}else{h=handle(fd);src=h.node.data;p=pos==null?h.pos:pos;}const chunk=src.subarray(p,p+len);b.set(chunk,off);if(fd===0)stdinPos+=chunk.length;else if(pos==null)h.pos+=chunk.length;return chunk.length;}),
    readdir:callback(p=>{p=norm(p);if(!get(p).dir)throw err('ENOTDIR');return [...nodes.keys()].filter(k=>k!==p&&parent(k)===p).map(k=>k.split('/').pop());}),
    mkdir:callback(p=>{p=norm(p);if(nodes.has(p))throw err('EEXIST');if(!get(parent(p)).dir)throw err('ENOTDIR');nodes.set(p,make(true));}),
    unlink:callback(p=>{get(p);nodes.delete(norm(p));}),rmdir:callback(p=>{p=norm(p);get(p);if([...nodes.keys()].some(k=>k!==p&&parent(k)===p))throw err('ENOTEMPTY');nodes.delete(p);}),
    rename:callback((a,b)=>{const n=get(a);nodes.delete(norm(a));nodes.set(norm(b),n);}),
    ftruncate:callback((fd,len)=>resize(handle(fd).node,len)),truncate:callback((p,len)=>resize(get(p),len)),
    chmod:callback((p,m)=>{const n=get(p);n.mode=(n.mode&0o170000)|(m&0o7777);}),fchmod:callback((fd,m)=>{const n=handle(fd).node;n.mode=(n.mode&0o170000)|(m&0o7777);}),
    fsync:callback(()=>{}),utimes:callback(()=>{}),chown:callback(()=>{}),fchown:callback(()=>{}),lchown:callback(()=>{}),
    readlink:callback(()=>{throw err('EINVAL');}),link:callback(()=>{throw err('ENOSYS');}),symlink:callback(()=>{throw err('ENOSYS');})};
  globalThis.process={getuid:()=>0,getgid:()=>0,geteuid:()=>0,getegid:()=>0,getgroups:()=>[],pid:1,ppid:0,umask:()=>0o22,cwd:()=>cwd,chdir:p=>{const n=get(p);if(!n.dir)throw err('ENOTDIR');cwd=norm(p);}};
  return {put,readFile};
}
