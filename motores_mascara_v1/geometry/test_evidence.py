import json,sys
from pathlib import Path
import numpy as np,cv2
from evidence_depth import observar,fundir_vistas

def testar(origami):
    fixture=Path(origami)/'dados/mascaras_fixadas_v15.js'
    models=json.loads(fixture.read_text().removeprefix('window.MASCARAS_FIXADAS_V15=').strip().removesuffix(';'))
    model=models[0]; xyz=np.asarray(model['mesh']['V'],dtype=float)
    xyz-=xyz.mean(axis=0); xyz*=.42/np.max(np.ptp(xyz,axis=0))
    xyz[:,2]+=1.4
    size=256; intr=[480,480,127.5,127.5]
    y,x=np.indices((size,size)); rays=np.stack(((x-intr[2])/intr[0],(y-intr[3])/intr[1],np.ones_like(x)),axis=2)
    rng=np.random.default_rng(765)
    rgb=np.repeat(rng.integers(35,210,(size,size),dtype=np.uint8)[...,None],3,axis=2)
    def view(dx, frame_id):
        zz=np.full((size,size),np.inf)
        for ids in model['mesh']['F']:
            vertices=xyz[ids]-[dx,0,0]
            xy=np.rint(vertices[:,:2]/vertices[:,2,None]*intr[0]+intr[2]).astype(np.int32)
            stamp=cv2.fillConvexPoly(np.zeros((size,size),np.uint8),xy,1)>0
            normal=np.cross(vertices[1]-vertices[0],vertices[2]-vertices[0])
            den=rays[stamp]@normal
            z=np.divide(vertices[0]@normal,den,out=np.full_like(den,np.inf),where=np.abs(den)>1e-8)
            zz[stamp]=np.minimum(zz[stamp],np.where(z>0,z,np.inf))
        mask=np.isfinite(zz)
        zz[~mask]=np.nan
        evidence=observar(rgb,mask,intrinsics=intr,aligned_depth_m=zz)
        assert evidence['mode']=='calibrated_rgbd' and evidence['coverage']>.70
        assert np.nanmax(np.abs(evidence['xyz_m'][...,2]-zz))<1e-6
        pose=np.eye(4); pose[0,3]=dx
        return dict(rgb=rgb,mask=mask,intrinsics=intr,world_from_camera=pose,frame_id=frame_id,evidence=evidence)
    a,b=view(0,'camera-a'),view(.03,'camera-b')
    pts,colors,hits=fundir_vistas([a,b])
    assert len(pts)>50 and hits.min()==2 and np.isfinite(pts).all()
    assert observar(rgb,a['mask'])['region_bounds_m'] is None
    assert observar(rgb,a['mask'],relative_score=a['evidence']['depth_m'])['xyz_m'] is None
    for fn in (
        lambda: observar(rgb,a['mask'],aligned_depth_m=a['evidence']['depth_m']),
        lambda: fundir_vistas([a,a])):
        try: fn()
        except ValueError: pass
        else: raise AssertionError('Entrada inválida deveria falhar')
    # Known answer for stereo scale; projection itself uses the ORIGAMI fixture above.
    right=np.roll(rgb,-32,axis=1); mask=np.zeros((size,size),bool); mask[20:-20,100:-30]=True
    result=observar(rgb,mask,intrinsics=intr,right_rectified=right,baseline_m=.08,disparities=64)
    stereo_z=float(np.nanmedian(result['depth_m']))
    assert result['coverage']>.90 and abs(stereo_z-1.2)<.015
    return dict(mask=model['id'],vertices=len(xyz),triangles=len(model['mesh']['F']),
                rgbd_coverage=[a['evidence']['coverage'],b['evidence']['coverage']],supported_voxels=len(pts),
                stereo_known_z_m=1.2,stereo_median_z_m=stereo_z,stereo_coverage=result['coverage'],
                mono_no_metric=True,synthetic_only=True)
if __name__=='__main__': print(json.dumps(testar(sys.argv[1]),indent=2))
