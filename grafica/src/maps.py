from scipy.ndimage import gaussian_filter as blur
import numpy as np
from PIL import Image
import subprocess
rng=np.random.default_rng(99)
def noise(r):
 a=blur(rng.normal(size=(512,512)),r,mode='wrap')
 return a/a.std()
def texture(name,a):
 Image.fromarray(np.uint8(np.clip(a,0,255))).save(name+'.png')
def pack(name,file,srgb=False):
 cmd=['node_modules/basisu/bin/linux/x64_sse/basisu','-ktx2','-q','176','-mipmap','-file',file,'-output_file','game/assets/'+name+'.ktx2']
 if not srgb:cmd.extend(['-linear','-uastc','-uastc_level','1'])
 subprocess.run(cmd,check=True)
f=noise((.48,3.8));n=noise(6);z=noise(18)
a=232+9*f+5*z+2.5*n
texture('coat',np.stack([a,a,a],axis=2))
Y,X=np.gradient(f)
texture('nap',np.stack([128+16*X,128+9*Y,253-1.6*Y**2],axis=2))
texture('gloss',np.repeat((201+13*z+9*f+7*n)[:,:,None],3,axis=2))
for m in ['coat','nap','gloss']:pack(m,m+'.png',m=='coat')
for t,file in [('meadow','leafy_grass'),('sand','sandy_gravel')]:
 for suff,ext in [('','diff'),('N','nor_gl')]:pack(t+suff,file+'_'+ext+'.jpg',not suff)
