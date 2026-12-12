# 图文操作手册

<!-- doc-language -->
[简体中文](README.md) · [English](README.en.md)
<!-- /doc-language -->

[返回项目首页](../README.md) · [打开在线编辑器](https://breezymomo.github.io/MomoTextureForge/)

截图中的金色编号框标出当前操作位置，图下“图中标记”说明编号含义；编号只用于当前图片。

从“快速上手”做出第一张贴图，再按需要查阅具体操作。截图来自当前编辑器的实际界面，演示数据独立于用户草稿；不同窗口大小会使按钮换行或参数区出现滚动条。

| 使用方式 | 先读这里 |
| --- | --- |
| 在网页中创作 | [快速上手](01-quick-start.md)，再按下表查参数与工作流程 |
| 拆解一段技能动画 | 从[碎晶或护盾示例](13-effect-presets.md#完整技能组合)进入[特效动画工作区](11-workspace-layout.md)，再调整[标记与关键帧](06-animation.md) |
| 检查特效交付 | 先看[叠加、粒子、拖尾与溶解](07-normal-and-material.md#6-特效测试工作区)，再查[循环与接缝](08-export.md#检查时间循环和空间接缝)和图集预算 |
| 让AI创作或读取作品 | [AI三步连接](10-ai-and-help.md)；已有项目ZIP可走[离线工具](../AI_AUTHORING_CLI.md) |
| 修改工具或扩展Shader | [开发入口](development.md)、[Shader职责规范](../skills/texture-forge-author/references/shader-architecture.md)、[MCP能力](mcp-capabilities.md) |

![编辑器总览](images/workspace.png)

> 图中标记：1 管理图库；2 选择节点；3 切换贴图类型；4 编辑选中节点。

## 按操作查找

| 想做什么 | 图文教程 |
| --- | --- |
| 从空画布开始、认识界面、保存项目 | [01 · 快速上手](01-quick-start.md) |
| 搜索图形、添加到画布、试编辑、备份资源 | [02 · 图库与资源管理](02-graphics-library.md) |
| 上传图片、去背景、提取颜色、居中、转 SVG | [03 · 图片与 SVG](03-images-and-svg.md) |
| 自己写公式、输入生成器 JSON、调火焰与烟雾 | [04 · 公式与生成器](04-formulas-and-generators.md) |
| 选中/组合节点、变换、重复排列、混合与滤镜 | [05 · 画布、排列与合成](05-canvas-and-compositing.md) |
| 搜索后处理、对照效果、调整顺序与保留设置 | [节点后处理](05-canvas-and-compositing.md#节点后处理与执行顺序) |
| 把参数固定到节点树，设置全部节点适用 | [节点快捷操作](05-canvas-and-compositing.md#把常用设置固定到节点树) |
| 制作折叠线束、折光薄膜和粒子细丝拖尾贴图 | [飘带与拖尾纹理](05-canvas-and-compositing.md#飘带与拖尾纹理) |
| 多选统一改色、改大小、对齐和等距分布 | [批量编辑](05-canvas-and-compositing.md#多选后批量修改对齐与等距分布) |
| 在深浅背景上对比透明、相加，检查动画消散 | [特效预览](05-canvas-and-compositing.md#6-在背景上检查特效混合) |
| 录制关键帧、编辑曲线、设置时间与循环 | [06 · 动画与时间轴](06-animation.md) |
| 完整技能、可替换点阵、波形环纹和极光帘 | [13 · 技能、环纹与光帘预设](13-effect-presets.md) |
| 理解Shader分类、导出实时图形与手绘后处理 | [14 · Shader分类与Unity导出](14-shader-reference.md) |
| 图片转法线、查看高度、检查三维材质 | [07 · 法线与三维预览](07-normal-and-material.md) |
| 导出 PNG、EXR、序列帧、图集、PSD、SVG | [08 · 导出与交付](08-export.md) |
| 订阅远程图形库、维护与发布自己的图库 | [09 · 远程图库与管理器](09-remote-libraries.md) |
| 安装/更新Skill、连接MCP、提供目录或离线作品 | [10 · AI 协作与帮助](10-ai-and-help.md) |
| 拖动停靠、悬浮与保存布局、设置主题和密度 | [11 · 自定义面板布局](11-workspace-layout.md) |
| 设置语言优先级、为参数和选项配置多语言别名 | [12 · 语言与参数别名](12-language-and-aliases.md) |
| 本地运行、离线构建、静态部署、维护截图 | [开发与部署](development.md) |
| 找不到图形、预览/导出不一致、存储与恢复问题 | [常见问题](faq.md) |

## 可打开的演示画布

下载 JSON 后，在编辑器 **文件 → 打开项目** 中选择文件。这些示例只使用内置图形。

- [召唤法阵](examples/summoning-circle.json)：组合、圆环、环形星光和旋转轨道。
- [呼吸星形起点](examples/animation-star.json)：用于跟随关键帧教程录制宽度变化，初始没有关键帧。
- [动态焦散材质](examples/water-caustics.json)：用于高度、法线和三维查看。
- [火焰序列](examples/fire-sequence.json)：用于生成器动画与图集导出。
- [折叠线束起点](examples/ribbon-trails.json)：宽画布中的透明拖尾纹理，可继续选择风格预设。

项目保存的是可继续编辑的结构与依赖；导出的图片是交付结果。两者不能互相代替。

## 支持项目

如果这个工具对你有帮助，欢迎自愿打赏，支持持续开发与维护。感谢你的支持！

**微信扫码赞赏**：使用微信扫描下方赞赏码。

<img src="images/wechat-appreciation.png" alt="微信扫码赞赏 Momo Texture Forge" width="280">
