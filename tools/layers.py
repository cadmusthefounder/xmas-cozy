"""uv run --with opencv-python-headless --with scikit-image python tools/layers.py INPUT
INPUT contains independent Nano Banana 3 passes named {cabin,portrait}-{light,normal,depth}.png.
Portrait passes share the same off-center crop from 986 x 1752.
"""
from pathlib import Path
import sys
import cv2 as cv
import numpy as np
from skimage.registration import phase_cross_correlation

root = Path(sys.argv[1])

def linear(img):
    v = img.astype(np.float32) / 255
    return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055)**2.4)

def isolate(name):
    tall = name == 'portrait'
    photo = cv.imread(name + '.jpg')
    h, w = photo.shape[:2]
    y, x = np.mgrid[:h,:w].astype(np.float32)
    base = linear(photo)
    def load(kind):
        path = root / f'{name}-{kind}.png'
        if not path.exists():
            return None
        img = cv.imread(str(path))
        if tall:
            return cv.resize(img,(986,1752),interpolation=cv.INTER_AREA)[:h,8:8+w]
        return cv.resize(img,(w,h),interpolation=cv.INTER_AREA)

    def box(left,top,right,bottom,fade):
        return np.clip(1-np.maximum.reduce([left-x,x-right,top-y,y-bottom])/fade,0,1)
    # Reject unrelated model edits outside the physical reach of each lamp.
    regions = ({
        'bough':box(236,38,898,474,62),
        'tree':box(198,488,506,1281,78)*(1-box(0,740,224,889,6)),
        'fire':np.maximum(box(0,945,210,1375,110),box(0,1270,450,1525,154)),
        'candles':box(279,1300,412,1480,99),
        'ceiling':box(0,706,230,863,110)
    } if tall else {
        'bough':box(586,0,1672,270,49),
        'tree':box(399,48,763,699,96)*(1-box(0,0,360,394,36)),
        'fire':np.maximum(box(0,452,379,793,142),box(0,765,526,941,157)),
        'candles':box(550,663,711,816,100),
        'ceiling':box(0,144,388,376,155)
    })
    layers = {}
    for kind,area in regions.items():
        edit = load(kind)
        if edit is None:
            continue
        def gray(img):
            return cv.cvtColor(img,cv.COLOR_BGR2GRAY).astype(np.float32)
        shift,_,_ = phase_cross_correlation(gray(photo),gray(edit),upsample_factor=50)
        print(name,kind,shift,flush=True)
        if np.linalg.norm(shift)>12:
            raise ValueError('Check alignment')
        adjusted = linear(cv.warpAffine(edit,np.float32([[1,0,shift[1]],[0,1,shift[0]]]),(w,h),
                                        flags=cv.INTER_CUBIC,borderMode=cv.BORDER_REPLICATE))
        neutral = (area==0)&(base.min(axis=2)>.01)
        ratio = np.median(base[neutral]/np.maximum(.001,adjusted[neutral]),axis=0)
        diff = np.maximum(0,base-adjusted*ratio) * area[:,:,None]
        energy = diff.sum(axis=2)
        count, ids = cv.connectedComponents(np.uint8(energy>.018))
        sums = np.bincount(ids.ravel(),weights=energy.ravel(),minlength=count)
        sums[0] = 0
        keep = np.float32(sums[ids] > sums.sum()*.00003)
        weight = cv.GaussianBlur(cv.dilate(keep,np.ones((5,5),np.uint8)),(0,0),1)
        layers[kind] = diff * weight[:,:,None]
    if layers:
        # Bound overlapping contributions per channel in linear space.
        norm = np.minimum(1,base/np.maximum(sum(layers.values()),.000001))
        for kind,diff in layers.items():
            rgb = np.rint(np.sqrt(diff*norm)*255).astype(np.uint8)
            cv.imwrite(f'media/{name}-{kind}.webp',rgb,[cv.IMWRITE_WEBP_QUALITY,101])
    for kind in ['depth','normal','ambient']:
        img = load(kind)
        if img is not None:
            cv.imwrite(f'media/{name}-{kind}.webp',img,[cv.IMWRITE_WEBP_QUALITY,91])

for layout in ['portrait','cabin']:
    isolate(layout)
