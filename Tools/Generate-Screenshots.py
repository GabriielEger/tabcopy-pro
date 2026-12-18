#!/usr/bin/env python3
"""Capture real TabCopy PRO popup screenshots and render polished GitHub showcase cards."""
from __future__ import annotations

import base64
import pathlib
import tempfile
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
EXT = ROOT / "Extension"
OUT = ROOT / "assets" / "screenshots"
OUT_PT = OUT / "pt-BR"
CHROME_EXE = r"C:\Program Files\Google\Chrome\Application\chrome.exe"


def data_uri(path: pathlib.Path, mime: str = "image/png") -> str:
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def build_popup_html(theme: str = "light", lang: str = "en") -> str:
    html = (EXT / "popup.html").read_text(encoding="utf-8")
    css = (EXT / "popup.css").read_text(encoding="utf-8")
    i18n_src = (EXT / "i18n.js").read_text(encoding="utf-8")
    icon_uri = data_uri(EXT / "icons" / "icon-128.png")
    html = html.replace('<link rel="stylesheet" href="popup.css">', f"<style>{css}</style>")
    html = html.replace('src="icons/icon-64.png"', f'src="{icon_uri}"')
    # Strip ES module exports so i18n runs cleanly inline inside file:// preview
    inline_i18n = i18n_src.replace("export const ", "const ").replace("export function ", "function ")
    boot = f"""<script>
{inline_i18n}
applyI18nToDocument(document, {lang!r});
const ls = document.getElementById('lang-select');
if (ls) ls.value = {lang!r};
</script>"""
    html = html.replace('<script type="module" src="popup.js"></script>', boot)
    if theme in ("light", "dark"):
        html = html.replace('<html lang="en">', f'<html lang="{lang}" data-theme="{theme}">')
    return html


