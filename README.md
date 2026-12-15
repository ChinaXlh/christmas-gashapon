# 2027 圣诞盲盒扭蛋机 · Christmas Gashapon

**简体中文** · [English](README.en.md) · [繁體中文](README.zh-TW.md)

写下属于 2026 年的三个关键词，转动金色旋钮，抽取一枚 3D 圣诞挂件和一张可以保存的新年运势签。无需 API 密钥即可体验完整流程。

[一分钟介绍视频与下载](https://github.com/ChinaXlh/christmas-gashapon/releases) · [项目与签文提示词](docs/prompts.md) · [可选 AI 配置](#可选的-ai-签文) · [MIT 许可证](LICENSE)

![雪村背景中的红金扭蛋机和关键词输入面板](docs/preview.jpg)

## 快速开始

使用 Node.js 22.13+ 或 24+，以及支持 WebGL 2 的浏览器。

```bash
git clone https://github.com/ChinaXlh/christmas-gashapon.git
cd christmas-gashapon
npm ci
npm run dev
```

打开终端打印的本地地址。首次加载时会初始化 Rapier WASM。没有配置 AI 时，关键词只在浏览器本地处理。

项目使用 React、TypeScript、Vite 和 Tailwind CSS。Three.js 和 React Three Fiber 负责实时渲染，Rapier 模拟胶囊碰撞，Framer Motion 和 Web Audio API 负责界面动画和音效。

## 目录

```text
public/                  雪村背景、冬青装饰
src/
  main.tsx               React 入口和本地中文字体
  App.tsx                交互流程与场景加载
  styles.css             Tailwind 和自适应样式
  components/Panels.tsx  关键词表单、快捷标签、运势签
  scene/
    Stage.tsx            灯光、相机、飘雪、开盒粒子
    Machine.tsx          玻璃罩、机身、旋钮、出蛋口
    Parts.tsx            共享几何体、材质和接触阴影
    Physics.tsx          Rapier 容器、碰撞和出蛋
    Ornaments.tsx        四款圣诞挂件
  lib/
    audio.ts             Web Audio 音效
    fortune.ts           签文请求、内容校验与本地降级
    save.ts              签文和实时挂件导出为 PNG
api/fortune.ts           Vercel 函数和本地 OpenAI 兼容服务代理
tests/fortune.test.mjs   本地签文、接口格式和容错测试
vite.config.ts           React、Tailwind、服务端路由
.env.example             可选 AI 配置样例
```

## 玩法

1. 输入三个关键词，每个最多 12 个字符。点击标签填入，再次点击可取消。拖动机器可以改变观察角度。
2. 点击「扭一下」或金色旋钮。19 颗胶囊受随机冲量翻动。1.5 秒后从罩内移除对应配色的胶囊，在出蛋口生成同色刚体，由 Rapier 模拟落地和滚动。
3. 点击胶囊或「打开胶囊」。随机获得星光圣诞树、围巾小雪人、红金礼物盒、金色圣诞星中的一款。选择「保存签文卡片」下载 1080 × 1500 PNG，或「再扭一次」重置。
4. 右上角可切换音效、查看说明。系统开启减少动态效果时，飘雪、开盒粒子与挂件自转会减少或停止。

## 可选的 AI 签文

复制 .env.example 为 .env.local，填写 VITE_API_KEY、VITE_API_BASE_URL 和可选的 VITE_API_MODEL，再重启开发服务。地址填写到版本路径，服务会追加 /chat/completions。项目通过 Vite 的 envPrefix 设置隔离客户端环境变量，密钥仅由服务端读取。不要提交密钥。

```dotenv
VITE_API_KEY=
VITE_API_BASE_URL=https://api.openai.com/v1
VITE_API_MODEL=gpt-4o-mini
```

启用后向同源 POST /api/fortune 提交三个关键词，服务端按 Chat Completions 格式转发。请求失败、超时、响应无法解析或字段无效时，自动生成本地签文。模型输出只作为文本显示。

开发服务和本地预览自带代理。修改配置后需重新构建预览版本。纯静态托管 dist 可以使用本地签文。

## 部署到 Vercel

在 Vercel 导入仓库，选择根目录和 Vite 框架，构建命令为 `npm run build`，产物目录为 `dist`。首次部署可将环境变量留空，浏览器会在本地生成签文。

如需在线签文，请先为公开接口设置访问频率限制和服务商消费限额，再在 Vercel 项目设置中添加上述三个环境变量，重新部署。Vercel 会将 `api/fortune.ts` 部署为同源函数。访客的关键词会发给所配置的模型服务。不要把本机的 .env 上传到仓库或作为静态文件发布。

## 检查和预览

```bash
npm run check
npm test
npm run build
npm run preview
```

测试使用 Node 内置测试框架和模拟响应，无需联网或真实密钥。构建时场景单独加载，Three.js 和 Rapier WASM 会使 3D 分包较大。所有模型均由代码建立，背景与冬青为本地图片，音效由浏览器实时合成。

## 许可与素材

项目以 [MIT 许可证](LICENSE) 开源。背景与冬青装饰由 ImageGen 生成。Noto Serif SC 通过 Fontsource 加载，遵循 SIL Open Font License 1.1。各第三方依赖遵循各自的许可证。

介绍视频采用网站的实际 3D 场景与本地示例签文，配有原创合成配乐和 MeloTTS 普通话合成旁白。
