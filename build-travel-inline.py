#!/usr/bin/env python3
# 少年游：把 travel.html 的 CSS + 合并后的 JS 内联进 index.html
# 用法：先 bash build-travel.sh，再 python3 build-travel-inline.py
import io, json, re, os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
html = io.open(os.path.join(ROOT, 'travel.html'), encoding='utf-8').read()
js   = io.open(os.path.join(ROOT, 'travel-bundle.js'), encoding='utf-8').read()

m = re.search(r'<style>\n(.*?)\n</style>', html, re.S)
if not m: sys.exit('找不到 travel.html 的 <style>')
css = m.group(1)

body = ('<div class="phone" id="tvPhone"><div class="tv-boot"><div class="tb-mark"></div>'
        '<div class="tb-name">少年游</div><div class="tb-dots"><i></i><i></i><i></i></div></div></div>')

payload = json.dumps({'css': css, 'js': js, 'body': body}, ensure_ascii=False)
block = ('<!-- ===================== 少年游 · 内联资源（由 build-travel-inline.py 生成，勿手改） ===================== -->\n'
         '<script id="tv-inline-assets">window.__TV_ASSET=' + payload + ';</script>')

p = os.path.join(ROOT, 'index.html')
idx = io.open(p, encoding='utf-8').read()

old = re.search(r'<!-- =+ 少年游 · 内联资源.*?</script>', idx, re.S)
if old:
    idx = idx[:old.start()] + block + idx[old.end():]
else:
    anchor = '<!-- ===================== 旅行 App 入口与桥接 ===================== -->'
    if anchor not in idx: sys.exit('index.html 里找不到插入锚点')
    idx = idx.replace(anchor, block + '\n\n' + anchor, 1)

io.open(p, 'w', encoding='utf-8').write(idx)
print('inline ok: css %d B, js %d B' % (len(css), len(js)))
