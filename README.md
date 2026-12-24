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

## 发布到 GitHub Pages

仓库原地址为 `https://github.com/GeXiaoBai/GeXiaoBai.github.io.git`，自定义域名为 `gexiaobai.top`，CNAME 未改。

任选其一：

- 在本目录执行 `git add -A`、`git commit -m "Rebuild static blog + add WHICE ROM"`、`git push`；
- 或者用 GitHub 网页手动上传时，上传本目录里的所有文件和文件夹（不要上传 `.git/`）。`README.md` 与 `.nojekyll` 可以一并上传，不影响页面。

> **网页上传特别注意**：GitHub 网页的 Add file → Upload files 只会新增或覆盖文件，不会删除仓库里已有的旧文件。若使用网页上传，请先在网页端删除旧的 `guestbook/`、`css/`、`js/`、`custom/`、`xml/` 以及根目录的 `local-search.xml`，否则旧留言板页面仍可能留在线上。使用 Git 客户端提交整个目录则删除会自动同步。最省事的方法是解压整站压缩包后，用 Git 一键提交整个目录。

上传后检查首页、`/archives/`、`/rom/` 以及任意一篇教程是否正常即可。本地预览可执行：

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
