# ============================================================
#  combinar-sprites.py  -  arma poses nuevas mezclando dibujos que ya tenemos
# ============================================================
#  Se corre DESPUÉS de preparar-sprites-ia.py:
#     python herramientas/combinar-sprites.py assets/sprites/metralleta-lopez/
#  - golpeAgachado_1: piernas del agachado + torso y brazo del jab
#  - volando_1 y _2: el golpeado girado (55° y 75°), como si saliera volando
from PIL import Image
import numpy as np, sys
D=sys.argv[1]  # carpeta del personaje (con / al final)
def L(n): return np.asarray(Image.open(D+n+'.png')).copy()
def paste(dst, src, dx, dy, mask):
    H,W=dst.shape[:2]
    ys,xs=np.where(mask & (src[...,3]>0))
    ny,nx=ys+dy,xs+dx; ok=(ny>=0)&(ny<H)&(nx>=0)&(nx<W)
    dst[ny[ok],nx[ok]]=src[ys[ok],xs[ok]]
yy,xx=np.mgrid[0:240,0:320]
# piña agachado: piernas del agachado + torso del jab
ag=L('agachado_1'); jab=L('golpe1_1')
out=np.zeros_like(ag)
paste(out,ag,0,0,yy>=158)
paste(out,jab,-4,24,yy<=142)
# limpiar la costura de la cintura (pedacitos sueltos del agachado a los costados)
out[(yy>=156)&(yy<=163)&((xx<134)|(xx>182))]=0
Image.fromarray(out).save(D+'golpeAgachado_1.png')
# volando: el golpeado tirado para atrás y girado
g=Image.open(D+'golpeado_1.png'); a=np.asarray(g)[...,3]>0; ys,xs=np.where(a)
fig=g.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)).rotate(55,resample=Image.NEAREST,expand=True)
c=Image.new('RGBA',(320,240)); w,h=fig.size; c.paste(fig,(160-w//2,232-h),fig); c.save(D+'volando_1.png')
fig2=g.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)).rotate(75,resample=Image.NEAREST,expand=True)
c=Image.new('RGBA',(320,240)); w,h=fig2.size; c.paste(fig2,(160-w//2,232-h),fig2); c.save(D+'volando_2.png')

