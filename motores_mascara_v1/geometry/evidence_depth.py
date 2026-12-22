"""Evidence-only depth for Origami masks. Inputs stay local; no model startup."""
import numpy as np

def observar(rgb, mask, *, intrinsics=None, aligned_depth_m=None, right_rectified=None,
             baseline_m=None, disparity_offset_px=0, disparities=96, relative_score=None,
             minimum_coverage=.50):
    from ota.visao3d import rgb_check, stereo_depth
    from ota.cena3d import Camera, project_depth
    from ota.qualidade3d import assess
    from votra.optics import localized_optical_quality
    from votra.engine import depth_for_pair
    rgb_check(rgb)
    mask=np.asarray(mask)
    if mask.dtype!=bool or mask.shape!=rgb.shape[:2] or not mask.any():
        raise ValueError("Máscara booleana não vazia alinhada ao RGB")
    if not .0<minimum_coverage<=1: raise ValueError("Cobertura mínima inválida")
    if sum(x is not None for x in (aligned_depth_m,right_rectified,relative_score))>1:
        raise ValueError("Escolha uma fonte de profundidade")
    optical=localized_optical_quality(rgb)["global_quality"]
    out=dict(mode="silhouette_only", optical=optical, coverage=0., xyz_m=None,
             depth_m=None, region_bounds_m=None, relative_score_range=None)
    if relative_score is not None:
        v=np.asarray(relative_score,dtype=np.float32)
        if v.shape!=mask.shape: raise ValueError("Mapa relativo desalinhado")
        good=mask&np.isfinite(v)
        out.update(mode="relative_only",coverage=float(good.sum()/mask.sum()),
                   relative_score_range=np.percentile(v[good],[10,90]).tolist() if good.any() else None)
        return out
    if aligned_depth_m is None and right_rectified is None: return out
    if intrinsics is None: raise ValueError("Faltam intrínsecos da captura")
    cam=Camera(*intrinsics)
    if right_rectified is not None:
        if baseline_m is None: raise ValueError("Falta a base métrica do par retificado")
        _, depth=stereo_depth(rgb,right_rectified,cam.fx,baseline_m,disparity_offset_px,disparities)
        other=depth_for_pair(rgb,right_rectified,cam,baseline_m,disparities,disparity_offset_px)
        mode="rectified_stereo_agreement"
    else:
        depth=np.asarray(aligned_depth_m,dtype=np.float32)
        other=None
        mode="calibrated_rgbd"
    q=assess(rgb,depth,alternate=other)
    usable=mask&q["usable"]
    coverage=float(usable.sum()/mask.sum())
    clean=np.where(usable,depth,np.nan).astype(np.float32)
    xyz=project_depth(clean,cam)
    bounds=np.percentile(xyz[usable],[5,95],axis=0).tolist() if coverage>=minimum_coverage else None
    out.update(mode=mode,coverage=coverage,depth_m=clean,xyz_m=xyz,
               region_bounds_m=bounds,quality_counts=q["counts"])
    return out

def fundir_vistas(vistas, *, voxel_m=.005, minimum_views=2):
    """Static mask and supplied rigid poses only. Returns observations, not watertight mesh."""
    from ota.cena3d import Camera
    from ota.fusao3d import SceneFusion
    if isinstance(minimum_views,bool) or not isinstance(minimum_views,int) or minimum_views < 2:
        raise ValueError("Exigem-se ao menos duas observações")
    f=SceneFusion(voxel_m=voxel_m)
    for v in vistas:
        evidence=v["evidence"]
        if evidence["mode"] not in ("calibrated_rgbd","rectified_stereo_agreement"):
            raise ValueError("Fusão aceita apenas vistas métricas")
        if evidence["region_bounds_m"] is None:
            raise ValueError("Cobertura métrica insuficiente")
        f.add(v["rgb"],evidence["depth_m"],Camera(*v["intrinsics"]),
              v["world_from_camera"],v["frame_id"],stride=1)
    return f.points(min_frames=minimum_views)
