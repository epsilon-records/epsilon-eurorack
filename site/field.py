# SPDX-License-Identifier: MIT
# blender -b --factory-startup --python-exit-code 1 -P build.py
import bpy as b, math as m, json, pathlib
root=pathlib.Path(__file__).resolve().parent
models=[{"name":"Reed","kind":"Breath oscillator","knobs":["Pitch","Air","Split","Decay"],"press":"Blow","jacks":["Breath","Pitch","Gate","Air","Tone","Hiss"],"desc":"Blow across two virtual reeds. As the gap opens, a single note splits into a beating pair.","patch":"Run a slow envelope into Breath and send Hiss through a short room reverb.","color":"#ff9865"},{"name":"Silt","kind":"Sediment delay","knobs":["Time","Settle","Lift","Mix"],"press":"Stir","jacks":["Audio","Clock","Lift","Time","Clear","Silt"],"desc":"Each repeat deposits its quietest fragments in a second loop. Stir brings that residue to the surface.","patch":"Feed a dry rimshot to Audio and bring Silt up on a separate mixer channel.","color":"#f8d25c"},{"name":"Kite","kind":"Wind sequencer","knobs":["Rise","Fall","Drift","Range"],"press":"Gust","jacks":["Clock","Reset","Rise","Drift","Pitch","Gate"],"desc":"A virtual kite climbs and stalls. Each change of direction strikes a gate and samples its height as pitch.","patch":"Clock at eighth notes and patch Pitch and Gate to Reed. Tap Gust against the beat.","color":"#9cdeff"},{"name":"Flint","kind":"Impact percussion","knobs":["Size","Grit","Bounce","Loss"],"press":"Strike","jacks":["Trig","Size","Grit","Choke","Body","Chips"],"desc":"One impact breaks into smaller collisions. The main body and the scattering chips get separate outputs.","patch":"Trigger quarter notes. Send Chips into Silt and choke the tail with a snare gate.","color":"#ff796c"},{"name":"Vane","kind":"Orbiting panner","knobs":["Speed","Arc","Inertia","Bias"],"press":"Flip","jacks":["Audio","Sync","Speed","Arc","Left","Right"],"desc":"A sound swings between two stops. Flip reverses its pull while inertia carries it past the centre.","patch":"Patch a held tone to Audio. Sync every bar and flip just before a downbeat.","color":"#87ecd0"},{"name":"Lichen","kind":"Growing rhythm","knobs":["Fill","Spread","Prune","Length"],"press":"Seed","jacks":["Clock","Reset","Fill","Prune","Bud","Rest"],"desc":"A pulse grows neighbours one step at a time. Prune removes the oldest events first. Rest marks the empty steps.","patch":"Send Bud to a kick and Rest to a closed hat. Reseed after eight bars.","color":"#c6ee69"},{"name":"Brine","kind":"Corrosion filter","knobs":["Cutoff","Rust","Rinse","Mix"],"press":"Wash","jacks":["Audio","Cutoff","Rust","Gate","Clean","Oxide"],"desc":"Loud passages leave a temporary notch in the spectrum. Wash clears the accumulated cuts in one gesture.","patch":"Run a chord through Oxide and use a gate on each phrase to restore the highs.","color":"#abafff"},{"name":"Spool","kind":"Elastic looper","knobs":["Length","Pull","Slip","Mix"],"press":"Catch","jacks":["Audio","Clock","Pull","Slip","Loop","Tear"],"desc":"Hold Catch to capture a phrase. Pull stretches one end while Slip lets the other end shed short slices.","patch":"Capture a vocal breath. Use Tear as a percussion layer underneath Loop.","color":"#ffa2cb"},{"name":"Rook","kind":"Voltage memory","knobs":["Steps","Skip","Slew","Width"],"press":"Swap","jacks":["CV","Clock","Reset","Skip","Near","Far"],"desc":"Two readers cross the same voltage history in opposite directions. Swap exchanges their positions without clearing the notes.","patch":"Clock in a melody and send Near and Far to two oscillators through separate quantisers.","color":"#ffb659"},{"name":"Floe","kind":"Cracking resonator","knobs":["Tune","Stress","Fracture","Melt"],"press":"Crack","jacks":["Audio","Trig","Tune","Stress","Ice","Water"],"desc":"A resonant bank stores energy until the stress threshold breaks. The released energy excites a lower, slower bank.","patch":"Ping Trig with Flint’s Chips through a trigger extractor. Crossfade Ice and Water over a bar.","color":"#74e3f2"}]
out=root/'models'
out.mkdir(exist_ok=True)
if any(out.iterdir()): raise RuntimeError('Use an empty models folder')
if not b.app.background:
    raise RuntimeError("Run in a separate background Blender process")
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.unit_settings.system='METRIC'
sc.unit_settings.scale_length=0.001
def mat(c,metal=0):
    a=b.data.materials.new(c)
    a.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in [1,3,5])+(1,)
    a.metallic=metal
    a.roughness=.34
    return a
