# 太阳系手势交互模型

一个基于 Vite、TypeScript、Three.js 和 MediaPipe Tasks Vision 的浏览器端太阳系 3D 交互项目。项目展示太阳与八大行星，支持鼠标、触控和笔记本摄像头手势控制。

## 功能列表

- 太阳、八大行星、轨道线、随机星空背景。
- 行星自转、公转、土星环、地球大气层、太阳光晕与脉动。
- 教学可视化比例：行星顺序正确，木星和土星明显更大，轨道逐级增大。
- 鼠标拖动旋转、滚轮缩放、点击行星聚焦。
- 手机触控拖动旋转、双指缩放。
- 手势控制由用户主动启用，不自动请求摄像头权限。
- 单手张掌移动旋转视角，双手距离变化缩放，食指指向并捏合选择行星，握拳返回全景。
- 右下角摄像头预览，可显示/隐藏。
- 行星信息卡展示名称、英文名、位置、类型和简介。
- 摄像头或 MediaPipe 加载失败时显示中文提示，并保留鼠标/触控完整操作。

## 技术栈

- Vite
- TypeScript strict mode
- Three.js
- MediaPipe Tasks Vision Hand Landmarker
- HTML5 getUserMedia
- CSS

## 安装步骤

```bash
npm install
```

如果当前环境没有 npm，也可以使用 pnpm：

```bash
pnpm install
```

## 启动命令

```bash
npm run dev
```

pnpm 环境：

```bash
pnpm dev
```

默认 Vite 地址为：

```text
http://127.0.0.1:5174/
```

## 构建命令

```bash
npm run build
```

pnpm 环境：

```bash
pnpm build
```

单独运行类型检查：

```bash
npm run typecheck
```

运行手势分类测试：

```bash
npm test
```

## 摄像头权限说明

页面首次打开不会自动启用摄像头。点击右上角“启用手势控制”后，浏览器会请求摄像头权限。摄像头画面只在本机浏览器中用于 MediaPipe 手部关键点识别，不上传到服务器。

如果拒绝权限或浏览器不支持摄像头，页面会显示中文提示，鼠标和触控操作仍可完整使用。

MediaPipe wasm 和 Hand Landmarker 模型从官方 CDN 下载，下载后在浏览器本地执行识别；摄像头画面不会上传。

## 手势操作说明

- 张开手掌移动：控制太阳系视角旋转。
- 双手距离变大：镜头拉近。
- 双手距离变小：镜头拉远。
- 食指指向行星：显示虚拟光标并高亮行星。
- 食指指向时捏合：选中行星并平滑聚焦。
- 握拳持续约 0.6 秒：返回太阳系全景。

## 鼠标和触控备用操作

- 鼠标左键拖动：旋转视角。
- 鼠标滚轮：缩放。
- 鼠标点击行星：聚焦行星并显示信息卡。
- “返回全景”按钮：退出行星聚焦模式。
- 手机单指拖动：旋转。
- 手机双指缩放：调整镜头距离。

## 项目目录说明

```text
src/
  main.ts                         应用入口、生命周期和事件连接
  style.css                       页面 HUD 和响应式样式
  solar-system/
    SolarSystem.ts                Three.js 场景、太阳、星空、轨道和行星管理
    planetData.ts                 八大行星统一配置
    createPlanet.ts               程序化行星材质、土星环、地球大气
    cameraController.ts           全景/聚焦镜头与阻尼运动
    interactionManager.ts         鼠标、触控、拾取和聚焦
  gestures/
    HandGestureController.ts      MediaPipe 摄像头与检测循环
    gestureClassifier.ts          手势分类逻辑
    gestureSmoothing.ts           手势平滑滤波
    types.ts                      手势类型定义
  ui/
    UIController.ts               HUD、信息卡、提示和虚拟光标
  utils/
    config.ts                     集中配置常量
    math.ts                       数学工具
    performance.ts                像素比、星空数量和 WebGL 检查
  tests/
    gestureClassifier.test.ts     手势分类基础测试
```

## 已知限制

- 行星纹理为程序化生成，不是 NASA 级真实纹理。
- 首次启用手势控制时需要联网下载 MediaPipe wasm 和 Hand Landmarker 模型。
- 手势识别依赖摄像头画面质量，逆光、低光或手部太远会降低稳定性。
- 双手缩放需要两只手都进入画面。
- 普通笔记本集显上会自动限制像素比和星空数量，但同时开启摄像头和 3D 渲染仍可能增加耗电。

## 后续可升级方向

1. 增加高质量本地行星纹理包和太阳耀斑 shader。
2. 加入轨道速度/比例切换面板，例如“教学比例”和“更接近真实比例”。
3. 增加行星标签避让、卫星系统和小行星带。