def capture_raw_popups(browser, tmp: pathlib.Path, lang: str = "en") -> dict[str, pathlib.Path]:
    paths: dict[str, pathlib.Path] = {}
    is_pt = lang == "pt-BR"

    def open_popup(theme: str, name: str):
        html_file = tmp / f"{name}-{lang}.html"
        html_file.write_text(build_popup_html(theme, lang), encoding="utf-8")
        page = browser.new_page(viewport={"width": 480, "height": 720}, device_scale_factor=2)
        page.goto(html_file.as_uri(), wait_until="load")
        page.evaluate("() => { document.querySelectorAll('button').forEach(b => b.disabled = false); }")
        return page

    # 1. Transfer Light
    p = open_popup("light", "transfer-light")
    sel_light = "4 selecionadas" if is_pt else "4 selected"
    st_light = "Pronto para copiar, recortar ou colar." if is_pt else "Ready to copy, cut, or paste."
    p.evaluate(f"""() => {{
        document.getElementById('selection-count').textContent = {sel_light!r};
        document.getElementById('recovery-count').textContent = '2/5';
        const st = document.getElementById('status');
        st.dataset.state = 'idle';
        st.textContent = {st_light!r};
    }}""")
    out = tmp / f"raw-transfer-light-{lang}.png"
    p.screenshot(path=str(out), full_page=True)
    paths["transfer_light"] = out
    p.close()

    # 2. Transfer Dark (Success state)
    p = open_popup("dark", "transfer-dark")
    sel_dark = "6 selecionadas" if is_pt else "6 selected"
    st_dark = "6 abas copiadas com grupos e fixadas preservados." if is_pt else "6 tabs copied with groups & pinned tabs preserved."
    p.evaluate(f"""() => {{
        document.getElementById('selection-count').textContent = {sel_dark!r};
        document.getElementById('recovery-count').textContent = '3/5';
        const st = document.getElementById('status');
        st.dataset.state = 'success';
        st.textContent = {st_dark!r};
    }}""")
    out = tmp / f"raw-transfer-dark-{lang}.png"
    p.screenshot(path=str(out), full_page=True)
    paths["transfer_dark"] = out
    p.close()

    # 3. Export Light (Markdown populated)
    p = open_popup("light", "export-light")
    ex_sum = "5 abas · 2 grupos" if is_pt else "5 tabs · 2 groups"
    ex_meta = "8 linhas · 304 caracteres" if is_pt else "8 lines · 304 chars"
    ex_st = "Pronto! Copie ou baixe o arquivo." if is_pt else "Ready! Copy or download the file."
    ex_g1 = "## Produto & Design" if is_pt else "## Product & Design"
    ex_g2 = "## Engenharia" if is_pt else "## Engineering"
    p.evaluate(f"""() => {{
        document.getElementById('tab-transfer').setAttribute('aria-selected', 'false');
        document.getElementById('tab-export').setAttribute('aria-selected', 'true');
        document.getElementById('panel-transfer').hidden = true;
        document.getElementById('panel-export').hidden = false;
        document.getElementById('export-scope').value = 'window';
        document.getElementById('export-format').value = 'markdown';
        document.getElementById('export-dedup').checked = true;
        document.getElementById('export-summary').textContent = {ex_sum!r};
        const sample = [
            {ex_g1!r},
            '- [Design System — Tokens](https://design.example/system)',
            '- [Sprint Q4 — Roadmap](https://tasks.example/sprint-q4)',
            '',
            {ex_g2!r},
            '- [GitHub — TabCopy PRO](https://github.com/GabriielEger/tabcopy-pro)',
            '- [WebExtensions API Guide](https://docs.example/webextensions)',
            '- [Manifest V3 Reference](https://docs.example/mv3-reference)'
        ].join('\\n');
        document.getElementById('export-preview').value = sample;
        document.getElementById('export-meta').textContent = {ex_meta!r};
        const st = document.getElementById('export-status');
        st.dataset.state = 'success';
        st.textContent = {ex_st!r};
    }}""")
    out = tmp / f"raw-export-light-{lang}.png"
    p.screenshot(path=str(out), full_page=True)
    paths["export_light"] = out
    p.close()

    # 4. Import / Batch Open URLs Dark
    p = open_popup("dark", "import-dark")
    im_sum = "5 URLs · 2 grupos" if is_pt else "5 URLs · 2 groups"
    im_btn = "Abrir 5 abas" if is_pt else "Open 5 tabs"
    im_st = "Tudo certo! Clique abaixo para abrir as abas." if is_pt else "All set! Click below to open the tabs."
    im_g1 = "[Pesquisa]" if is_pt else "[Research]"
    im_g2 = "[Ferramentas]" if is_pt else "[Tools]"
    p.evaluate(f"""() => {{
        document.getElementById('tab-transfer').setAttribute('aria-selected', 'false');
        document.getElementById('tab-import').setAttribute('aria-selected', 'true');
        document.getElementById('panel-transfer').hidden = true;
        document.getElementById('panel-import').hidden = false;
        document.getElementById('import-dedup').checked = true;
        document.getElementById('import-summary').textContent = {im_sum!r};
        document.getElementById('import-input').value = [
            {im_g1!r},
            '- [WebExtensions Docs](https://docs.example/webext)',
            '- [MV3 Architecture](https://docs.example/mv3)',
            '',
            {im_g2!r},
            'https://github.com/GabriielEger/tabcopy-pro',
            'https://tools.example/automation',
            'https://vault.example/security'
        ].join('\\n');
        document.getElementById('import-open').textContent = {im_btn!r};
        const st = document.getElementById('import-status');
        st.dataset.state = 'success';
        st.textContent = {im_st!r};
    }}""")
    out = tmp / f"raw-import-dark-{lang}.png"
    p.screenshot(path=str(out), full_page=True)
    paths["import_dark"] = out
    p.close()

    return paths


