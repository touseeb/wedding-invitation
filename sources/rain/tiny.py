
from PIL import Image, ImageFilter
import base64, io
im=Image.open('scene.png')
def uri(box,blur,size): 
    b=io.BytesIO(); im.crop(box).filter(ImageFilter.GaussianBlur(blur)).resize(size,Image.LANCZOS).save(b,'JPEG',quality=72); return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
open('tiny.txt','w').write(uri((560,520,1960,1180),60,(36,18))); g=uri((40,1130,1080,1480),7,(120,40)); open('ground.txt','w').write(g); print(len(g))
