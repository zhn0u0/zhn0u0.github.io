# Design World — Explore New Ideas

基于 Vite + React 的前端项目，并以博客形式收录了一块「Design World」全屏 Hero：
纯黑落地页 + 可拖拽旋转的 3D 玻璃立方体，巨大标题透过玻璃产生折射与六通道色散。
Hero 已组件化（`src/Hero.jsx`），Three.js 等依赖全部来自 npm 本地安装，**不依赖任何 CDN**。

个人文档板块（`#/learn`）收录《大屏全栈踩坑修复》：大屏可视化全栈开发中真实会踩的
17 个问题，每条按「问题现象 → 原因 → 修复方案」展开，附可直接落地的示例代码。

## 快速开始

```bash
# 安装依赖（含 three@0.169.0）
npm install

# 启动开发服务器
npm run dev
#   http://localhost:5173

# 生产构建 / 预览 / 代码检查
npm run build
npm run preview
npm run lint
```

## 页面

| 路径 | 说明 |
| ---- | ---- |
| `/` | 全屏「Design World」Hero（React 组件实时渲染，含品牌导航）+ 博客正文（概览 / 玻璃折射 / 交互 / 响应式等章节） |
| `#/learn` | 个人文档列表：《大屏全栈踩坑修复》，所有问题不分分类、单个列表平铺展示 |
| `#/learn/{id}` | 问题详情页：问题现象 / 原因 / 修复方案 + 示例代码 |

## Hero 实现要点

- 背景标题「Explore / New / Ideas」用 Canvas 2D 绘制为 `CanvasTexture`，经全屏 quad 铺入 WebGL，才能被玻璃采样折射；HTML 仅保留视觉隐藏 `<h1>`。
- 玻璃材质为自定义 `ShaderMaterial`：屏幕空间折射、6 通道 IOR（1.15–1.22）、16 次迭代滑移采样合成色散，叠加 Blinn-Phong 高光与菲涅尔边缘光。
- 渲染管线：背景 → `rtBack`；背景 + 背面 → `rtFront`；背景 + 正面 → 屏幕（HalfFloat 渲染目标）。
- 模型三级兜底：本地 `public/assets/hero-cube.glb` → 远程 GLB → 程序化 `RoundedBoxGeometry`，任何网络环境都能渲染出立方体；加载进度条实时显示百分比，单源 10s 无数据自动切换兜底。
- 交互：拖拽目标角旋转、指数插值平滑追踪、闲置 3s 后慢速漂移、箭头 ±90° 缓动旋转、圆点分页。
- 响应式：900px / 640px / 420px 三档断点，任何宽度无横向滚动。
- 工程化：依赖全部来自 npm（`three` / `three/examples/jsm/*` 由 Vite 打包）；Google Fonts 已注释，Poppins 不可用时回退系统无衬线字体；组件卸载时释放渲染循环、监听器与 GPU 资源。

## 项目结构

```
├── index.html                  # HTML 入口（Google Fonts 已注释，本地字体栈回退）
├── public/
│   └── assets/
│       └── hero-cube.glb       # 玻璃立方体模型（本地直载）
├── vite.config.js              # Vite 配置
├── eslint.config.js            # ESLint 配置
└── src/
    ├── main.jsx                # 应用入口
    ├── Hero.jsx                # Design World Hero 组件（WebGL 全部逻辑）
    ├── Hero.css                # Hero 样式（.hero 作用域）
    ├── App.jsx                 # 哈希路由：首页 / 个人文档列表 / 问题详情
    ├── App.css                 # 博客样式
    ├── Learn.jsx               # 个人文档列表页（大屏全栈踩坑修复）
    ├── LearnDetail.jsx         # 问题详情页（现象 / 原因 / 修复方案）
    ├── Learn.css               # 个人文档列表与详情样式（.learn 作用域）
    ├── learnDocs.js            # 问题数据对照表（DOC_LIST + DOC_DETAILS，写死）
    └── index.css               # 全局样式
```

## 技术栈

- [React 19](https://react.dev)
- [Vite 7](https://vite.dev)
- [Three.js r169](https://threejs.org)（npm 依赖，Vite 打包，无 CDN）
- Poppins（可选；缺失时回退系统无衬线字体）
- [ESLint 9](https://eslint.org)
