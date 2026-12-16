# Rigenera web3/index.html dalla versione pubblicata (web2) + font, meta, css v3, diagnostica
import re
from pathlib import Path
s=Path('/home/claude/work/web2/index.html').read_text()
i=s.index('@font-face{font-family:Barlow;src:url(');j=s.index(')}',i)
s=s[:j+1]+';font-weight:100 900;font-display:swap'+s[j+1:]
s=s.replace('<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',Path('/home/claude/work/head-v3.html').read_text().strip(),1)
k=s.rfind('</style>');s=s[:k]+'\n/*UIV3*/\n'+Path('/home/claude/work/ui-v3.css').read_text()+'\n/*/UIV3*/\n'+s[k:]
s=s.replace('<script src="game.js"></script>',Path('/home/claude/work/diag-v3.html').read_text().strip()+'\n<script src="game.js"></script>',1)
import hashlib
h=hashlib.sha256(Path('/home/claude/work/web3/game.js').read_bytes()).hexdigest()[:10]
s=s.replace('<script src="game.js"></script>','<script src="game.js?v='+h+'"></script>',1)
Path('/home/claude/work/web3/index.html').write_text(s)
print('index ok',len(s))
