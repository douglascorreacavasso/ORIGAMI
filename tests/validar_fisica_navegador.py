"""Real browser smoke test of the independent physics bench; run from repo root."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / "evidencias_ci_fisica"
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((root / "fisica_laboratorio.html").as_uri())
    modes = page.locator("#mode option").evaluate_all("(xs) => xs.map(x => x.value)")
    assert len(modes) >= 29, modes
    for mode in modes:
        page.locator("#mode").select_option(mode)
        page.locator("#run").click()
        status = page.locator("#status").inner_text()
        assert status.startswith("Cálculo executado"), (mode, status)
        result = json.loads(page.locator("#result").inner_text())
        assert result.get("accepted") is not False, (mode, result)
        page.locator("#entry").fill("invalid")
        page.locator("#run").click()
        assert page.locator("#status").inner_text().startswith("Entrada rejeitada"), mode
        assert not page.locator("#result").inner_text(), mode
        page.locator("#reset").click()
        json.loads(page.locator("#entry").input_value())
    page.locator("#mode").select_option("espessura_visual")
    page.locator("#run").click()
    assert page.locator("#thicknessPreview").is_visible()
    assert "65.0 µm" in page.locator("#thicknessLegend").inner_text()
    before = page.locator("#thicknessCanvas").evaluate("(c) => c.toDataURL()")
    page.locator("#thicknessYaw").evaluate("(e) => { e.value=85; e.dispatchEvent(new Event('input')); }")
    after = page.locator("#thicknessCanvas").evaluate("(c) => c.toDataURL()")
    assert before != after, "rotation did not change canvas"
    page.locator("#thicknessPreview").screenshot(path=str(out / "espessura_visual.png"))
    page.locator("#reset").click()
    assert not page.locator("#thicknessPreview").is_visible()
    page.locator("#mode").select_option("implicita")
    page.locator("#run").click()
    page.screenshot(path=str(out / "laboratorio_desktop.png"), full_page=True)
    page.set_viewport_size({"width": 390, "height": 844})
    page.screenshot(path=str(out / "laboratorio_mobile.png"), full_page=True)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "horizontal overflow"
    assert not errors, errors
    browser.close()
print(json.dumps({"modes": modes, "page_errors": errors, "status": "PASS"}, ensure_ascii=False))
