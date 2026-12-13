import numpy as np, cv2, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def masks(path):
    im=np.array(Image.open(path).convert('RGB')).astype(np.int16); R,G,B=im[:,:,0],im[:,:,1],im[:,:,2]
    grey=(abs(R-173)<=6)&(abs(G-173)<=6)&(abs(B-173)<=6)
    lav=(abs(R-173)<=8)&(abs(G-173)<=8)&(abs(B-214)<=10)
    return grey.astype(np.uint8), lav.astype(np.uint8), im
if __name__=='__main__':
    g,l,im=masks(sys.argv[1]); print(g.shape, g.sum(), l.sum())
