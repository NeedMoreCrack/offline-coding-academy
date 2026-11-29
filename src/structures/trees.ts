import type {Frame, Kind, Op} from './model'
type Node = {key:number;left:Node|null;right:Node|null;height:number;red:boolean;parent:Node|null}
const node=(key:number,parent:Node|null=null):Node=>({key,left:null,right:null,height:1,red:true,parent})
const h=(n:Node|null)=>n?.height??0
function refresh(n:Node){n.height=1+Math.max(h(n.left),h(n.right))}
export function binaryTrace(k:Kind, source:number[], op:Op, value:number):{values:number[];frames:Frame[]} {
 const a=[...new Set(source)],frames:Frame[]=[];let root:Node|null=null,record=false
 function view(message:string,active:Node[]=[]){if(!record)return;const cells:number[]=[],edges:[number,number][]=[],labels:string[]=[],marked:number[]=[];function walk(n:Node|null,parent:number,side:string){if(!n)return;const i=cells.length;cells.push(n.key);if(parent>=0)edges.push([parent,i]);labels.push(`${side}${k==='avl'?` h=${n.height}`:k==='redblack'?(n.red?' 紅':' 黑'):''}`);if(active.includes(n))marked.push(i);walk(n.left,i,'L');walk(n.right,i,'R')}walk(root,-1,'Root');frames.push({cells,edges,labels,active:marked,tree:true,message})}
 function replace(x:Node,y:Node|null){const p=x.parent;if(!p)root=y;else if(p.left===x)p.left=y;else p.right=y;if(y)y.parent=p}
 function rotateLeft(x:Node){const y=x.right!;replace(x,y);x.right=y.left;if(x.right)x.right.parent=x;y.left=x;x.parent=y;refresh(x);refresh(y);view(`以 ${x.key} 左旋，${y.key} 成為子樹根`,[x,y]);return y}
 function rotateRight(x:Node){const y=x.left!;replace(x,y);x.left=y.right;if(x.left)x.left.parent=x;y.right=x;x.parent=y;refresh(x);refresh(y);view(`以 ${x.key} 右旋，${y.key} 成為子樹根`,[x,y]);return y}
 function balanceFrom(start:Node|null){let n=start;while(n){refresh(n);const b=h(n.left)-h(n.right);view(`節點 ${n.key}：平衡因子 ${b}`,[n]);if(b>1){if(h(n.left!.left)<h(n.left!.right))rotateLeft(n.left!);n=rotateRight(n)}else if(b< -1){if(h(n.right!.right)<h(n.right!.left))rotateRight(n.right!);n=rotateLeft(n)}n=n.parent}}
 function rbFix(z:Node){while(z.parent?.red){const p=z.parent,g=p.parent!;const left=g.left===p,u=left?g.right:g.left;if(u?.red){p.red=false;u.red=false;g.red=true;view('父節點與叔節點為紅：重新著色',[p,u,g]);z=g;continue}if(left&&p.right===z){z=p;rotateLeft(z)}else if(!left&&p.left===z){z=p;rotateRight(z)}const p2=z.parent!,g2=p2.parent!;p2.red=false;g2.red=true;view('父黑、祖父紅，準備旋轉',[p2,g2]);if(g2.left===p2)rotateRight(g2);else rotateLeft(g2)}if(root){root.red=false;view('根節點設為黑色',[root])}}
 function insert(key:number){let n=root,p:Node|null=null;while(n){p=n;view(`比較 ${key} 與 ${n.key}，往${key<n.key?'左':'右'}`,[n]);if(key===n.key)return;n=key<n.key?n.left:n.right}const z=node(key,p);if(!p)root=z;else if(key<p.key)p.left=z;else p.right=z;view(`插入新節點 ${key}`,[z]);if(k==='avl')balanceFrom(p);else if(k==='redblack')rbFix(z)}
 for(const v of a)insert(v);record=true;view('初始結構（依目前鍵值插入順序重建）');let found=root as Node|null;while(found){view(`比較 ${value} 與 ${found.key}`,[found]);if(value===found.key)break;found=value<found.key?found.left:found.right}
 if(op==='find')view(found?`找到 ${value}`:`找不到 ${value}`,found?[found]:[])
 else if(op==='add'){if(found)view('鍵已存在，不重複加入',[found]);else if(a.length>=8)view('已達教學容量 8');else{a.push(value);insert(value);view('插入完成')}}
 else if(op==='remove'){if(!found)view('找不到要刪除的鍵');else{a.splice(a.indexOf(value),1);if(k==='redblack'||k==='avl'){root=null;record=false;for(const v of a)insert(v);record=true;view('刪除後依剩餘鍵重新插入；此版不展示平衡樹刪除修復')}else{let target=found;if(found.left&&found.right){let s=found.right;while(s.left)s=s.left;view(`選擇右子樹最小值 ${s.key} 作後繼`,[found,s]);found.key=s.key;target=s}replace(target,target.left??target.right);view('更新父子連接，刪除完成（下一次操作依剩餘鍵重建）')}}}
 else view('此結構支援插入、搜尋、刪除')
 return {values:a,frames}
}
