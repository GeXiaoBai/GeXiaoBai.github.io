# 鸽小白 · 把折腾，写清楚。

基于原 Hexo 导出产物重建的**纯静态博客**：没有 Hexo、没有 Fluid 主题依赖、没有数据库，也没有任何构建步骤。上传仓库根目录内的文件即可运行。

视觉与 WHICE ROM 介绍页保持一致：米白纸感、柿橙强调色、墨色深底、大字号编辑排版与等宽字标注。

## 目录结构

| 路径 | 用途 |
| --- | --- |
| `index.html` | 新首页：Hero、精选笔记、WHICE ROM 项目介绍、个人信条 |
| `archives/index.html` | 全部笔记，可按 教程 / 记录 / 随笔 筛选 |
| `2025/12/29/.../index.html` | 四篇文章（保留原 URL） |
| `about/index.html` | 关于笔者 |
| `apps/index.html` | APP 发布，下载链接与提取码保持原样 |
| `links/index.html` | 友情链接 |
| `404.html` | 重新设计的 404 页（不再自动跳转首页） |
| `assets/blog.css` | 全站样式与响应式布局 |
| `assets/blog.js` | 导航、搜索、筛选、代码复制、目录高亮等交互 |
| `assets/search-index.js` | 纯静态站内搜索索引 |
| `assets/favicon.svg` | 新的 `G` 标记站点图标 |
| `img/` | 原有图片、头像与软件图标，全部保留 |
| `rom/` | 整合后的 WHICE ROM 介绍页（来自 `whice-rom-site`，已加入返回博客的入口） |
| `sitemap.xml` / `robots.txt` | 静态站点地图与抓取规则 |
| `CNAME` | 原自定义域名 `gexiaobai.top`，保持不变 |

## 这次做了什么

- **Hexo → 纯静态**：移除 Hexo 生成器痕迹、Fluid 主题脚本、远程 Bootstrap / jQuery / 图标字体 / NProgress / Typed.js 等依赖；图标全部改为内联 SVG，字体采用系统字体。
- **彻底去除留言板与评论**：
  - 删除 `guestbook/` 页面及所有导航入口；
  - 删除文章底部与留言板中的 Gitalk 脚本、样式与凭据；
  - 删除旧 `js/leancloud.js` 等无用统计脚本；
  - 文章末尾原「有问题可以在评论区找我」已改为引导至「关于」页。
- **整合 ROM 介绍页**：完整复制到 `rom/`，保留当前 ROM 页的脚本与样式（包括最新 logo 资源），并在桌面导航、移动菜单、页脚加入「博客首页」返回链接。博客的桌面导航、移动菜单、首页 ROM 板块也都可以进入 `rom/`。
- **统一视觉**：所有页面重新排版，教程采用宽正文 + 右侧目录（移动端为折叠目录），代码块改为深色工具卡片并带复制按钮，提示语统一为提示 / 注意 / 谨慎 / 说明 / 推荐样式的 Callout。
- **优化旧教程**：
  - Cloudflare 教程重新整理为五个清晰步骤，保留全部 11 张原始截图，并改为正常图片加载；
  - PySpider 教程保留全部原文、22 处表格/代码块与所有外部链接，只做结构化排版与 Callout 转换；
  - 图片去掉旧懒加载占位 `loading.gif`，正文图片全部补齐 `alt`、宽高与懒加载属性。
- **保留原内容资产**：四篇文章原 URL 不变，APK 下载链接、提取码、开源地址、友链、QQ、GitHub 等原样保留。
- **清理旧产物**：`css/`、`js/`、`custom/`、`xml/`、`local-search.xml` 已删除；`archives/2025/`、`categories/`、`tags/` 保留为跳转到 `/archives/` 的轻量静态重定向页。`guestbook/` 不设重定向，彻底移除。

## 如何修改内容

所有页面都是可以直接编辑的 HTML。建议编辑前先备份整个文件夹（Git 历史也保留了原 Hexo 版本）。

### 修改一篇文章

打开对应 `2025/12/29/.../index.html`，正文在：

```html
<div class="prose">
  ...正文...
</div>
```

常用正文写法：

```html
<h2 id="section-id">小节标题</h2>
<p>正文段落，<strong>重点</strong>，<a href="#">链接</a>。</p>

<div class="code-block">
  <div class="code-head"><span class="code-lang">BASH</span><button class="code-copy" type="button" aria-label="复制代码">复制</button></div>
  <pre><code class="language-bash">你的命令</code></pre>
</div>

<aside class="callout callout--tip">
  <span class="callout-title">提示 · TIP</span>
  <p>提示正文。</p>
</aside>
```

可用 Callout 变体：`callout--warning`、`callout--tip`、`callout--caution`、`callout--note`、`callout--recommend`。

### 新增一篇文章（不依赖 Hexo）

