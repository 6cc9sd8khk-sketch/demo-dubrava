import bpy,math,os,sys
D=os.path.dirname(os.path.abspath(__file__));T=D+'/tex/';OUT=D+'/../img/wood/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=int(os.environ.get('SAMP',48));sc.cycles.use_denoising=True
R=int(os.environ.get('RES',1600));sc.render.resolution_x=R;sc.render.resolution_y=R*10//16;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Punchy'
sc.render.image_settings.file_format='WEBP';sc.render.image_settings.quality=86
W={'oak':('oak_veneer_01',(1,1,1),1),'smk':('white_oak_veneer',(.78,.66,.56),1.25),'ash':('white_maple_veneer',(.95,.95,1.04),1),'wal':('walnut_veneer',(.74,.6,.56),1.15)}
# board
bpy.ops.mesh.primitive_cube_add(size=1);b=bpy.context.object;b.scale=(1.9,1.2,.04);bpy.ops.object.transform_apply(scale=True)
bv=b.modifiers.new('b','BEVEL');bv.width=.006;bv.segments=3
bpy.ops.object.shade_smooth()
# camera ortho top-down slightly tilted for raking feel
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam
cam.data.type='ORTHO';cam.data.ortho_scale=1.0;cam.location=(0,0,2);cam.rotation_euler=(0,0,0)
# lights: big soft key raking from top-left + fill
def area(n,loc,rot,size,e,c=(1,.96,.9)):
  l=bpy.data.lights.new(n,'AREA');l.size=size;l.energy=e;l.color=c;o=bpy.data.objects.new(n,l);o.location=loc;o.rotation_euler=rot;sc.collection.objects.link(o)
area('key',(0,1.5,.55),(math.radians(-70),0,0),2.4,150)
area('fill',(0,-1.6,1.4),(math.radians(48),0,0),2,22,(.9,.95,1))
l=bpy.data.lights.new('strip','AREA');l.shape='RECTANGLE';l.size=2.6;l.size_y=.35;l.energy=28;o=bpy.data.objects.new('strip',l);o.location=(0,.75,1.6);sc.collection.objects.link(o)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.42,.4,.38,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.18
def mat(k,raw):
  src,mul,g=W[k];m=bpy.data.materials.new(k+str(raw));m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;p=N['Principled BSDF']
  tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');L.new(tc.outputs['Object'],mp.inputs[0])
  rot=math.radians(90) if src in('oak_veneer_01','white_oak_veneer','walnut_veneer') else 0
  mp.inputs['Rotation'].default_value=(0,0,rot);mp.inputs['Scale'].default_value=(.8,.8,.8);mp.inputs['Location'].default_value=(.13,.37,0)
  def img(f,cs):
    t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(T+f);t.image.colorspace_settings.name=cs;L.new(mp.outputs[0],t.inputs[0]);return t
  d=img(src+'_diff_4k.jpg','sRGB');r=img(src+'_rough_2k.jpg','Non-Color');n=img(src+'_nor_gl_2k.jpg','Non-Color')
  gm=N.new('ShaderNodeGamma');gm.inputs[1].default_value=g;L.new(d.outputs[0],gm.inputs[0])
  mu=N.new('ShaderNodeMix');mu.data_type='RGBA';mu.blend_type='MULTIPLY';mu.inputs[0].default_value=1;L.new(gm.outputs[0],mu.inputs[6]);mu.inputs[7].default_value=(*mul,1)
  nm=N.new('ShaderNodeNormalMap');L.new(n.outputs[0],nm.inputs[1])
  if not raw:
    hs=N.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=1.2;hs.inputs['Value'].default_value=.88;L.new(mu.outputs[2],hs.inputs['Color'])
    L.new(hs.outputs[0],p.inputs['Base Color'])
    mr=N.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.28;mr.inputs['To Max'].default_value=.48;L.new(r.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],p.inputs['Roughness'])
    nm.inputs[0].default_value=.5;L.new(nm.outputs[0],p.inputs['Normal'])
    p.inputs['Coat Weight'].default_value=.4;p.inputs['Coat Roughness'].default_value=.22
  else:
    # rough sawn: lighter, desaturated, dusty; saw marks via wave bump + noise fuzz
    hs=N.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=.7;hs.inputs['Value'].default_value=.95;L.new(mu.outputs[2],hs.inputs['Color'])
    dust=N.new('ShaderNodeMix');dust.data_type='RGBA';dust.blend_type='SCREEN';dust.inputs[7].default_value=(.2,.18,.16,1)
    nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=9;nz.inputs['Detail'].default_value=8;L.new(tc.outputs['Object'],nz.inputs[0])
    cr=N.new('ShaderNodeMapRange');cr.inputs['From Min'].default_value=.35;cr.inputs['From Max'].default_value=.75;cr.inputs['To Min'].default_value=.15;cr.inputs['To Max'].default_value=.55;L.new(nz.outputs[0],cr.inputs[0])
    L.new(cr.outputs[0],dust.inputs[0]);L.new(hs.outputs[0],dust.inputs[6]);pass
    p.inputs['Roughness'].default_value=.92
    wv=N.new('ShaderNodeTexWave');wv.wave_type='RINGS';wv.rings_direction='SPHERICAL';wv.inputs['Scale'].default_value=9;wv.inputs['Distortion'].default_value=1.5;wv.inputs['Detail'].default_value=3;wv.inputs['Detail Scale'].default_value=1.5
    mp2=N.new('ShaderNodeMapping');mp2.inputs['Location'].default_value=(2.2,.4,0);L.new(tc.outputs['Object'],mp2.inputs[0]);L.new(mp2.outputs[0],wv.inputs[0])
    fz=N.new('ShaderNodeTexNoise');fz.inputs['Scale'].default_value=420;fz.inputs['Detail'].default_value=4;L.new(tc.outputs['Object'],fz.inputs[0])
    ad=N.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';L.new(wv.outputs[1],ad.inputs[0]);ad.inputs[1].default_value=.7;L.new(fz.outputs[0],ad.inputs[2])
    sm=N.new('ShaderNodeMix');sm.data_type='RGBA';sm.blend_type='MULTIPLY';sm.inputs[0].default_value=.15;L.new(dust.outputs[2],sm.inputs[6]);L.new(wv.outputs[0],sm.inputs[7]);L.new(sm.outputs[2],p.inputs['Base Color'])
    bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=1.0;bp.inputs['Distance'].default_value=.004;bp.inputs['Distance'].default_value=.002;L.new(ad.outputs[0],bp.inputs['Height']);L.new(nm.outputs[0],bp.inputs['Normal']);L.new(bp.outputs[0],p.inputs['Normal'])
  return m
ks=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(W)
for k in ks:
  for raw in (0,1):
    b.data.materials.clear();b.data.materials.append(mat(k,raw))
    sc.render.filepath=OUT+f'board-{k}-{"raw" if raw else "fin"}.webp';bpy.ops.render.render(write_still=True);print('done',k,raw)
