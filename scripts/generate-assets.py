#!/usr/bin/env python3
"""
Render every brand image from one mark: a magnifying glass with a check.

    python3 scripts/generate-assets.py

Writes the PWA icons, favicons, logo and social preview into public/.
Needs Playwright (see README) and Pillow.
"""
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

PUBLIC = Path(__file__).resolve().parent.parent / "public"
PAGE, INK, RUST, QUIET = "#f5f3ed", "#222923", "#9a4a04", "#526052"
# lucide "search-check", the same icon the app header uses
MARK = ('<svg viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="2" stroke-linecap="round" '
        'stroke-linejoin="round" style="width:{w}"><path d="m8 11 2 2 4-4"/>'
        '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>')


def icon(scale: str) -> str:
    return (f'<body style="margin:0;height:100vh;display:grid;place-items:center;background:{PAGE}">'
            f'{MARK.format(c=RUST, w=scale)}</body>')


SOCIAL = f"""<body style="margin:0;box-sizing:border-box;height:100vh;padding:72px 80px;background:{PAGE};
color:{INK};display:flex;flex-direction:column;justify-content:space-between;font-family:Menlo,monospace">
<div style="display:flex;align-items:center;gap:20px;font-size:32px;font-weight:700">
{MARK.format(c=RUST, w="48px")}Spot The Fallacy</div>
<div style="font:60px/1.3 Georgia,serif">&ldquo;The coin landed on heads five times.
<span style="text-decoration:underline;text-decoration-color:{RUST};text-decoration-thickness:6px;
text-underline-offset:12px">It&rsquo;s due for tails.</span>&rdquo;</div>
<div style="font-size:30px;color:{QUIET}">What&rsquo;s wrong with this argument?</div></body>"""

TARGETS = [
    ("icons/pwa-192x192.png", 192, 192, icon("70%")),
    ("icons/pwa-512x512.png", 512, 512, icon("70%")),
    ("icons/pwa-maskable-512x512.png", 512, 512, icon("50%")),
    ("icons/apple-touch-icon.png", 180, 180, icon("66%")),
    ("images/logo.png", 512, 512, icon("70%")),
    ("favicon-32.png", 32, 32, icon("94%")),
    ("images/social-preview.png", 1200, 630, SOCIAL),
]

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for name, width, height, html in TARGETS:
        page = browser.new_page(viewport={"width": width, "height": height})
        page.set_content(html)
        page.screenshot(path=str(PUBLIC / name))
        page.close()
        print(name)
    browser.close()

Image.open(PUBLIC / "icons/pwa-192x192.png").save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("favicon.ico")