1. 复制任意文章文件夹并重命名日期与 slug，例如 `2025/12/29/my-new-post/index.html`。
2. 修改 `<title>`、`meta description`、`og:title`、`og:url`、`<link rel="canonical">`、Hero 里的分类/日期/标题、`article:published_time`、正文和目录链接。
3. 在 `index.html` 的 `.note-grid` 增加一张卡片（或复制现有 `.note-card` 修改文字与链接）。
4. 在 `archives/index.html` 的 `.archive-list` 增加一条 `.archive-item`；记得更新筛选按钮里的数字、`#archiveStatus` 初始数字和 `data-category`。
5. 在 `assets/search-index.js` 的数组里添加一条 `{ title, url, category, readTime, slug, excerpt }`，否则搜索不到新文章。
6. 可选：在 `sitemap.xml` 增加 `<url>`。

### 修改首页、关于页或软件页

- 首页卡片、按钮、数字直接改 `index.html`。
- 关于页资料、技能图标、社交链接改 `about/index.html`。
- 软件下载地址、提取码、平台标签改 `apps/index.html`。
- 全站颜色、圆角、字号在 `assets/blog.css` 顶部的 `:root` 变量中统一调整。
- 新增 CSS 类后如果浏览器缓存未更新，可以给 `assets/blog.css` 的引用加 `?v=2`。

### 更新 ROM 页

当前 `rom/` 是独立副本，不依赖外部的 `whice-rom-site` 文件夹。以后更新 ROM 页时，把新的 `index.html`、`styles.css`、`main.js`、`assets/` 覆盖过来，然后重新补上三处 `<a href="../">博客首页</a>`：

1. `.primary-nav` 内（桌面导航）
2. `.mobile-nav` 内（移动菜单）
3. `.footer-links` 内（页脚）

## 交互说明

- 站内搜索：点击右上角搜索按钮，或按 `/` 打开；支持标题、摘要、分类关键词；`↑` `↓` 选择，`Enter` 打开，`Esc` 关闭。
- 归档筛选：全部 / 教程 / 记录 / 随笔；支持鼠标与键盘方向键。
- 教程目录：桌面右侧吸顶，随滚动高亮当前小节；窄屏为正文上方的折叠目录。
- 代码复制：每个代码块右上角「复制」；复制成功显示「已复制」。
- 移动端菜单：支持遮罩点击、`Esc` 关闭与 Tab 焦点循环。
- 无障碍：跳过链接、`aria-expanded`、`aria-pressed`、`aria-live`、`dialog` 的焦点管理，以及 `prefers-reduced-motion` 适配。

## 部署与国内加速（Netlify + enhanced-FaaS-in-China）

项目已加入 `netlify.toml`：`publish = "."`，**不需要构建命令**，并附带基础安全响应头。它不会影响 GitHub Pages 的继续使用。

### 1. 部署到 Netlify

1. 先把本目录的改动提交并推送到 GitHub（Netlify 拉取的是 GitHub 上最新提交，本地未推送的改动它看不到）。
2. 登录 Netlify → **Add new site → Import an existing project → GitHub** → 选择 `GeXiaoBai/GeXiaoBai.github.io`。
3. **Build command 留空，Publish directory 填 `.`**，点击 Deploy。之后每次 `git push` 都会自动重新发布。
4. 先访问 Netlify 给出的 `<站点名>.netlify.app`，确认首页、`/archives/`、`/rom/` 和教程里的图片都能打开。
5. 进入 **Domain management → Add existing domain**，添加 `gexiaobai.top`（需要的话同时添加 `www.gexiaobai.top`）。先按 Netlify 提示使用官方解析，等 **HTTPS 证书签发成功**后，再做下一步优选 CNAME。

### 2. 使用 [enhanced-FaaS-in-China](https://github.com/xingpingcn/enhanced-FaaS-in-China) 优选 CNAME

该项目的原理：定时测试 Netlify 等平台的 IP，通过分线路 CNAME 把国内用户导到更稳定的节点。Netlify 站点对应的优选 CNAME 是：

```text
netlify-cname.xingpingcn.top
```

正确顺序是：

1. 域名先用 Netlify 官方解析，确认站点 HTTPS 正常、证书已签发。
2. 到**域名的权威 DNS** 把 CNAME 改为 `netlify-cname.xingpingcn.top`。
3. 清理浏览器/本地 DNS 缓存，并等待 DNS 生效。
4. 多处验证：部分省份/运营商可能仍走默认节点，这是正常现象。

**结合当前域名状态的特别说明（2026-12-25 查询）**