BASE_CARD_CSS = """
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 1600px;
  height: 1000px;
  font-family: "Segoe UI", system-ui, -apple-system, Roboto, sans-serif;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.orb {
  position: absolute;
  border-radius: 999px;
  filter: blur(85px);
  opacity: 0.55;
  pointer-events: none;
}
.shot-frame {
  border-radius: 20px;
  overflow: hidden;
  background: #ffffff;
  box-shadow:
    0 35px 80px -15px rgba(8, 22, 48, 0.35),
    0 12px 28px -8px rgba(8, 22, 48, 0.22),
    0 0 0 1px rgba(255, 255, 255, 0.65);
}
.shot-frame.dark {
  background: #0f1724;
  box-shadow:
    0 40px 90px -15px rgba(0, 0, 0, 0.55),
    0 15px 32px -10px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(148, 178, 225, 0.2);
}
.shot-frame img { display: block; width: 100%; height: auto; }
.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.25px;
}
.pill-row { display: flex; flex-wrap: wrap; gap: 10px; }
.pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
}
.feature-list { display: grid; gap: 14px; margin-top: 26px; }
.feature-item { display: flex; align-items: flex-start; gap: 12px; font-size: 17px; line-height: 1.4; }
.dot {
  width: 24px; height: 24px; border-radius: 8px;
  display: grid; place-items: center;
  font-size: 13px; font-weight: 800; flex: none; margin-top: 2px;
}
"""


