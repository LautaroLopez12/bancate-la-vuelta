# ============================================================
#  combinar-sprites.py  -  arma poses nuevas mezclando dibujos que ya tenemos
# ============================================================
#  Se corre DESPUÉS de preparar-sprites-ia.py:
#     python herramientas/combinar-sprites.py assets/sprites/metralleta-lopez/
#  - volando_1 y _2: el golpeado girado (55° y 75°), como si saliera volando
from PIL import Image
import numpy as np, sys
D=sys.argv[1]  # carpeta del personaje (con / al final)
# volando: el golpeado tirado para atrás y girado
g=Image.open(D+'golpeado_1.png'); a=np.asarray(g)[...,3]>0; ys,xs=np.where(a)
fig=g.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)).rotate(55,resample=Image.NEAREST,expand=True)
c=Image.new('RGBA',(320,240)); w,h=fig.size; c.paste(fig,(160-w//2,232-h),fig); c.save(D+'volando_1.png')
fig2=g.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)).rotate(75,resample=Image.NEAREST,expand=True)
c=Image.new('RGBA',(320,240)); w,h=fig2.size; c.paste(fig2,(160-w//2,232-h),fig2); c.save(D+'volando_2.png')

