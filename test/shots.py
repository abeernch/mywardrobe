import sys,os,json
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8123/'; OUT='/tmp/shots'; os.makedirs(OUT,exist_ok=True)
def main(fn):
    with sync_playwright() as p:
        b=p.chromium.launch(); c=b.new_context(viewport={'width':412,'height':892},device_scale_factor=1.5,has_touch=True,is_mobile=True); g=c.new_page()
        errs=[]; g.on('console',lambda m:m.type in('error',) and errs.append(m.text)); g.on('pageerror',lambda e:errs.append('PAGE '+str(e)))
        g.goto(BASE+'?today=2026-12-26'); g.wait_for_selector('html[data-ready]')
        fn(g,lambda n:(g.wait_for_timeout(1500),g.screenshot(path=f'{OUT}/{n}.png'))); print('errors:',[e for e in errs if 'ERR_' not in e]); b.close()
