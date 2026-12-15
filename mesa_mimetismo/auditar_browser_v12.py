"""Real Chromium smoke, photo stress, and mesh audit. Run at repository root.
The HTTP server binds only to loopback. Reports and screenshots are evidence,
not visual approval. Requires playwright and its installed Chromium browser.
"""
import json, threading, functools
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

OUT=Path("resultado_browser_v12")
OUT.mkdir(exist_ok=True)
server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(SimpleHTTPRequestHandler,directory=str(Path.cwd())))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/mesa_mimetismo/"
report={"rows":[],"ui_errors":[],"page_errors":[],"visual_approval":False}
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        page=browser.new_page(viewport={"width":1440,"height":900},accept_downloads=True)
        page.on("pageerror",lambda e: report["page_errors"].append(str(e)))
        page.goto(url,wait_until="load")
        page.wait_for_function("window.ORIGAMI_TEST && !document.querySelector('#mainEditor').hasAttribute('inert')")
        ids=page.evaluate("ORIGAMI_TEST.refs.map(r=>r.id)")
        for id in ids:
            try:
                row=page.evaluate("""async id=>{
                  const r=ORIGAMI_TEST.refs.find(r=>r.id===id);
                  const im=new Image();im.src=r.photo;await im.decode();
                  const c=document.createElement('canvas'),k=Math.min(1,240/Math.max(im.width,im.height));c.width=Math.max(3,Math.round(im.width*k));c.height=Math.max(3,Math.round(im.height*k));let ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,c.width,c.height);
                  const original=ctx.getImageData(0,0,c.width,c.height),metrics=[];
                  for(let [name,gain,offset] of [['original',1,0],['escura',.65,-5],['clara',1.15,25],['baixo_contraste',.55,50]]){
                    let data=new Uint8ClampedArray(original.data);
                    for(let i=0;i<data.length;i+=4)for(let j=0;j<3;j++)data[i+j]=data[i+j]*gain+offset;
                    let gray=MesaFotoV1.prepare(data,c.width,c.height),color=MesaColorV4.prepare(data,c.width,c.height,MesaFotoV1),a=MesaAuditV2.edgeAgreement(r.paths,gray.points,c.width,c.height),b=MesaAuditV2.edgeAgreement(r.paths,color.points,c.width,c.height);
                    if(color.points.length<gray.points.length)throw Error('Perda inesperada de candidatos V1');
                    metrics.push({name,gray:gray.points.length,color:color.points.length,colorOnly:color.report.colorOnly,grayCoverage:a.coverage,colorCoverage:b.coverage});
                  }
                  ORIGAMI_TEST.loadRef(r);document.querySelector('#generate').click();let generated=ORIGAMI_TEST.history().step===2,mesh=null,meshError=null;
                  if(generated){try{let m=ORIGAMI_TEST.mesh();mesh={topology:MesaAuditV2.meshReport(m.vertices,m.triangles),contacts:MesaGeoV3.collisionReport(m.vertices,m.triangles),adjacent:MesaAdjV5.report(m.vertices,m.triangles),clearance:MesaClearV6.report(m.vertices,m.triangles,{thickness:.25,margin:.1})}}catch(e){meshError=String(e)}}
                  let repair=null,solid=null,solidV8=null,solidV9=null,solidV10=null,depthV11=null,depthV12=null;
                  if(mesh){
                    const before=JSON.stringify(ORIGAMI_TEST.state().nodes);
                    if(mesh.clearance.risk){repair=ORIGAMI_TEST.proposeDepthV7({thickness:.25,margin:.1,maxMove:2,maxTrials:48});if(JSON.stringify(ORIGAMI_TEST.state().nodes)!==before)throw Error("Proposta alterou estado original")}
                    try{const m=ORIGAMI_TEST.solidify(ORIGAMI_TEST.mesh(),1.2);solid=MesaRepairV7.solidAudit(m,{geo:MesaGeoV3,adj:MesaAdjV5,top:MesaAuditV2})}catch(e){solid={ok:false,error:String(e)}}
                  }
                  if(mesh){
                    const before=JSON.stringify(ORIGAMI_TEST.state().nodes);
                    const original=ORIGAMI_TEST.proposeSolidV8({t:1.2,min:1.2,reduce:false});
                    const alternative=original.candidate?original:ORIGAMI_TEST.proposeSolidV8({t:1.2,min:.3,reduce:true});
                    if(JSON.stringify(ORIGAMI_TEST.state().nodes)!==before)throw Error("Espessamento alterou original");
                    solidV8={status:alternative.status,metrics:alternative.candidate?.solid.metrics||null,attempts:alternative.attempts};
                    const next=ORIGAMI_TEST.proposeSolidV9({t:1.2,min:.3,reduce:true});
                    if(JSON.stringify(ORIGAMI_TEST.state().nodes)!==before)throw Error("V9 alterou original");
                    if(alternative.status==="accepted_requested"&&next.status!=="accepted_requested")throw Error("Regressão V8 na espessura solicitada");
                    if(alternative.candidate&&!next.candidate)throw Error("Regressão V8 na busca opcional");
                    solidV9={status:next.status,metrics:next.candidate?.solid.metrics||null,attempts:next.attempts,diagnostic:next.diagnostic};
                    const v10=ORIGAMI_TEST.proposeSolidV10({t:1.2,min:.3,reduce:true});
                    if(JSON.stringify(ORIGAMI_TEST.state().nodes)!==before)throw Error("V10 alterou original");
                    if(next.status==="accepted_requested"&&v10.status!=="accepted_requested")throw Error("Regressão V9");
                    if(next.candidate&&!v10.candidate)throw Error("Regressão V9 redução");
                    solidV10={status:v10.status,metrics:v10.candidate?.solid.metrics||null,localDiagnostic:v10.localDiagnostic,attempts:v10.attempts};
                    if(v10.status==="blocked"){depthV11=ORIGAMI_TEST.proposeDepthV11({thickness:1.2,maxMove:2,maxTrials:30});if(JSON.stringify(ORIGAMI_TEST.state().nodes)!==before)throw Error("V11 alterou original");if(depthV11.depths&&depthV11.after>=depthV11.before)throw Error("Proposta sem melhoria");
                      depthV12=ORIGAMI_TEST.proposeDepthV12({thickness:1.2,maxMove:2,maxTrials:60});if(JSON.stringify(ORIGAMI_TEST.state().nodes)!==before)throw Error("V12 alterou original");if(depthV12.after>depthV11.after||depthV11.status==="solid_candidate"&&depthV12.status!=="solid_candidate")throw Error("Regressão V11");if(depthV12.depths){let cv=document.createElement("canvas");await ORIGAMI_TEST.compareProposalV12(depthV12,cv);depthV12.comparisonPNG=cv.toDataURL("image/png").split(",")[1]}}
                  }
                  return {id,view:r.view,metrics,generated,mesh,meshError,repair,solid,solidV8,solidV9,solidV10,depthV11,depthV12,depth:"not_measured"};
                }""",id)
                if row.get("depthV12") and row["depthV12"].get("comparisonPNG"):
                    import base64
                    (OUT/f"comparacao_ref_{id:02d}_V12.png").write_bytes(base64.b64decode(row["depthV12"].pop("comparisonPNG")))
                report["rows"].append(row)
            except Exception as e:
                report["rows"].append({"id":id,"error":str(e)})
        for row in report["rows"]:
            if not row.get("repair"):
                continue
            id=row["id"]
            try:
                page.evaluate("id=>ORIGAMI_TEST.loadRef(ORIGAMI_TEST.refs.find(r=>r.id===id))",id)
                page.locator("#generate").click()
                page.wait_for_function("ORIGAMI_TEST.history().step===2")
                before=page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")
                page.locator("#repairPreviewV7").click()
                assert page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")==before
                page.screenshot(path=str(OUT/f"ref_{id:02d}_proposta.png"),full_page=True)
                if row["repair"]["status"]=="improved":
                    assert not page.locator("#repairApplyV7").is_disabled()
                    page.once("dialog",lambda d:d.accept())
                    page.locator("#repairApplyV7").click()
                    assert page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")!=before
                    page.locator("#undo").click()
                    assert page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")==before
                else:
                    assert page.locator("#repairApplyV7").is_disabled()
            except Exception as e:
                report["ui_errors"].append({"stage":"repair_preview","id":id,"error":str(e)})
        sample=next((r for r in report["rows"] if r.get("solidV8",{}).get("status")=="accepted_requested"),None)
        if sample:
            try:
                page.evaluate("id=>ORIGAMI_TEST.loadRef(ORIGAMI_TEST.refs.find(r=>r.id===id))",sample["id"])
                page.locator("#generate").click()
                page.locator("#paper").click()
                page.wait_for_function("ORIGAMI_TEST.history().step===3")
                page.locator("#searchSolidV8").click()
                assert not page.locator("#exportSolidV8").is_disabled()
                with page.expect_download() as dl:
                    page.locator("#exportSolidV8").click()
                data=Path(dl.value.path()).read_text(encoding="utf8")
                assert data.startswith("solid origami_v8") and "facet normal" in data
                page.screenshot(path=str(OUT/"solido_v8_auditado.png"),full_page=True)
            except Exception as e:
                report["ui_errors"].append({"stage":"solid_v8_export","error":str(e)})
        else:
            report["ui_errors"].append({"stage":"solid_v8_export","error":"Nenhum candidato na espessura solicitada"})
        sample=next((r for r in report["rows"] if r.get("solidV9") and r["solidV9"]["status"]=="accepted_requested"),None)
        try:
            assert sample is not None
            page.evaluate("id=>ORIGAMI_TEST.loadRef(ORIGAMI_TEST.refs.find(r=>r.id===id))",sample["id"])
            page.locator("#generate").click()
            page.locator("#paper").click()
            page.wait_for_function("ORIGAMI_TEST.history().step===3")
            page.locator("#searchSolidV9").click()
            assert not page.locator("#exportSolidV8").is_disabled()
            with page.expect_download() as dl:
                page.locator("#reportSolidV9").click()
            data=json.loads(Path(dl.value.path()).read_text(encoding="utf8"))
            assert data["version"]=="V9" and data["status"]=="accepted_requested"
            with page.expect_download() as dl:
                page.locator("#exportSolidV8").click()
            assert Path(dl.value.path()).read_text(encoding="utf8").startswith("solid origami_v9")
            page.screenshot(path=str(OUT/"solido_v9.png"),full_page=True)
        except Exception as e:
            report["ui_errors"].append({"stage":"solid_v9_export","error":str(e)})
        sample=next((r for r in report["rows"] if r.get("solidV10") and r["solidV10"]["status"]=="accepted_requested"),None)
        try:
            assert sample is not None
            page.evaluate("id=>ORIGAMI_TEST.loadRef(ORIGAMI_TEST.refs.find(r=>r.id===id))",sample["id"])
            page.locator("#generate").click()
            page.locator("#paper").click()
            page.wait_for_function("ORIGAMI_TEST.history().step===3")
            page.locator("#searchSolidV10").click()
            assert not page.locator("#exportSolidV8").is_disabled()
            with page.expect_download() as dl:
                page.locator("#reportSolidV9").click()
            data=json.loads(Path(dl.value.path()).read_text(encoding="utf8"))
            assert data["version"]=="V10" and data["status"]=="accepted_requested"
            with page.expect_download() as dl:
                page.locator("#exportSolidV8").click()
            assert Path(dl.value.path()).read_text(encoding="utf8").startswith("solid origami_v10")
            page.screenshot(path=str(OUT/"solido_v10.png"),full_page=True)
        except Exception as e:
            report["ui_errors"].append({"stage":"solid_v10_export","error":str(e)})
        sample=next((r for r in report["rows"] if r.get("depthV11") and r["depthV11"].get("depths")),None)
        if sample:
            try:
                page.evaluate("id=>ORIGAMI_TEST.loadRef(ORIGAMI_TEST.refs.find(r=>r.id===id))",sample["id"])
                page.locator("#generate").click()
                page.wait_for_function("ORIGAMI_TEST.history().step===2")
                before=page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")
                page.locator("#repairPreviewV11").click()
                assert page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")==before
                assert not page.locator("#repairApplyV11").is_disabled()
                page.screenshot(path=str(OUT/"proposta_juncoes_v11.png"),full_page=True)
                page.once("dialog",lambda d:d.accept())
                page.locator("#repairApplyV11").click()
                assert page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")!=before
                page.locator("#undo").click()
                assert page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")==before
            except Exception as e:
                report["ui_errors"].append({"stage":"depth_v11_apply_undo","error":str(e)})
        else:
            report["v11_apply_undo"]="not_exercised_no_improvement"
        sample=next((r for r in report["rows"] if r.get("depthV12") and r["depthV12"].get("depths")),None)
        if sample:
            try:
                page.evaluate("id=>ORIGAMI_TEST.loadRef(ORIGAMI_TEST.refs.find(r=>r.id===id))",sample["id"])
                page.locator("#generate").click()
                page.wait_for_function("ORIGAMI_TEST.history().step===2")
                before=page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")
                page.locator("#repairPreviewV12").click()
                assert page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")==before
                page.locator("#compareDepthV12").click()
                page.wait_for_function("document.querySelector('#depthDialogV12').open")
                assert page.locator("#depthCanvasV12").evaluate("c=>c.width===1260&&c.height===960")
                with page.expect_download() as dl:
                    page.locator("#saveCompareV12").click()
                assert Path(dl.value.path()).read_bytes().startswith(b"\x89PNG\r\n\x1a\n")
                page.locator("#closeCompareV12").click()
                page.once("dialog",lambda d:d.accept())
                page.locator("#repairApplyV12").click()
                assert page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")!=before
                page.locator("#undo").click()
                assert page.evaluate("JSON.stringify(ORIGAMI_TEST.state().nodes)")==before
            except Exception as e:
                report["ui_errors"].append({"stage":"depth_v12_compare_apply","error":str(e)})
        else:
            report["v12_compare_apply"]="not_exercised_no_improvement"
        for id in [1,18,46]:
            try:
                page.evaluate("id=>ORIGAMI_TEST.loadRef(ORIGAMI_TEST.refs.find(r=>r.id===id))",id)
                page.locator("#useColorV4").check()
                page.evaluate("document.querySelector('#photoQualityV1').textContent='Aguardando diagnóstico'")
                page.locator("#detect").click()
                page.wait_for_function("document.querySelector('#photoQualityV1').textContent.includes('candidatos adicionais')")
                page.screenshot(path=str(OUT/f"ref_{id:02d}_rastreio.png"),full_page=True)
                page.locator("#generate").click()
                page.wait_for_function("ORIGAMI_TEST.history().step===2")
                page.locator("#clearanceV6").click()
                assert "Folga:" in page.locator("#report").inner_text()
                page.locator("#audit06").click()
                page.screenshot(path=str(OUT/f"ref_{id:02d}_volume.png"),full_page=True)
            except Exception as e:
                report["ui_errors"].append({"id":id,"error":str(e)})
        try:
            page.goto(url+"auditoria_foto_v2.html",wait_until="load")
            page.wait_for_function("!document.querySelector('#one').disabled")
            page.locator("#ref").select_option("1")
            page.locator("#one").click()
            page.wait_for_function("document.querySelector('#status').textContent.startsWith('Concluído')")
            assert "colorAgreement" in page.locator("#details").inner_text()
            assert page.locator("#chromatic").evaluate("c=>c.width>1")
            page.screenshot(path=str(OUT/"comparacao_cromatica.png"),full_page=True)
        except Exception as e:
            report["ui_errors"].append({"stage":"comparacao_cromatica","error":str(e)})
        try:
            page.goto(url+"rotular_v5.html",wait_until="load")
            page.wait_for_function("!document.querySelector('#unknown').disabled")
            page.locator("#note").fill("TESTE ISOLADO — não é rótulo humano")
            page.locator("#unknown").click()
            assert "incerta" in page.locator("#detail").inner_text()
            page.reload(wait_until="load")
            page.wait_for_function("!document.querySelector('#clear').disabled")
            assert "incerta" in page.locator("#detail").inner_text()
            with page.expect_download() as dl:
                page.locator("#export").click()
            data=json.loads(Path(dl.value.path()).read_text(encoding="utf8"))
            assert len(data["rows"])==1 and data["rows"][0]["label"]=="uncertain"
            page.locator("#clear").click()
            assert page.locator("#export").is_disabled()
            page.screenshot(path=str(OUT/"revisao_supervisionada.png"),full_page=True)
        except Exception as e:
            report["ui_errors"].append({"stage":"revisao_supervisionada","error":str(e)})
        try:
            page.goto(url+"malha_multivista_v6.html",wait_until="load")
            page.locator("#demo").click()
            page.locator("#solve").click()
            assert not page.locator("#obj").is_disabled()
            assert page.locator("#preview polygon").count()==4
            with page.expect_download() as dl:
                page.locator("#obj").click()
            assert len([x for x in Path(dl.value.path()).read_text(encoding="utf8").splitlines() if x.startswith("f ")])==4
            page.screenshot(path=str(OUT/"malha_multivista_sintetica.png"),full_page=True)
            page.locator("#faces").fill("[]")
            assert page.locator("#obj").is_disabled()
            page.locator("#solve").click()
            assert page.locator("#obj").is_disabled()
        except Exception as e:
            report["ui_errors"].append({"stage":"multivista_v6","error":str(e)})
        browser.close()
