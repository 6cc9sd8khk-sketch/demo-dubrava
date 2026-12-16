import bpy,numpy as np,sys,os
T=os.path.dirname(__file__)+'/tex/';O=os.path.dirname(__file__)+'/../img/wood/'
# name: src, mul rgb, gamma
W={'oak':('oak_veneer_01',(1.0,1.0,1.0),1.0),'smk':('white_oak_veneer',(.78,.66,.56),1.25),'ash':('white_maple_veneer',(.95,.95,1.04),1.0),'wal':('walnut_veneer',(.74,.6,.56),1.15)}
def save(a,path,fmt='WEBP',q=84):
  h,w=a.shape[:2];im=bpy.data.images.new('o',w,h,alpha=False);im.pixels.foreach_set(np.concatenate([a,np.ones((h,w,1),np.float32)],2).ravel());
  im.filepath_raw=path;im.file_format=fmt;s=bpy.context.scene;s.render.image_settings.file_format=fmt;s.render.image_settings.quality=q;s.render.image_settings.color_management='OVERRIDE' if False else 'FOLLOW_SCENE'
  im.save_render(path,scene=s);bpy.data.images.remove(im)
s=bpy.context.scene;s.view_settings.view_transform='Standard'
for k,(src,mul,g) in W.items():
  im=bpy.data.images.load(T+src+'_diff_4k.jpg');im.colorspace_settings.name='sRGB';w,h=im.size
  a=np.array(im.pixels[:],np.float32).reshape(h,w,4)[:,:,:3]
  a=np.clip((a**g)*np.array(mul,np.float32),0,1)
  # 2048 downsample (2x2 mean)
  b=a.reshape(h//2,2,w//2,2,3).mean((1,3))
  save(b,O+k+'.webp')
  c=b[:440,:720].reshape(220,2,360,2,3).mean((1,3));save(c,O+k+'-s.jpg','JPEG',86)
  print(k,a.mean((0,1)))
