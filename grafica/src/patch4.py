patch(21409,'.92 + i.next() * .23','(D%17===2?.715:.932) + i.next() * .196')
_j=[j for j in range(len(b)-50) if b[j].startswith('   S.onBeforeCompile = D => {') and b[j-1].strip()=='_ = this.uni;' and b[j+47].strip().startswith('let P = Math.floor(o * .113)')]
assert len(_j)==1,_j
b[_j[0]]='   this.selectCrowd=fans(this.group,r,v,g,m,b,_,e);\n'
for i in range(_j[0]+1,_j[0]+47):b[i]=''
patch(21748,'{','{ this.crowd?.selectCrowd?.(this.camera);')
