# 从备份重建注入了铸调 App 的主项目
base = open('index.html.bak-before-zt', encoding='utf-8').read()
css = open('zt_app.css', encoding='utf-8').read()
js = open('zt_app.js', encoding='utf-8').read()
s = base

# 1) 样式
s = s.replace('</head>', '<style id="zt-app-style">\n' + css + '\n</style>\n</head>', 1)

# 2) 容器
a1 = '<div id="bookstore-screen" class="screen"></div>'
assert a1 in s
s = s.replace(a1, a1 + '\n    <div id="zt-screen" class="screen"></div>', 1)

# 3) 换图列表
a2 = '"bookstore-screen": { name: "\\u4E66\\u57CE", url: "" },'
assert a2 in s
s = s.replace(a2, a2 + '\n    "zt-screen": { name: "\\u94F8\\u8C03", url: "" },', 1)

# 4) 默认图标线稿
a3 = '  appIconSvgs["life-screen"] ='
assert a3 in s
icon = '''  appIconSvgs["zt-screen"] = '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3.5h9.5L19 8v12.5H5z"/><path d="M14.2 3.5V8H19"/><path d="M8 12h8"/><path d="M8 15.2h5"/></svg>';
'''
s = s.replace(a3, icon + a3, 1)

# 5) 桌面第二页网格（书城/播客台 + 铸调）
a4 = "hwGrid('p2b', [['bookstore-screen', '书城'], ['podcast-screen', '播客台']], 'hw2g')"
assert a4 in s
s = s.replace(a4, "hwGrid('p2b', [['bookstore-screen', '书城'], ['podcast-screen', '播客台'], ['zt-screen', '\\u94F8\\u8C03', 'ZT']], 'hw2g')", 1)

# 6) 修 travel 桌宠/少年游图标搬迁死循环：已经在桌面就别再挪
a5 = "if(a.parentNode!==target) target.appendChild(a);"
assert a5 in s
s = s.replace(a5, "if(!a.isConnected) target.appendChild(a);", 1)

# 7) 切屏分派
a6 = 'if (targetId === "bookstore-screen") { try { renderBookstoreApp(); }'
assert a6 in s
s = s.replace(a6, 'if (targetId === "zt-screen") { try { window.renderZtApp && window.renderZtApp(); } catch (err) { showToast("\\u94F8\\u8C03\\u52A0\\u8F7D\\u5931\\u8D25\\uFF1A" + (err && err.message || err)); } }\n    ' + a6, 1)

# 8) 脚本
idx = s.rfind('</body>')
s = s[:idx] + '<script id="zt-app-js">\n' + js + '\n</script>\n' + s[idx:]

# 9) 版本
s = s.replace('APP_VERSION = "v6.48.0"', 'APP_VERSION = "v6.49.0"', 1)

open('index.html', 'w', encoding='utf-8').write(s)
print('built', len(s.encode('utf-8')), 'bytes')
