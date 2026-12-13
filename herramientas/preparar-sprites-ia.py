# ============================================================
#  preparar-sprites-ia.py  -  convierte dibujos de la IA en cuadros de sprite
# ============================================================
#  La IA nos da a Metralleta sobre un fondo MAGENTA liso. Este script:
#    1) borra el fondo magenta (lo hace transparente)
#    2) recorta al personaje
#    3) lo achica al tamaño del juego (168 px de alto parado = 2 px por unidad)
#    4) lo pega en un cuadro de 320x240 con los PIES en (160, 232)
#    5) le pone un contorno oscuro de 1 px (estilo pixel art)
#  Uso:  python herramientas/preparar-sprites-ia.py assets/sprites/metralleta-lopez/
#  (lee las imágenes de assets/sprites/metralleta-lopez/_originales-ia/)
from PIL import Image, ImageFilter
import numpy as np, sys, os
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
ALTO_PARADO=168
def recortar(path):
    im=Image.open(path).convert('RGB'); a=np.asarray(im).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    fondo=(r>140)&(b>90)&(g<110)&(r-g>80)&(b-g>40)
    # magenta "sucio" del borde: mucho rojo+azul respecto del verde
    alfa=np.where(fondo,0,255).astype(np.uint8)
    rgba=np.dstack([a.astype(np.uint8),alfa])
    img=Image.fromarray(rgba,'RGBA')
    ys,xs=np.where(alfa>0)
    return img.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
def despill(img):
    a=np.asarray(img).astype(int).copy()
    r,g,b=a[...,0],a[...,1],a[...,2]
    lim=np.maximum(g,(r+b)//2 - 0)  # baja el magenta de los bordes
    m=(r>g+40)&(b>g+40)
    a[...,0]=np.where(m,np.minimum(r,g+40),r); a[...,2]=np.where(m,np.minimum(b,g+40),b)
    return Image.fromarray(a.astype(np.uint8),'RGBA')
def escalar(img,k):
    w,h=img.size; nw,nh=max(1,round(w*k)),max(1,round(h*k))
    im=img.convert('RGBa').resize((nw,nh),Image.LANCZOS).convert('RGBA')
    a=np.asarray(im).copy(); a[...,3]=np.where(a[...,3]>=110,255,0)
    return despill(Image.fromarray(a,'RGBA'))
def contorno(img):
    a=np.asarray(img).copy(); al=a[...,3]>0
    vec=np.zeros_like(al)
    for dy,dx in [(-1,0),(1,0),(0,-1),(0,1)]:
        vec|=np.roll(np.roll(al,dy,0),dx,1)
    borde=vec&~al
    a[borde]=[18,12,16,255]
    return Image.fromarray(a,'RGBA')
def cuadro(img,nombre,bajar=0,cx=None):
    c=Image.new('RGBA',(320,240),(0,0,0,0))
    w,h=img.size
    x=160-(w//2 if cx is None else cx); y=232-h+bajar
    c.paste(img,(x,y),img); c=contorno(c); c.save(os.path.join(OUT,nombre+'.png'),optimize=True)
of=recortar(os.path.join(OUT,'_originales-ia','oficial-guardia.png')); k=ALTO_PARADO/of.size[1]; g=escalar(of,k)
cuadro(g,'guardia_1'); 
# respiración: 1 px más bajo y apenas más ancho de hombros no; solo baja
g2=g.resize((g.size[0],g.size[1]-1),Image.NEAREST); cuadro(g2,'guardia_2')
kt=ALTO_PARADO/166
cam=escalar(recortar(os.path.join(OUT,'_originales-ia','caminar.png')),kt); cuadro(cam,'caminar_1'); cuadro(g,'caminar_2')
cuadro(escalar(recortar(os.path.join(OUT,'_originales-ia','agachado.png')),kt),'agachado_1')
cuadro(escalar(recortar(os.path.join(OUT,'_originales-ia','salto.png')),kt),'salto_1')
print('ok', g.size)