ink=mat('#191c22'); shell=mat('#30343b'); white=mat('#faf6ec'); nickel=mat('#bfcad2',.76); dark=mat('#08090c')
def part(name,x,y,z,material,bevel=0):
    a=b.context.object
    a.name=name
    a.location=(x-25.25,64.25-y,z)
    a.data.materials.append(material)
    if bevel:
        mod=a.modifiers.new('Edge','BEVEL')
        mod.width=bevel
        mod.segments=3
    return a
def disc(x,y,z,r,h,c,n=48,bev=.15):
    b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h)
    return part('Turned part',x,y,z,c,bev)
def box(x,y,z,w,h,d,c,bev=0):
    b.ops.mesh.primitive_cube_add(size=1)
    a=part('Plate',x,y,z,c,bev)
    a.dimensions=(w,h,d)
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return a
def text(s,x,y,size,c=white,z=.03):
    b.ops.object.text_add()
    a=part(s,x,y,z,c)
    a.data.body=s.upper()
    a.data.size=size
    a.data.align_x='CENTER'
    a.data.align_y='CENTER'
    a.data.extrude=.01
    b.ops.object.convert(target='MESH')
for i,d in enumerate(models):
    b.ops.object.select_all(action='SELECT')
    b.ops.object.delete(use_global=False)
    col=mat(d['color'])
    box(25.25,64.25,-1,50.5,128.5,2,ink,.38)
    for x in [7.5,43]:
        for y in [3,125.5]:
            disc(x,y,.4,2.4,.8,nickel)
            disc(x,y,.82,1,.08,dark,6,0)
    text('EPSILON   /   %02d'%(i+1),25.25,4,2.4)
    text(d['name'],25.25,11,6.3,col)
    for k,label in enumerate(d['knobs']):
        x=13.25+24*(k%2); y=28+26*(k//2)
        for t in range(13):
            r=m.radians(-135+t*22.5)
            disc(x+9.4*m.sin(r),y-9.4*m.cos(r),.03,.39,.05,col if t<=6 else white,12,0)
        disc(x,y,1,8,2,dark)
        disc(x,y,6,7.25,10,shell,48,.5)
        disc(x,y,11.1,6.6,.35,ink)
        r=m.radians([-36,45,-67,22][k])
        box(x+4*m.sin(r),y-4*m.cos(r),11.35,.86,5,.16,col).rotation_euler.z=-r
        text(label,x,y+11,3.05)
    for t in range(27):
        h=1+abs(m.sin(t*.43+i)*m.cos(t*.17+i))*2.8
        box(23+t*.78,71,.03,.34,h,.05,col)
    disc(13.25,77,1,5.6,2,nickel)
    disc(13.25,77,2.6,4.6,2.4,col)
    text(d['press'],33,77,3.6,col)
    box(33.25,114,.04,31,15,.07,col,.02)
    for k,label in enumerate(d['jacks']):
        x=9.25+16*(k%3); y=94+18*(k//3)
        disc(x,y,1.1,5,2,nickel,6)
        disc(x,y,3,3.45,3,shell)
        disc(x,y,4.65,3,.4,nickel)
        disc(x,y,4.9,1.85,.13,dark)
        text(label,x,y+7,2.7,ink if k>=4 else white,.16)
    text('IN',25.25,85,2.2,col)
    text('OUT',33.25,125,2.2,col)
    # Convert mm coordinates to metres for glTF interchange.
    sc.unit_settings.scale_length=1
    for a in list(sc.objects):
        a.location*=.001
        a.scale*=.001
    b.ops.wm.save_as_mainfile(filepath=str(out/(d['name']+'.blend')))
    b.ops.export_scene.gltf(filepath=str(out/(d['name']+'.glb')),export_format='GLB',export_apply=True)
    assert (out/(d['name']+'.glb')).stat().st_size>10000
    sc.unit_settings.scale_length=.001