finally:
    server.shutdown()
    report["processed"]=sum("error" not in r for r in report["rows"])
    report["mesh_generated"]=sum(bool(r.get("generated")) for r in report["rows"])
    report["mesh_errors"]=sum(bool(r.get("meshError")) for r in report["rows"])
    report["adjacent_pairs"]=sum(r.get("mesh",{}).get("adjacent",{}).get("tested",0) for r in report["rows"] if r.get("mesh"))
    report["adjacent_overlap_pairs"]=sum(r["mesh"]["adjacent"]["overlaps"] for r in report["rows"] if r.get("mesh"))
    report["adjacent_uncertain_pairs"]=sum(r["mesh"]["adjacent"]["uncertain"] for r in report["rows"] if r.get("mesh"))
    report["adjacent_duplicate_pairs"]=sum(r["mesh"]["adjacent"]["duplicates"] for r in report["rows"] if r.get("mesh"))
    report["adjacent_meshes_with_overlaps"]=sum(r["mesh"]["adjacent"]["overlaps"]>0 for r in report["rows"] if r.get("mesh"))
    report["clearance_risk_pairs"]=sum(r["mesh"]["clearance"]["risk"] for r in report["rows"] if r.get("mesh"))
    report["clearance_meshes_with_risk"]=sum(r["mesh"]["clearance"]["risk"]>0 for r in report["rows"] if r.get("mesh"))
    report["clearance_truncated"]=sum(r["mesh"]["clearance"]["truncated"] for r in report["rows"] if r.get("mesh"))
    report["repair_cases"]=[{"id":r["id"],"status":r["repair"]["status"],"before":r["repair"]["before"],"after":r["repair"]["after"],"trials":r["repair"]["trials"]} for r in report["rows"] if r.get("repair")]
    report["solid_audits_ok"]=sum(bool(r.get("solid",{}).get("ok")) for r in report["rows"] if r.get("solid"))
    report["solid_audits_blocked_ids"]=[r["id"] for r in report["rows"] if r.get("solid") and not r["solid"]["ok"]]
    report["solid_v8_requested_ids"]=[r["id"] for r in report["rows"] if r.get("solidV8") and r["solidV8"]["status"]=="accepted_requested"]
    report["solid_v8_reduced_ids"]=[r["id"] for r in report["rows"] if r.get("solidV8") and r["solidV8"]["status"]=="accepted_reduced"]
    report["solid_v8_blocked_ids"]=[r["id"] for r in report["rows"] if r.get("solidV8") and r["solidV8"]["status"]=="blocked"]
    report["solid_v9_requested_ids"]=[r["id"] for r in report["rows"] if r.get("solidV9") and r["solidV9"]["status"]=="accepted_requested"]
    report["solid_v9_reduced_ids"]=[r["id"] for r in report["rows"] if r.get("solidV9") and r["solidV9"]["status"]=="accepted_reduced"]
    report["solid_v9_blocked_ids"]=[r["id"] for r in report["rows"] if r.get("solidV9") and r["solidV9"]["status"]=="blocked"]
    report["solid_v9_blocked_reasons"]={str(r["id"]):r["solidV9"]["diagnostic"] for r in report["rows"] if r.get("solidV9") and r["solidV9"]["status"]=="blocked"}
    report["solid_v10_requested_ids"]=[r["id"] for r in report["rows"] if r.get("solidV10") and r["solidV10"]["status"]=="accepted_requested"]
    report["solid_v10_reduced_ids"]=[r["id"] for r in report["rows"] if r.get("solidV10") and r["solidV10"]["status"]=="accepted_reduced"]
    report["solid_v10_blocked_ids"]=[r["id"] for r in report["rows"] if r.get("solidV10") and r["solidV10"]["status"]=="blocked"]
    report["solid_v10_local_diagnostics"]={str(r["id"]):{"vertices":r["solidV10"]["localDiagnostic"]["vertices"],"blocked":r["solidV10"]["localDiagnostic"]["blocked"],"reasons":sorted(set(x["status"] for x in r["solidV10"]["localDiagnostic"]["rows"]))} for r in report["rows"] if r.get("solidV10") and r["solidV10"]["status"]=="blocked" and r["solidV10"].get("localDiagnostic")}
    report["v11_cases"]=[{"id":r["id"],"status":r["depthV11"]["status"],"before":r["depthV11"]["before"],"after":r["depthV11"]["after"],"trials":r["depthV11"]["trials"],"solidStatus":r["depthV11"]["solidStatus"]} for r in report["rows"] if r.get("depthV11")]
    report["v11_improved_ids"]=[r["id"] for r in report["rows"] if r.get("depthV11") and r["depthV11"].get("depths")]
    report["v11_solid_candidate_ids"]=[r["id"] for r in report["rows"] if r.get("depthV11") and r["depthV11"]["status"]=="solid_candidate"]
    report["v12_cases"]=[{"id":r["id"],"status":r["depthV12"]["status"],"before":r["depthV12"]["before"],"after":r["depthV12"]["after"],"v11_after":r["depthV11"]["after"],"extraTrials":r["depthV12"]["extraTrials"],"solidStatus":r["depthV12"]["solidStatus"]} for r in report["rows"] if r.get("depthV12")]
    report["v12_improved_ids"]=[r["id"] for r in report["rows"] if r.get("depthV12") and r["depthV12"].get("depths")]
    report["v12_solid_candidate_ids"]=[r["id"] for r in report["rows"] if r.get("depthV12") and r["depthV12"]["status"]=="solid_candidate"]
    report["v12_comparison_png_count"]=len(list(OUT.glob("comparacao_ref_*_V12.png")))
    report["photo_variants"]=sum(len(r.get("metrics",[])) for r in report["rows"])
    (OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2,allow_nan=False),encoding="utf8")
    print(json.dumps({k:v for k,v in report.items() if k!="rows"},ensure_ascii=False))
if report["processed"]!=45 or report["mesh_generated"]!=45 or report["mesh_errors"] or report["page_errors"] or report["ui_errors"]: raise SystemExit(1)