- `gexiaobai.top` 的权威 DNS 目前是 `dns1–4.p09.nsone.net`，即 **Netlify DNS**；根域 `A` 记录目前仍指向 GitHub Pages 的 `185.199.111.153`，`www.gexiaobai.top` 尚未配置。
- 裸域（`gexiaobai.top`）按 [Netlify 官方说明](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/) 不支持普通 CNAME，需要 ALIAS / ANAME / CNAME 展平或 A 记录。Netlify DNS 的根域通常由 `NETLIFY` 记录接管，不能直接填写自定义 CNAME。
- **方案 A（继续用 Netlify DNS）**：把主域名改为 `www.gexiaobai.top`，给 `www` 添加 CNAME 指向 `netlify-cname.xingpingcn.top`，`gexiaobai.top` 通过 Netlify 跳转到 `www`。这样仍有一个较快的入口域名，但规范域名变成了 `www.`，需要同步修改站内 canonical、`og:url`、sitemap 中的域名。
- **方案 B（保留裸域为主域名，推荐长期使用）**：把权威 DNS 迁移到支持根域 CNAME 展平/ALIAS 的服务商（例如华为云 DNS——项目作者配置优选 CNAME 时也在用华为云 DNS；或其它支持 ALIAS 的服务商），再给根域添加指向 `netlify-cname.xingpingcn.top` 的 CNAME/展平记录。迁移 NS 时务必一并迁移原有 MX、TXT 等记录；若启用了 DNSSEC，先关闭 DS 记录；国内注册商可能要求 ICP 备案。
- **方案 C（不推荐）**：直接给根域添加 `Netlify.json` 里的优选 IP 作为 A 记录。能工作，但会失去项目按运营商/地区分流的效果，上游 IP 变化时还要手动更新。
- 不要继续在 Cloudflare 开橙色云代理后再套优选 CNAME：代理层会覆盖 DNS 查看工具看到的解析路线，项目 README 也提醒 Cloudflare 托管域名使用该项目 CNAME 可能出现 403。

**证书续期**

切换到 `netlify-cname.xingpingcn.top` 后，Netlify 的 Let's Encrypt 自动验证/续期可能失败（平台可能因此认为域名不再指向 Netlify）。可选做法：

- 续期前临时把 CNAME 切回 Netlify 官方地址，证书签发后再换回优选 CNAME；
- 或参考项目仓库的 [`netlify_cert`](https://github.com/xingpingcn/enhanced-FaaS-in-China/tree/main/netlify_cert) 目录，用 `acme.sh` 申请证书并通过脚本上传到 Netlify。

**测速注意**

用 [boce.com](https://www.boce.com/)、[cesu.net](https://www.cesu.net/) 或阿里云拨测等多个平台测速，记得带 `https://`。项目 README 提醒不要直接测 `netlify-cname.xingpingcn.top` 域名本身（大量测试可能被判定为异常流量），且各地区结果会随时段波动。

### 3. GitHub Pages 直接发布（不迁移到 Netlify时继续可用）

仓库原地址为 `https://github.com/GeXiaoBai/GeXiaoBai.github.io.git`，自定义域名为 `gexiaobai.top`，CNAME 未改。

- 在本目录执行 `git add -A`、`git commit -m "Rebuild static blog + add WHICE ROM"`、`git push` 即可；
- 或者用 GitHub 网页手动上传时，上传本目录里的所有文件和文件夹（不要上传 `.git/`）。`README.md`、`netlify.toml` 与 `.nojekyll` 可以一并上传，不影响页面。

> **网页上传特别注意**：GitHub 网页的 Add file → Upload files 只会新增或覆盖文件，不会删除仓库里已有的旧文件。若使用网页上传，请先在网页端删除旧的 `guestbook/`、`css/`、`js/`、`custom/`、`xml/` 以及根目录的 `local-search.xml`，否则旧留言板页面仍可能留在线上。使用 Git 客户端提交整个目录则删除会自动同步。最省事的方法是解压整站压缩包后，用 Git 一键提交整个目录。

上传后检查首页、`/archives/`、`/rom/` 以及任意一篇教程是否正常即可。如果已经把 DNS 切到 Netlify，再刷新 GitHub Pages 的解析并不会自动切回，需要在 DNS 改回 GitHub Pages 的 A/CNAME。本地预览可执行：

```powershell
cd "C:\Users\Administrator\Desktop\Android_Project\GeXiaoBai.github.io"
python -m http.server 8080
# 打开 http://localhost:8080
```

## 已验证

- 首页、4 篇教程、归档、软件、关于、友链、404、ROM 页共 11 个页面：1440 / 1024 / 768 / 390 / 360 / 320 宽度下无页面横向溢出、无图片加载失败、无控制台报错；
- 搜索、归档筛选、代码复制、目录高亮、移动菜单、焦点循环均通过自动化交互检查；
- 全站内部链接、图片引用与页内锚点无断链；无 Gitalk / 留言板 / Hexo 生成器残留；
- 外链与下载地址保持原始发布信息。
