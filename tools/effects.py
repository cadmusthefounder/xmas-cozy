"""Prepare the additional registered Nano Banana passes for each layout."""
import sys
from pathlib import Path
import cv2 as cv
import numpy as np
from skimage.registration import phase_cross_correlation

root=Path(sys.argv[1])
for name in ['portrait','cabin']:
    def read(path):
        return cv.imread(str(path)).astype(np.float32)/255
    base=read(name+'.jpg')
    h,w=base.shape[:2]
    def register(kind):
        a=read(root/f'{name}-{kind}.png')
        if name=='portrait':
            a=cv.resize(a,(986,1752),interpolation=cv.INTER_AREA)[:h,8:8+w]
        else:
            a=cv.resize(a,(w,h),interpolation=cv.INTER_AREA)
        delta,_,_=phase_cross_correlation(base[:,:,1],a[:,:,1],upsample_factor=50)
        print(name,kind,delta)
        if np.linalg.norm(delta)>5: raise ValueError('Misaligned pass')
        return cv.warpAffine(a,np.float32([[1,0,delta[1]],[0,1,delta[0]]]),(w,h),borderMode=cv.BORDER_REPLICATE)
    clear=register('clear')
    shade=register('shade')
    # Intersect the pane with a chroma key to preserve needles, lights and furniture.
    if name=='portrait':
        pane=[(338,243),(898,80),(898,1210),(770,1205),(730,1210),(690,1252),(339,1245)]
        mullion=551
    else:
        pane=[(643,102),(1545,0),(1545,551),(1420,622),(1310,644),(1230,684),(1185,690),(649,671)]
        mullion=917
    window=cv.fillPoly(np.zeros((h,w),np.uint8),[np.array(pane)],1)
    sky=np.clip((base[:,:,0]-base[:,:,2])*10,0,1)*window
    sky=cv.morphologyEx(sky,cv.MORPH_CLOSE,np.ones((3,3),np.uint8))
    sky[:,mullion-1:mullion+2]=0
    sky=cv.GaussianBlur(sky,(3,3),.65)
    glass=np.uint8(np.dstack([clear,sky])*255)
    cv.imwrite(f'media/{name}-glass.webp',glass,[cv.IMWRITE_WEBP_QUALITY,94])
    # Derive shadow transmission, not a second layer of object color.
    signal=lambda a:cv.GaussianBlur(cv.cvtColor(a,cv.COLOR_BGR2GRAY),(0,0),1.3)
    light=signal(base)
    dark=signal(shade)
    gain=np.median((light[sky>.9]+.01)/(dark[sky>.9]+.01))
    mask=np.clip(1-((dark*gain+.016)/(light+.016))**2.2,0,.94)*(1-sky)
    mask=cv.GaussianBlur(mask,(0,0),1.4)
    # Warm contact shadows under furniture and the mugs get the strongest response.
    contact=np.clip((cv.GaussianBlur(light,(0,0),24)-light)*2,0,1)*(1-sky)
    packed=np.uint8(np.clip(np.dstack([np.zeros_like(mask),contact,mask]),0,1)*255)
    cv.imwrite(f'media/{name}-effects.webp',packed,[cv.IMWRITE_WEBP_QUALITY,94])
