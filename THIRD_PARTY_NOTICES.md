# 《超越界面：秩序与混沌》字版 · 第三方技术与版权
V2 原创的是展览的思想结构、手势编排、字模/几何/材质、显微光照、感知错觉、跨幕物质留印、声音和操作设计，不是下面的求解算法或引擎。全部静态运行资产随网页一并分发，没有第三方 CDN。

|作者 / 上游固定源|许可|实际留下什么、改了什么|
|---|---|---|
|[three.js authors，r180](https://github.com/mrdoob/three.js/tree/0af9729d0c143a86a1d725d6e2c3ad83301f3f34)，官方 examples 中 buffergeometry_custom_attributes_particles、physical_clearcoat、physical_transmission 与 webgl_camera|[MIT](licenses/three-MIT.txt)|Ⅰ 沿用 Points、BufferGeometry、自定义点尺寸/投影、点精灵采样；原创 ORDER 字模与折纸曲面，普通 alpha 取代 V1 加色。Ⅳ 采用相机透视矩阵的 WebGL 分支，原创 15 构件配准、表面题字及转动轨道。Ⅴ 保留 MeshPhysicalMaterial、FlakesTexture、真实透射和环境预滤；原创双变形场、形体、刻标与影棚。未分发示例模型、渲染照片、HDR 和字体。|
|[RoomEnvironment / Google model-viewer 上游 EnvironmentScene](https://github.com/google/model-viewer/blob/master/packages/model-viewer/src/three-components/EnvironmentScene.ts)，Copyright 2021 Google LLC|[Apache-2.0 上游全文](licenses/model-viewer-upstream-LICENSE.txt)，经 r180 MIT 模块使用|保留程序影棚并加遮光旗、软箱；不分发 model-viewer 运行时。|
|[Pavel Dobryakov · WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation/tree/a2d292931f19d9b3b9f564e23e6c32729d2121c3)，2017|[MIT](licenses/PavelDoGreat-WebGL-Fluid-Simulation.MIT.txt)|Ⅱ 保留原顶点与 splat、curl、vorticity、divergence、压力衰减/迭代、梯度扣除和平流 GLSL 核；适配 GLSL300/共享上下文。V2 以真实速度场偏移本机生成的 CHAOS 字模，用浓度梯度作油墨高光；输入动量参与后幕种子形成。不使用商店界面或原 GUI。|
|[Dongcheng Cang · reaction-diffusion](https://github.com/cangdongcheng/reaction-diffusion/tree/5c9f284eb09600fe82436e449d8d2fad2414c71e)，2026|[MIT](licenses/cangdongcheng-reaction-diffusion.MIT.txt)|Ⅲ 直接保留 SIM_FRAG 的双组分、九点拉普拉斯、Gray–Scott 反应与笔刷；本作新增初始种子布局、宿主双缓冲、浓度浮雕、组织字样、色谱与手势映射。另两份候选仅作研究。|
|[Iwan Kelaiah · WebGL Fractal Explorer](https://github.com/ikelaiah/webgl-fractal-explorer/tree/7e4bbe79c7785ff36fd37a61ca0e68f8a70da3c5)，2026|[MIT](licenses/fractal-explorer-MIT.txt)|Ⅵ 保留 Julia 二次轨道迭代/陷阱核，改为逐尺度蚀刻、原作印像、频带/种子/塑形控制。不是原浏览器控制台、曼德博海报或预渲染宇宙。|
|[gl-transitions contributors](https://github.com/gl-transitions/gl-transitions/tree/22326e3d2099a0ccdbeeebd091d151182c2e7669)，Eke Péter：CrossWarp；pschroen：DirectionalWarp|[MIT](licenses/gl-transitions-MIT.txt)|保留两段原片元函数；输入不是示例 JPEG，而是当前实绘的出场与入场纹理。Ⅴ 另留长边最多768的离场帧，供Ⅵ取样。|

V1 的 r122 Verlet 布带已退出本版正式六幕；旧版原实现及其 MIT 许可完整保存在 V1 封存中。本字版在本地托管下文列明的 OFL 字体子集。全部数字形体、纹理、声音均可在浏览器本地生成，不含外部人物、照片、商标、第三方音轨、示例模型或商业站资源。开发工具 esbuild (Evan Wallace / MIT)、Playwright、Chrome 与 FFmpeg 不作为网页运行依赖。参照来源仅作方法研究，不将浏览器可访问等同于素材授权。

## 字版新增 · 代码与字型
- [Codrops TextCharacterAnimations · 固定版](https://github.com/codrops/TextCharacterAnimations/tree/ac0fe97a4e4f786ef5d514d7030b6eb5855da05b)，[MIT 许可原文](licenses/TextCharacterAnimations.MIT.txt)。type-grid.js 直接摘取 Caustics 的六组波方向、波数、速度/偏相，斜率、二阶曲率、两步反推及雅可比聚光；将输入改为与真实求解速度有关、只作用于第二幕的本地印字。没有搬用作者的字体和示例素材。
- [Codrops RepetitiveTypography · 固定版](https://github.com/codrops/RepetitiveTypography/tree/9bd910cadc638ac3a855690600eecf485504b6e1)，[MIT 许可原文](licenses/Codrops-RepetitiveTypography-MIT.txt)。type-motion.js 保留原版奇偶字符出入、中心成对延迟、行错拍与 expo 节奏；60行压成4个尺度，改由场景已有时钟调度。没有打包 GSAP、原版字体、摄影或示例整页。
- 采用 [Adobe Source Han Serif](https://github.com/adobe-fonts/source-han-serif) 和 [Source Han Sans](https://github.com/adobe-fonts/source-han-sans) 简体字面、[Cormorant](https://github.com/CatharsisFonts/Cormorant) Medium 和 Medium Italic、[IBM Plex](https://github.com/IBM/plex) Mono Regular：均为 SIL Open Font License 1.1。保留版权、来源与许可；子集改为非保留名。固定提交、原文件位置和字节指纹见[字体来源清单](fonts/sources.json)。许可分别为[思源宋体](fonts/song-OFL.txt)、[思源黑体](fonts/sans-OFL.txt)、[Cormorant 两款](fonts/roman-OFL.txt)、[IBM Plex Mono](fonts/mono-OFL.txt)。字体不是本项目设计的；所有字体与网页同源。朱雀仿宋与 Space Grotesk 只在本地原型做实际比较，不随作品分发。
- Grid System、AnimatedGridLayout、SuperfluidLayout、TypographyMotion、ScrollBlurTypography、type-o 的完整工具或网站不进入发布包。具体研究与演示方式在本地 research 记录，造型、剧本与未列明的图像字体不能由某个储存库的代码许可自动授权。
## 历史纸质 FIELD INDEX（下述旧菜单动效现已退出运行版）
- [SuperfluidLayout / Codrops · 92dcc85](https://github.com/codrops/SuperfluidLayout/tree/92dcc855e21bc8b843a55f37ef82e1b6e9dc227e)：将 textReveal.js 的裁行、150%/15° 揭字、−150%/−5° 收字与 30ms 逐行错拍适配为 field-index.css；缩短时长，无需 GSAP。[MIT 许可原文](licenses/SuperfluidLayout.MIT.txt)。
- [InlineMenuLayout / Codrops · ccfb1d1](https://github.com/codrops/InlineMenuLayout/tree/ccfb1d128002efe53c83703aaa5fbb438036259f)：将 menuController.js 以选中位置为起点、每一行相距 10ms 的退场错拍改写为行距离和 CSS 延迟；不引入其图库、页面或字体。[MIT 许可原文](licenses/InlineMenuLayout.MIT.txt)。
- [FullscreenOverlayStyles](https://github.com/codrops/FullscreenOverlayStyles/tree/c8ec821c031a2de83a66909077b2c34b7f76f80a) 与 [MultiboxMenu](https://github.com/codrops/MultiboxMenu/tree/e4c5f887f2df0f7cf6c8534891a451e9258f7a71) 仅用于观察遮幅、退场和层次，未复制代码或素材，两者不是整仓 MIT。
- 六幅 WebP 为本作六个既有实时场景的画布截帧（底层第三方技术见前表），不是第三方演示截图。目录编排、中文导览、图版构图、入口复位及触屏预览逻辑为本次 AI 辅助设计与实现；不加载外站图像、字体或统计服务。

## 旧版 FIELD ORBIT 空间展架（8586c9d；非现行图谱）
- [Codrops / 3DCarousel @ b18acdc](https://github.com/codrops/3DCarousel/tree/b18acdc8900f46302bf1601ace47eee87f418e1c) · [MIT 原声明](licenses/Codrops-3DCarousel-MIT.txt)：环面 rotateY/translateZ 的排列、反倾、速度推开与 120/14 弹簧；改为六件本作实景图版、离散聚焦和一条动态取景。
- [Codrops / MagneticButtons @ b2ee8ac](https://github.com/codrops/MagneticButtons/tree/b2ee8ac9cd561e13198335cca5684fe1c31d543c) · [MIT 原声明](licenses/Codrops-MagneticButtons-MIT.txt)：保留 0.7 宽触发区、0.3 位移比例、0.1 插值和反向文字牵引，改为原创双椭圆轨仪。
- [Codrops / ExpandingRoundedMenu @ 9f8174a](https://github.com/codrops/ExpandingRoundedMenu/tree/9f8174aaca176a0e4b31e1330f9049b45fd02758) · [MIT 原声明](licenses/Codrops-ExpandingRoundedMenu-MIT.txt)：采用同一时间轴逆向开合、盖层 1.1→1.0 的压缩与分段缓动，不采用其整站圆角菜单。
- [Codrops / Theodore @ e7bfd13](https://github.com/codrops/Theodore/tree/e7bfd13c67e63aac864f812d0fa0f56a3eb7ee18) · [MIT 原声明](licenses/Codrops-Theodore-MIT.txt)：旋转原版 V/Q 二次曲线的遮幅方向，从轨仪向展场揭开；用单一进度支持中途反向。
- [Codrops / ImageTilesMenu @ ed861a8](https://github.com/codrops/ImageTilesMenu/tree/ed861a855e5efa6ba68eb3153b2692ce8a6ec9e8) · [MIT 原声明](licenses/Codrops-ImageTilesMenu-MIT.txt)：保留原 2×2 象限、200% 背景定位、图块重挂接和 750ms/20ms FLIP 时序；原生浏览器动画替代需另行授权的 GSAP/Flip，接本作真实场景加载。
- [3DLettersMenuHover / 60871b7](https://github.com/codrops/3DLettersMenuHover/tree/60871b7427885160b3ffe395a9f1db010f272a03) 原版 MIT，只运行研究，未分发其字体/图片、SplitText 或交互动效代码。上述各仓的 MIT 不替代其中单独依赖和媒体的授权。本次新增展谱不分发 GSAP、Flip、商业字体、上游摄影或示例整站。
- 六幅静帧与六段无声实景采样取自本作六幕，由本地浏览器取景。新现场的轨仪形、中文文案、六种观察动作、图像剪裁、焦点轨迹和实际场景接力为本次 AI 辅助编排，不将上游空间/动效算法称作全自研。

## 上一版：六节点观测图谱
本轮将委托方提供的概念图用于构图核对；没有将概念图或其裁剪作为网页图片、背景或贴图。六枚球形标记、近远弧线、轨道和换位路径由本地 SVG 与 JavaScript 实际计算，未引入新的第三方图、音视频、数学库或模型。场域与文字的版面重建、移动布点、界面串联和测试为 AI 辅助实现。实际实验的既有渲染引擎、着色器、字体许可见上文。
- 现行入口沿用磁吸比例和可逆曲面开合的代码，保留 [MagneticButtons](licenses/Codrops-MagneticButtons-MIT.txt)、[ExpandingRoundedMenu](licenses/Codrops-ExpandingRoundedMenu-MIT.txt)、[Theodore](licenses/Codrops-Theodore-MIT.txt) 三份 MIT 许可。右上关闭符号与中心径向入场为本轮改造。
- 上版的 3DCarousel 展板、ImageTilesMenu 四象限重组、六幅 WebP 和六支 MP4 已退出当前发布目录与交互链路；旧版记录和声明保留供溯源，不代表这些效果仍在运行。

## 现行：世界门户 / Optical Fields
- 六幕素材均取自本作正式实验的浏览器实录，不是网络图片、AI生成的场景图或六套并行实时实验。每个实验保留原采样；折射图版和离线光学电影是相同素材的派生品，不改变原有六幕及其素材的授权约束。
- [three.js r180 · SphereGeometry](https://github.com/mrdoob/three.js/blob/r180/src/geometries/SphereGeometry.js)：借用单位球顶点参数化、网格分段与三角形索引；对应原版 MIT 声明随网页保留为 `licenses/three-MIT.txt`。单球共享解码、采样、局部折射、材料和部件生命周期为此次适配，不声称物理光线追踪。
- [gl-transitions · 版本 22326e3](https://github.com/gl-transitions/gl-transitions/tree/22326e3d2099a0ccdbeeebd091d151182c2e7669)：穿越借鉴/移植 LensPush 五次运动曲线和 CircleOpen 柔边圆遮罩。原作者、MIT声明随 `licenses/gl-transitions-MIT.txt` 及实现保留。本作移动同一块动态表面，遮满后才交接真实实验；反向从当前实验帧回到轨道，不分发第三方面板、示例图片或播放器。
