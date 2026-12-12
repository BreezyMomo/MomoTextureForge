# Momo Texture Forge

<!-- doc-language -->
[简体中文](README.md) · [English](README.en.md)
<!-- /doc-language -->

在浏览器中制作图形、纹理和动态特效：组合节点、调整参数、创建公式或生成器，再导出图片、法线贴图和序列帧。编辑和渲染在浏览器中完成，也可构建为离线 HTML。

**[在线使用（GitHub Pages）](https://breezymomo.github.io/MomoTextureForge/) · [图文操作手册](docs/README.md) · [快速上手](docs/01-quick-start.md) · [常见问题](docs/faq.md)**

正式在线站点使用百度统计记录基础访问量及导出完成次数（按格式/通道区分，复制图片另计），页面浏览地址排除画布分享参数及 `sharecode`，不主动上报作品内容，不开启自动点击采集。离线版、本地开发及其他域名部署不加载统计代码；实现与维护见[开发文档](docs/development.md#正式站点访问统计)。

源码与文档：[GitHub 主仓库](https://github.com/BreezyMomo/MomoTextureForge) · [Gitee 国内镜像](https://gitee.com/BreezyMomo/MomoTextureForge)。访问 GitHub 不便时，可通过 Gitee 阅读教程或下载仓库；两边使用相同的提交历史。

![Momo Texture Forge 编辑器：召唤法阵、节点树与参数](docs/images/workspace.png)

> 图中标记：1 管理图库；2 选择节点；3 切换贴图类型；4 编辑选中节点。

## 试做一次命中特效

1. 在左侧图形库选 **全部**，清除分类和用途筛选，搜索 **碎晶**，打开 **冰霜新星 · 碎晶** 的示例副本。原画布可从 **文件 → 最近草稿** 找回。
2. 选 **布局 → 特效动画工作区**，把时间标尺切到 **帧**，展开 **节奏**，点 **命中** 跳到第 12 帧。在二维预览点 **记录 A**，选中“飞散冰晶”组合，在 **变换/排列** 中把数量从 13 改成 20，切换 A 和 B 对比。[查看工作区截图](docs/11-workspace-layout.md)
3. 展开右侧 **图集预检**，点 **生成动画缩略图**，逐格检查碎晶散开和消失的时机。示例按 30 FPS 采样 1.6 秒，保留结束帧，共 49 帧，正好排成 7 × 7。[检查叠加与粒子](docs/07-normal-and-material.md#6-特效测试工作区) · [导出图集与元数据](docs/08-export.md)

## 可以做什么

- **图形与纹理**：307 个内置图形、纹样、噪声与矢量资源，可加载自己的图片和 SVG。
- **自由创作**：输入 GLSL 公式或多步骤生成器 JSON，自定义参数、颜色和透明度，实时验证预览。
- **动态特效**：火焰、烟雾、闪电、火花、水纹、焦散和体积效果，支持内置时间运动与参数关键帧。
- **飘带贴图**：折叠线束、折光薄膜与粒子细丝，提供拖尾风格预设、形态演变和横向无缝。
- **组合设计**：节点分组、区域与 UV、网格/环形/随机、边框/轮廓、人字/编织、规则拼接与渐变/流场、混合与遮罩、渐变与节点后处理；支持效果搜索、原图/效果对照和拖动排序。
- **批量编辑**：多选保留图形（含颜色）、变换/排列、动画、合成页签，共有参数可统一修改；同一种图形支持专属参数批改，并提供对齐和等距分布。
- **材质检查**：颜色/高度/法线切换，二维贴图与球体、平面、立方体三维受光预览。
- **特效预览** 支持单张、叠加、粒子、拖尾和溶解测试。载入本地场景，对照透明与相加混合，模拟 HDR 和泛光。
- **自定义布局**：面板拖动停靠、拆分、合并标签、网页内悬浮，自动记住布局并可命名保存。
- **常用操作与外观**：参数模块可折叠、排序、固定到节点树或全部节点；曲线窗口可移动，支持主题、强调色、风格与密度设置。
- **交付与复用**：PNG、GIF 动画、EXR、逐帧 ZIP、图集、PSD、SVG 轮廓，项目/资源备份以及远程图库。
- **Shader 交付**：[Shader分类与Unity导出](docs/14-shader-reference.md)区分图形生成与图像后处理，提供已适配图形的实时Shader和统一手绘后处理包，包含实际参数、源码、输入与对比图，供创作Skill结合目标项目接入。

| 编辑特效生成器 | 检查法线与三维受光 |
| --- | --- |
| ![火焰生成器的参数与时间预览](docs/images/generator-parameters.png) | ![三维材质中的法线受光预览](docs/images/material-preview.png) |

## 第一次使用

1. 在左侧 **图形库** 窗口点 **管理**，搜索资源并点 **直接添加到画布**。
2. 图库自动关闭并选中新节点。同一批资源也显示在左侧图库，可直接点 **＋ 添加**；无需额外加入列表。
3. 选中节点，在右侧调整图形、变换/排列、动画和合成。
4. **文件 → 保存项目**保留可继续编辑的画布；**导出…**生成交付文件。

左侧图库与管理窗口共用同一批资源，画布节点是独立实例。保存资源更改会更新图库，已有实例保持原样。

顶栏 **组合示例** 按分类提供 57 个可编辑的完整效果与练习。点 **在画布中编辑** 后可逐层拆解，动态示例带有动画和导出设置：

- 技能与光效：星核、刀光拖尾、命中爆闪、冲击环、能量旋涡、雷电、冰霜新星、火焰爆炸、护盾、点阵、流动环纹与光帘。详见[技能、环纹与光帘预设](docs/13-effect-presets.md)。
- 组合与排列：召唤法阵、花瓣与星光、蜂巢、手绘样式、边框灯带、轮廓光点、人字/篮式编织、流场、接口拼接与边界处理。
- 底纹与素材：可平铺的格纹、菱砖、斜纹和点阵，以及酸液飞溅、庆典彩带等素材。

节点后处理通过 **当前效果栈 + 搜索分类添加** 组织，可预览原图/效果、拖动排序、停用或移出并保留设置与关键帧。包括[创意风格](docs/05-canvas-and-compositing.md#创意风格后处理)、[噪声扭曲](docs/05-canvas-and-compositing.md#噪声扭曲)以及[溶解、冲击波与液态融合](docs/05-canvas-and-compositing.md#溶解冲击波与液态融合)。网页后处理与Unity导出范围分别说明，不将示例可播放视为引擎已支持。

想先体验效果，可下载[召唤法阵演示画布](docs/examples/summoning-circle.json)，在 **文件 → 打开项目** 中打开。详细步骤与更多示例见[快速上手](docs/01-quick-start.md)。

## 图文教程

每篇包含带编号标记的实际界面截图、操作入口、步骤、观察点与保存/导出说明。帮助菜单中的“详细说明 ↗”可直接打开本页。

| 操作 | 文档 |
| --- | --- |
| 认识界面、添加第一张图、保存项目 | [快速上手](docs/01-quick-start.md) |
| 搜索、试编辑、加入画布、分享资源 | [图库与资源管理](docs/02-graphics-library.md) |
| 上传、去背景、提取颜色、居中、转 SVG | [图片与 SVG](docs/03-images-and-svg.md) |
| 创建公式、自定义生成器、调整火焰烟气 | [公式与生成器](docs/04-formulas-and-generators.md) |
| 选择/分组、变换、排列、混合、遮罩和滤镜 | [画布、排列与合成](docs/05-canvas-and-compositing.md) |
| 录制关键帧、曲线、局部时间和循环 | [动画与时间轴](docs/06-animation.md) |
| 图片转法线、灰度高度、三维受光 | [法线与三维预览](docs/07-normal-and-material.md) |
| PNG、GIF 动画、EXR、动态序列、图集、PSD 和 SVG | [导出与交付](docs/08-export.md) |
| 订阅、免编译搭建 GitHub Pages 图库、维护与发布 | [远程图库与管理器](docs/09-remote-libraries.md) |
| 下载 Skill、提供图库目录、导入 AI 结果 | [AI 协作与帮助](docs/10-ai-and-help.md) |
| 拖动、拆分、悬浮面板，保存自己的工作布局 | [自定义面板布局](docs/11-workspace-layout.md) |
| 切换界面语言、参数变量与多语言别名 | [语言与参数别名](docs/12-language-and-aliases.md) |
| 调整碎晶节奏、拖动护盾受击点、替换点阵单元 | [技能、环纹与光帘预设](docs/13-effect-presets.md) |
| 区分图形生成与后处理，交付Unity Shader | [Shader分类与Unity导出](docs/14-shader-reference.md) |

更多：[手册总目录](docs/README.md) · [常见问题](docs/faq.md) · [开发与部署](docs/development.md)。

## 本地运行与离线版

开发环境需要 Node.js 22+，浏览器需支持 WebGL2，推荐桌面 Chrome / Edge。

```sh
npm ci
npm start
```

打开 `http://127.0.0.1:8787/`，Windows 也可双击 `start.bat`。指定端口使用 `npm start -- --port 8799`。

```sh
npm run build:standalone  # dist/MomoTextureForge.html 与离线 ZIP
npm run build:pages       # 生成可部署的 site/ 多文件静态网站
```

GitHub Pages 由 GitHub Actions 在推送 `main` 后自动检查、构建，并将完整 `site/` 目录（包含首页及 `assets/`）作为部署产物上传，无需后端服务。`site/` 与 `dist/` 均被 Git 忽略，构建产物不提交回仓库。在线版按需加载 Skill、图库图片和导出 Worker；下载离线使用时请选择 `dist/MomoTextureForge.html`，不要单独保存在线首页。

使用构建好的离线 HTML 无需 Node.js。草稿、偏好和文件夹授权按浏览器与访问地址分别保存；个人资源来自绑定的本地图库，重新选择同一文件夹即可读取。请保存项目，并备份图库文件夹或资源包。

测试、Skill 更新、截图重拍和 GitHub Pages 部署见[开发文档](docs/development.md)。

## 与 AI 协作

顶部 **AI 工具** 在同一面板依次提供Skill安装、服务启动说明和MCP配置。创作Skill用于实际创作与连接，效果指导Skill用于操作讲解。选择目标Agent与Skill后，点 **选择目录并安装…** 授权目录；每行也可下载ZIP。再次选原目录安装会按内容更新并备份变化文件，之后需让客户端重新加载Skill。详见[安装与更新](skills/texture-forge-author/references/installation.md)。

创作 Skill 还包含离线项目工具。AI无需打开网站即可搭建节点树、组合、遮罩、排列、后处理与动画，并打包全部依赖交付原生项目ZIP；用户通过 **文件 → 打开项目**继续编辑，保存后也能交回AI继续修改。详见[离线项目流程](skills/texture-forge-author/references/offline-projects.md)。

首次连接按 **安装 Skill → 让 AI 启动 MCP → 配置 MCP** 完成。将启动说明发给AI，由AI准备环境、依赖与本机服务并验证，再连接当前页面、配置客户端。网页和AI都连接本机服务，静态网页也使用这一路径。AI按用户请求读取或原子编辑作品，支持版本校验和撤销，完成后重新捕获与渲染验证；详见[连接与工具参数](skills/texture-forge-author/references/live-editor.md)和[当前MCP能力](docs/mcp-capabilities.md)。仅需推荐图形时，在 **其他工具：导出图形目录** 导出图库目录，不必共享画布。

[操作教程](docs/10-ai-and-help.md) · [命令行创作与验证](AI_AUTHORING_CLI.md) · [生成器格式](skills/texture-forge-author/references/generator-guide.md)

## 授权

Copyright (c) 2026 BreezyMomo and contributors。主程序采用 [GPL-3.0-only](LICENSE)；允许商用，分发修改版或构建产物时须按 GPL 提供对应源码并保留许可声明。

我们有权授权的原创创作产出及随产出交付的原创 Shader、导入器、运行组件和辅助脚本另授 [MIT](licenses/MIT.txt)，便于集成到商业项目。用户内容归相应权利人；第三方代码、模型、动作与素材继续遵守原许可。详见[产出授权](OUTPUT-LICENSE.md)。编辑器、完整离线编辑器 HTML、CLI 与 MCP 服务属于 GPL 程序。

## 深入资料与反馈

[开发入口与验证](docs/development.md) · [Shader扩展规范](skills/texture-forge-author/references/shader-architecture.md) · [图形定义](PATTERN_DEFINITIONS.md) · [本地图形库](LOCAL_GRAPHICS_LIBRARY.md) · [资源包格式](RESOURCE-PACK.md) · [远程图库技术说明](REMOTE_LIBRARIES.md)

**帮助 → GitHub 仓库 ↗**可查看源码与反馈问题；访问不便时，可通过 **Gitee 仓库 ↗**打开国内镜像阅读文档与下载仓库。提交问题时提供复现步骤、浏览器、截图以及可分享的最小项目。

公共 GLSL 保留其署名和许可文本，PSD 编码器许可见 [PSD-LICENSES.txt](web/vendor/PSD-LICENSES.txt)，手绘后处理的Rough.js及依赖许可见 [ROUGH-LICENSES.txt](web/vendor/ROUGH-LICENSES.txt)。

## 加入交流群

欢迎加入 Momo Texture Forge QQ 群，交流贴图制作、分享作品与反馈建议！

**群号：1129955789** · **入群问题答案：制作贴图**

使用 QQ 扫描下方二维码，或搜索群号申请加入。

<img src="docs/images/qq-group.jpg" alt="Momo Texture Forge QQ 群二维码，群号 1129955789" width="280">

## 支持项目

如果 Momo Texture Forge 帮你节省了制作贴图的时间，欢迎自愿打赏，支持工具的持续开发与维护。感谢你的支持！

**微信扫码赞赏**：使用微信扫描下方赞赏码。

<img src="docs/images/wechat-appreciation.png" alt="微信扫码赞赏 Momo Texture Forge" width="280">

## 参考网站与项目

以下是开发过程中参考、调研或使用其公开算法的网站与项目：

| 网站 / 项目 | 参考内容 |
| --- | --- |
| [EasyCG TexForge](https://easycg-texforge.app.workbuddy.host/) | 早期工具设计与部分基础图形 |
| [NormalMap Online](https://cpetry.github.io/NormalMap-Online/) | 图片转法线、法线参数与三维材质预览 |
| [GameAnimation · 基础贴图生成](https://gameanimation.info/texture-create/) | 基础图形与贴图生成工具 |
| [Noise Creater · Voronoi Water Noise](https://noisecreater.com/noiseDetail/voronoiWaterNoise) | 噪声、水纹、动态纹理与序列导出功能调研 |
| [EffectTextureMaker](https://mebiusbox.github.io/contents/EffectTextureMaker/) | 火焰、闪电、烟雾等特效纹理生成与动态序列 |
| [pixy.js](https://github.com/mebiusbox/pixy.js) | 动态焦散核心 GLSL 算法来源，源码保留 MIT 署名与许可 |
| [Ashima WebGL Noise](https://github.com/ashima/webgl-noise) / [Stegu WebGL Noise](https://github.com/stegu/webgl-noise) | Simplex 噪声公共 GLSL 库来源，源码保留署名与许可 |
