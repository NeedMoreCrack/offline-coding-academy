"""Write Linux newc initramfs without requiring device creation in Docker."""
import gzip, os, stat, sys
from pathlib import Path
root, dest = Path(sys.argv[1]), Path(sys.argv[2])
with dest.open('wb') as raw, gzip.GzipFile(fileobj=raw, mode='wb', mtime=0) as out:
    pos = 0
    ino = 0
    def write(b):
        global pos
        out.write(b); pos += len(b)
    def pad(): write(b'\0' * (-pos % 4))
    def entry(name, mode, uid=0, gid=0, data=b'', major=0, minor=0):
        global ino
        ino += 1
        n = os.fsencode(name) + b'\0'
        fields = (ino,mode,uid,gid,1,0,len(data),0,0,major,minor,len(n),0)
        write(b'070701' + ''.join(f'{x:08x}' for x in fields).encode()); write(n); pad(); write(data); pad()
    for p in sorted(root.rglob('*'), key=lambda x: os.fsencode(str(x.relative_to(root)))):
        name = str(p.relative_to(root)); s = p.lstat()
        if name in ('dev/console','dev/null'): continue
        if stat.S_ISLNK(s.st_mode): data = os.fsencode(os.readlink(p))
        elif stat.S_ISREG(s.st_mode): data = p.read_bytes()
        elif stat.S_ISDIR(s.st_mode): data = b''
        else: continue
        entry(name,s.st_mode,s.st_uid,s.st_gid,data)
    entry('dev/console',stat.S_IFCHR|0o600,major=5,minor=1)
    entry('dev/null',stat.S_IFCHR|0o666,major=1,minor=3)
    entry('TRAILER!!!',0)
