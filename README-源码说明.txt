麻辣香锅鸡 · 完整源码 v6.49.0
=====================================================
线上：http://mxlxgj.cn    仓库：https://github.com/yuyu12400/mxl-gj
主版本：6.49.0    index.html 5,385,321 字节  md5 f5c4484192a14fec7009741b95058b0a
Service Worker 缓存版本：mxl-gj-shell-v218-zt

一、这是个什么项目
-----------------------------------------------------
单文件 PWA。主程序（HTML + CSS + JS）几乎全部内联在 index.html 一个文件里，
没有构建步骤也能直接跑。其余 .js 是各功能模块的源文件，由注入脚本合并进 index.html。

二、文件清单（本包只收真正跑在项目里的东西）
-----------------------------------------------------
index.html                 主项目成品，唯一需要部署的入口（已含全部模块）
sw.js                      Service Worker 壳层缓存；改完 index.html 必须 bump 版本号
manifest.json              PWA 安装信息
icon.svg / icon.png /
icon-192.png /
icon-maskable.png          App 图标
recover.html               数据恢复页（主项目里引用了，属正式功能）

assets/                    主视觉素材
  VFSong.woff2             项目衬线字体（254 字形子集）
  ZTJianSong.woff2         「铸调」字体，V の简宋，GB2312 全集 7542 字，5.83MB
  *.jpg                    咖啡 / 麻辣香锅 / 冒菜 / 抹茶 封面图与缩略图

travel.html                「少年游」独立页（主项目通过它进入）
travel-app.js /
travel-shell.js /
travel-setup.js /
travel-journey.js /
travel-scenes.js /
travel-journal.js          少年游各模块源码（index.html / travel.html 分别按名引用）
build-travel.sh /
build-travel-inline.py     少年游模块合并脚本

zt_app.css / zt_app.js     「铸调」文风协议 App 源码（已内联进 index.html）
build_zt.py                把上面两个注入 index.html 的重建脚本

三、没有打进来的东西（重要）
-----------------------------------------------------
以下文件仍躺在工作目录里，但不属于主项目，所以没收进包：

- house.html / house.css / house.js / house-assets/
  12 月 17 日做的「3D 小屋 · 房型模板系统」——一个独立的 3D 房型摆放试验页，
  带 39 个 glb 家具模型。**主项目 index.html 一处都没引用它，桌面也没有入口，
  线上 house-assets 还缺文件（catalog.json 404），打开是跑不起来的。**
  属于没接入的半成品遗留，不算本项目功能。

- travel-bundle.js          少年游模块的打包产物（源文件已在包内，这个是生成物）
- offline-packs.js / packs-module.js   早期离线素材包试验，index.html 未引用
- 备份/（172MB）、.git（102MB）、三十多个 index.html.bak-before-*、online*.html、
  lc*.html 等历史快照 —— 开发过程产物，需要时去 GitHub commit 历史里找

四、部署
-----------------------------------------------------
1) 把 index.html、sw.js、manifest.json、图标、assets/、travel.html 与 travel-*.js
   传到站点根目录（仓库 main 分支，Pages 自动发布）。
2) 改了 index.html 后把 sw.js 里 CACHE_NAME 换成新版本号（如 v219-zt），
   否则老用户会被旧缓存卡住。
3) 手机刷新：下拉或退出重进；顽固就清一次站点数据。

五、改「铸调」
-----------------------------------------------------
改 zt_app.css / zt_app.js 后：
  python3 build_zt.py
脚本从 index.html.bak-before-zt 读底稿，按九个锚点断言替换，重新生成 index.html。
本包未含该底稿；本地重建请先把当前 index.html 复制成 index.html.bak-before-zt，
或直接手改 index.html。

关键约束（这四个坑都踩过）：
1. 桌面第二页 p2b 网格必须排满 4 个图标（书城 / 播客台 / 铸调 / 少年游）。
   留空位会和少年游 travel injectIcon「找没排满的格子」的逻辑形成 ping-pong，
   变异观察器无限连锁 → 页面白屏打不开。
2. 少年游 injectIcon 必须是 if(!a.isConnected) target.appendChild(a)，
   不能 if(a.parentNode!==target)，否则同样死循环。
3. 主项目全局有 html,body,body *{font-family:var(--font-family)!important}，
   铸调要保住自己的字体，必须写 #zt-screen,#zt-screen *{font-family:var(--ztf)!important}。
4. #zt-screen 不要写 display:flex，id 优先级会压过 .screen{display:none}，
   会把铸调页常驻在首页上面。显隐交给 .screen / .screen.active。

六、功能地图
-----------------------------------------------------
桌面图标：记忆 / 论坛 / 拼多多 / 一起看 / 书城 / 播客台 / 铸调 / 少年游
底部：聊天 / 档案 / 设置

铸调（四版签）
  第一版 我的调    铸 / 重铸文风协议卡，整份可复制、可就地编辑，「思路」看模型怎么想
  第二版 模板      换模板结构出卡；自定义模板整份上传
  第三版 试笔      用该调写同题，新一版与上一版对照
  第四版 示例      选一张调 → 写一整篇完整文章，可换题材、可换调、可复制全文

铸调不内置任何预设文风：首次进入空态，所有调由用户自己铸。
文风 = 文字本身的组织方式（选词、句法、段落推进、节奏、语气），不定义人物性格；
一张调能写任何题材，悲调写甜文也是以它自己的方式写。