def render_card(browser, tmp: pathlib.Path, name: str, html: str, out_path: pathlib.Path) -> None:
    f = tmp / f"{name}.html"
    f.write_text(html, encoding="utf-8")
    page = browser.new_page(viewport={"width": 1600, "height": 1000}, device_scale_factor=1)
    page.goto(f.as_uri(), wait_until="load")
    page.wait_for_timeout(120)
    page.screenshot(path=str(out_path))
    page.close()
    print(f"Generated {out_path.name} ({out_path.stat().st_size:,} bytes)")


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    OUT_PT.mkdir(parents=True, exist_ok=True)
    icon_uri = data_uri(EXT / "icons" / "icon-128.png")

    locales = [
        {
            "dir": OUT,
            "suffix": "en",
            "lang": "en",
            "hero_badge": "v1.1.2 · 10 Languages · 100% Local",
            "hero_h1": "Move tabs at <span>full speed.</span>",
            "hero_lead": "Copy, cut, paste, export, and batch-open browser tabs across windows, profiles, tab groups, and browsers — with native <strong>Ctrl+C / X / V</strong>.",
            "stats": [
                ("&lt; 1 ms", "UIA pre-warmed worker"),
                ("10 Languages", "Auto + EN / PT-BR + 8"),
                ("193/193", "Automated tests"),
            ],
            "tr_badge": "Transfer · Fast-Flow Runtime",
            "tr_h2": "Native Ctrl+C, X &amp; V right on the tab strip.",
            "tr_lead": "Designed for power users who juggle dozens of tabs across windows, profiles, and monitors every day.",
            "tr_items": [
                ("Standalone Windows .exe:", "compiles with custom icon and starts with Windows automatically — no AutoHotkey needed."),
                ("Horizontal &amp; Vertical Tabs:", "works on tabs, blank tab-bar space, and vertical sidebars across Chrome, Edge, Brave, Opera, Vivaldi &amp; Firefox."),
                ("FIFO Recovery Safety Net:", "every cut is saved locally (last 5 batches) before closing a single tab."),
                ("Bitwarden-Safe Defaults:", "never collides with typing, forms, or password-manager hotkeys."),
            ],
            "ex_badge": "Export · 5 Scopes × 11 Formats",
            "ex_h2": "Clean exports for notes, docs &amp; spreadsheets.",
            "ex_lead": "Live preview with line/character count, one-click clipboard copy, and instant local file download.",
            "ex_fmts": ["URLs", "Title + URL", "Markdown", "HTML Links", "HTML Table", "BBCode", "CSV (Safe)", "JSON PRO v1", "Custom Format"],
            "ex_items": [
                ("Safe Declarative Templates:", "use <code>{title}</code>, <code>{url}</code>, <code>{domain}</code>, <code>{group}</code>, and <code>{index}</code> with zero code execution."),
                ("Remembers Your Favorites:", "preferred scope, format, sort, dedup, language, and theme persist locally."),
            ],
            "im_badge": "Batch Open URLs · Dark Mode",
            "im_h2": "Turn any link list into organized tab groups.",
            "im_lead": "Paste plain URLs, Markdown links, <code>[Group]</code> blocks, or full <strong>JSON PRO v1</strong> backups and open everything cleanly in one click.",
            "im_items": [
                ("Live Validation Preview:", "counts valid URLs, detected groups, and flags malformed lines before opening."),
                ("Strictly Additive &amp; Safe:", "never closes existing tabs and blocks unsafe schemes or credentialed URLs."),
                ("10 Languages + Auto Theme:", "follows your OS language automatically (English fallback) with instant header switcher."),
            ],
        },
        {
            "dir": OUT_PT,
            "suffix": "pt-br",
            "lang": "pt-BR",
            "hero_badge": "v1.1.2 · 10 Idiomas · 100% Local",
            "hero_h1": "Mova abas sem <span>perder o ritmo.</span>",
            "hero_lead": "Copie, recorte, cole, exporte e abra abas em lote entre janelas, perfis, grupos e navegadores — usando <strong>Ctrl+C, X e V</strong> direto na barra de abas.",
            "stats": [
                ("&lt; 1 ms", "Worker UIA em prontidão"),
                ("10 idiomas", "Sistema + EN / PT-BR + 8"),
                ("193/193", "Testes automatizados"),
            ],
            "tr_badge": "Transferência · Fast-Flow no Windows",
            "tr_h2": "Ctrl+C, X e V direto na barra de abas.",
            "tr_lead": "Feito para quem trabalha com dezenas de abas abertas entre janelas, perfis e monitores o dia inteiro.",
            "tr_items": [
                ("Executável .exe independente:", "já sai compilado com ícone próprio e inicia com o Windows — sem precisar instalar o AutoHotkey."),
                ("Abas horizontais e verticais:", "funciona em abas, espaço vazio da barra e abas laterais no Chrome, Edge, Brave, Opera, Vivaldi e Firefox."),
                ("Rede de segurança no recorte:", "cada Ctrl+X salva um backup local (últimos 5 recortes) antes de fechar qualquer aba."),
                ("Zero conflito com atalhos:", "nunca atrapalha digitação em páginas, formulários nem atalhos do Bitwarden."),
            ],
            "ex_badge": "Exportar · 5 Escopos × 11 Formatos",
            "ex_h2": "Exporte abas prontas para notas, docs e planilhas.",
            "ex_lead": "Prévia em tempo real com contagem de linhas e caracteres, cópia em um clique e download direto do arquivo.",
            "ex_fmts": ["URLs", "Título + URL", "Markdown", "Links HTML", "Tabela HTML", "BBCode", "CSV seguro", "JSON PRO v1", "Formato próprio"],
            "ex_items": [
                ("Templates sem código:", "personalize a saída com <code>{title}</code>, <code>{url}</code>, <code>{domain}</code>, <code>{group}</code> e <code>{index}</code> de forma 100% segura."),
                ("Lembra do seu jeito:", "salva localmente seu escopo, formato, ordenação, deduplicação, idioma e tema favoritos."),
            ],
            "im_badge": "Abrir URLs em Lote · Modo Escuro",
            "im_h2": "Transforme qualquer lista de links em grupos de abas.",
            "im_lead": "Cole URLs soltas, links em Markdown, blocos <code>[Grupo]</code> ou backups <strong>JSON PRO v1</strong> e abra tudo organizado em um clique.",
            "im_items": [
                ("Validação antes de abrir:", "conta URLs válidas, identifica grupos automaticamente e sinaliza linhas inválidas na hora."),
                ("Sempre aditivo e seguro:", "nunca fecha as abas já abertas e bloqueia esquemas perigosos ou links com credenciais."),
                ("10 idiomas + Tema Automático:", "segue o idioma do sistema (padrão em inglês) com troca instantânea no cabeçalho."),
            ],
        },
    ]

    with tempfile.TemporaryDirectory() as td:
        tmp = pathlib.Path(td)
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROME_EXE, headless=True)

            for loc in locales:
                out_dir = loc["dir"]
                sfx = loc["suffix"]
                raw = capture_raw_popups(browser, tmp, loc["lang"])
                img_tl = data_uri(raw["transfer_light"])
                img_td = data_uri(raw["transfer_dark"])
                img_el = data_uri(raw["export_light"])
                img_id = data_uri(raw["import_dark"])

                stats_html = "".join(
                    f'<div class="stat"><strong>{val}</strong><span>{lbl}</span></div>'
                    for val, lbl in loc["stats"]
                )
                tr_items_html = "".join(
                    f'<div class="feature-item"><span class="dot">✓</span><div><strong>{title}</strong> {desc}</div></div>'
                    for title, desc in loc["tr_items"]
                )
                ex_fmts_html = "".join(f'<span class="fmt">{f}</span>' for f in loc["ex_fmts"])
                ex_items_html = "".join(
                    f'<div class="feature-item"><span class="dot">✓</span><div><strong>{title}</strong> {desc}</div></div>'
                    for title, desc in loc["ex_items"]
                )
                im_items_html = "".join(
                    f'<div class="feature-item"><span class="dot">✓</span><div><strong>{title}</strong> {desc}</div></div>'
                    for title, desc in loc["im_items"]
                )

                # 01 — HERO SHOWCASE (Light + Dark Dual View)
                hero_html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
                {BASE_CARD_CSS}
                body {{ background: linear-gradient(135deg, #0b1323 0%, #102042 48%, #0e1a36 100%); color: #f4f7ff; }}
                .layout {{ width: 100%; height: 100%; padding: 68px 82px; display: grid; grid-template-columns: 1.05fr 1.1fr; gap: 50px; align-items: center; position: relative; z-index: 2; }}
                .brand-line {{ display: flex; align-items: center; gap: 16px; margin-bottom: 24px; }}
                .brand-line img {{ width: 58px; height: 58px; border-radius: 15px; box-shadow: 0 12px 28px rgba(37,99,235,.4); }}
                .badge {{ background: rgba(59,130,246,.18); color: #93c5fd; border: 1px solid rgba(147,197,253,.3); }}
                h1 {{ font-size: 60px; font-weight: 820; line-height: 1.05; letter-spacing: -1.8px; margin-bottom: 20px; }}
                h1 span {{ background: linear-gradient(90deg, #60a5fa, #38bdf8); -webkit-background-clip: text; color: transparent; }}
                .lead {{ font-size: 21px; line-height: 1.5; color: #b9cae6; max-width: 560px; margin-bottom: 28px; }}
                .pill {{ background: rgba(255,255,255,.07); color: #e2ecff; border: 1px solid rgba(255,255,255,.14); }}
                .stats {{ display: flex; gap: 32px; margin-top: 34px; padding-top: 26px; border-top: 1px solid rgba(255,255,255,.12); }}
                .stat strong {{ display: block; font-size: 30px; font-weight: 800; color: #fff; }}
                .stat span {{ font-size: 13.5px; color: #9eb4d6; }}
                .stage {{ position: relative; height: 820px; width: 100%; }}
                .card-light {{ position: absolute; left: 0; top: 38px; width: 420px; transform: rotate(-2.5deg); z-index: 2; }}
                .card-dark {{ position: absolute; right: 0; bottom: 26px; width: 420px; transform: rotate(2.2deg); z-index: 3; }}
                </style></head><body>
                  <div class="orb" style="width:520px;height:520px;background:#2563eb;top:-140px;right:120px;"></div>
                  <div class="orb" style="width:420px;height:420px;background:#0ea5e9;bottom:-120px;left:-80px;"></div>
                  <div class="layout">
                    <div>
                      <div class="brand-line">
                        <img src="{icon_uri}" alt="TabCopy PRO">
                        <span class="badge">{loc["hero_badge"]}</span>
                      </div>
                      <h1>{loc["hero_h1"]}</h1>
                      <p class="lead">{loc["hero_lead"]}</p>
                      <div class="pill-row">
                        <span class="pill">Chrome</span><span class="pill">Edge</span><span class="pill">Brave</span>
                        <span class="pill">Opera</span><span class="pill">Vivaldi</span><span class="pill">Firefox</span>
                      </div>
                      <div class="stats">{stats_html}</div>
                    </div>
                    <div class="stage">
                      <div class="shot-frame card-light"><img src="{img_tl}" alt="Transfer Light"></div>
                      <div class="shot-frame dark card-dark"><img src="{img_td}" alt="Transfer Dark"></div>
                    </div>
                  </div>
                </body></html>"""
                render_card(browser, tmp, f"hero-{sfx}", hero_html, out_dir / "01-hero-showcase.png")

                # 02 — TRANSFER & FAST-FLOW
                transfer_html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
                {BASE_CARD_CSS}
                body {{ background: linear-gradient(135deg, #eef4ff 0%, #e1ecff 50%, #f5f8ff 100%); color: #0f1b2d; }}
                .layout {{ width: 100%; height: 100%; padding: 64px 92px; display: grid; grid-template-columns: 0.95fr 1.05fr; gap: 76px; align-items: center; position: relative; z-index: 2; }}
                .badge {{ background: #dbeafe; color: #1d4ed8; border: 1px solid #bfdbfe; margin-bottom: 18px; }}
                h2 {{ font-size: 48px; font-weight: 820; line-height: 1.08; letter-spacing: -1.4px; margin-bottom: 18px; }}
                .lead {{ font-size: 20px; line-height: 1.5; color: #475569; }}
                .dot {{ background: #1a5ee0; color: #fff; }}
                .feature-item {{ color: #1e293b; }}
                .feature-item strong {{ color: #0f172a; }}
                .shot-wrap {{ display: flex; justify-content: center; }}
                .shot-frame {{ width: 510px; }}
                </style></head><body>
                  <div class="orb" style="width:460px;height:460px;background:#60a5fa;top:-120px;left:-100px;opacity:.35;"></div>
                  <div class="orb" style="width:420px;height:420px;background:#818cf8;bottom:-120px;right:-60px;opacity:.28;"></div>
                  <div class="layout">
                    <div>
                      <span class="badge">{loc["tr_badge"]}</span>
                      <h2>{loc["tr_h2"]}</h2>
                      <p class="lead">{loc["tr_lead"]}</p>
                      <div class="feature-list">{tr_items_html}</div>
                    </div>
                    <div class="shot-wrap"><div class="shot-frame"><img src="{img_tl}" alt="TabCopy PRO Transfer UI"></div></div>
                  </div>
                </body></html>"""
                render_card(browser, tmp, f"transfer-{sfx}", transfer_html, out_dir / "02-transfer-fast-flow.png")

                # 03 — EXPORT PRO
                export_html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
                {BASE_CARD_CSS}
                body {{ background: linear-gradient(135deg, #f3f7ff 0%, #e6f0ff 45%, #edf7f3 100%); color: #0f1b2d; }}
                .layout {{ width: 100%; height: 100%; padding: 64px 92px; display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 76px; align-items: center; position: relative; z-index: 2; }}
                .badge {{ background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; margin-bottom: 18px; }}
                h2 {{ font-size: 48px; font-weight: 820; line-height: 1.08; letter-spacing: -1.4px; margin-bottom: 18px; }}
                .lead {{ font-size: 20px; line-height: 1.5; color: #475569; }}
                .fmt-grid {{ display: flex; flex-wrap: wrap; gap: 9px; margin-top: 24px; }}
                .fmt {{ padding: 7px 13px; border-radius: 10px; background: #fff; border: 1px solid #d5e1f2; font-size: 13.5px; font-weight: 650; color: #1e3a8a; box-shadow: 0 2px 6px rgba(15,27,45,.04); }}
                .dot {{ background: #0f766e; color: #fff; }}
                .shot-wrap {{ display: flex; justify-content: center; }}
                .shot-frame {{ width: 510px; }}
                </style></head><body>
                  <div class="orb" style="width:450px;height:450px;background:#34d399;bottom:-150px;right:-60px;opacity:.3;"></div>
                  <div class="orb" style="width:420px;height:420px;background:#60a5fa;top:-140px;left:100px;opacity:.3;"></div>
                  <div class="layout">
                    <div class="shot-wrap"><div class="shot-frame"><img src="{img_el}" alt="TabCopy PRO Export UI"></div></div>
                    <div>
                      <span class="badge">{loc["ex_badge"]}</span>
                      <h2>{loc["ex_h2"]}</h2>
                      <p class="lead">{loc["ex_lead"]}</p>
                      <div class="fmt-grid">{ex_fmts_html}</div>
                      <div class="feature-list">{ex_items_html}</div>
                    </div>
                  </div>
                </body></html>"""
                render_card(browser, tmp, f"export-{sfx}", export_html, out_dir / "03-export-pro.png")

                # 04 — BATCH OPEN URLS (DARK MODE)
                import_html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
                {BASE_CARD_CSS}
                body {{ background: linear-gradient(135deg, #0b1120 0%, #16203a 55%, #111827 100%); color: #f1f5f9; }}
                .layout {{ width: 100%; height: 100%; padding: 64px 92px; display: grid; grid-template-columns: 0.95fr 1.05fr; gap: 76px; align-items: center; position: relative; z-index: 2; }}
                .badge {{ background: rgba(99,102,241,.22); color: #c7d2fe; border: 1px solid rgba(165,180,252,.35); margin-bottom: 18px; }}
                h2 {{ font-size: 48px; font-weight: 820; line-height: 1.08; letter-spacing: -1.4px; margin-bottom: 18px; }}
                .lead {{ font-size: 20px; line-height: 1.5; color: #b8c7e0; }}
                .dot {{ background: #4f46e5; color: #fff; }}
                .feature-item {{ color: #cbd5e1; }}
                .feature-item strong {{ color: #fff; }}
                .shot-wrap {{ display: flex; justify-content: center; }}
                .shot-frame {{ width: 510px; }}
                </style></head><body>
                  <div class="orb" style="width:480px;height:480px;background:#4f46e5;top:-140px;right:-80px;opacity:.38;"></div>
                  <div class="orb" style="width:420px;height:420px;background:#0ea5e9;bottom:-140px;left:-100px;opacity:.3;"></div>
                  <div class="layout">
                    <div>
                      <span class="badge">{loc["im_badge"]}</span>
                      <h2>{loc["im_h2"]}</h2>
                      <p class="lead">{loc["im_lead"]}</p>
                      <div class="feature-list">{im_items_html}</div>
                    </div>
                    <div class="shot-wrap"><div class="shot-frame dark"><img src="{img_id}" alt="TabCopy PRO Open URLs Dark UI"></div></div>
                  </div>
                </body></html>"""
                render_card(browser, tmp, f"import-{sfx}", import_html, out_dir / "04-batch-open-urls.png")

            browser.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
