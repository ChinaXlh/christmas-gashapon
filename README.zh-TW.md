# 2027 聖誕盲盒扭蛋機 · Christmas Gashapon

[简体中文](README.md) · [English](README.en.md) · **繁體中文**

寫下屬於 2026 年的三個關鍵字，轉動金色旋鈕，抽取一枚 3D 聖誕吊飾和一張可以儲存的新年運勢籤。無需 API 金鑰即可體驗完整流程。

[一分鐘介紹影片與下載](https://github.com/ChinaXlh/christmas-gashapon/releases) · [選用 AI 設定](#選用的-ai-籤文) · [MIT 授權條款](LICENSE)

![雪村背景中的紅金扭蛋機和關鍵字輸入面板](docs/preview.jpg)

> [!NOTE]
> 目前網頁介面為簡體中文，本文中的按鈕名稱以繁體中文標示。

## 快速開始

使用 Node.js 22.13+ 或 24+，以及支援 WebGL 2 的瀏覽器。

```bash
git clone https://github.com/ChinaXlh/christmas-gashapon.git
cd christmas-gashapon
npm ci
npm run dev
```

開啟終端機印出的本機網址。首次載入時會初始化 Rapier WASM。未設定 AI 時，關鍵字只在瀏覽器本機處理。

專案使用 React、TypeScript、Vite 和 Tailwind CSS。Three.js 和 React Three Fiber 負責即時渲染，Rapier 模擬膠囊碰撞，Framer Motion 和 Web Audio API 負責介面動畫和音效。

## 目錄

```text
public/                  雪村背景、冬青裝飾
src/
  main.tsx               React 進入點和本機中文字型
  App.tsx                互動流程與場景載入
  styles.css             Tailwind 和響應式樣式
  components/Panels.tsx  關鍵字表單、快捷標籤、運勢籤
  scene/
    Stage.tsx            燈光、相機、飄雪、開盒粒子
    Machine.tsx          玻璃罩、機身、旋鈕、出蛋口
    Parts.tsx            共用幾何體、材質和接觸陰影
    Physics.tsx          Rapier 容器、碰撞和出蛋
    Ornaments.tsx        四款聖誕吊飾
  lib/
    audio.ts             Web Audio 音效
    fortune.ts           籤文請求、內容驗證與本機降級
    save.ts              籤文和即時吊飾匯出為 PNG
api/fortune.ts           Vercel 函式和本機 OpenAI 相容服務代理
tests/fortune.test.mjs   本機籤文、介面格式和容錯測試
vite.config.ts           React、Tailwind、伺服器端路由
.env.example             選用 AI 設定範例
```

## 玩法

1. 輸入三個關鍵字，每個最多 12 個字元。點擊標籤填入，再次點擊可取消。拖曳機器可以改變觀察角度。
2. 點擊「扭一下」或金色旋鈕。19 顆膠囊受隨機衝量翻動。1.5 秒後從罩內移除對應配色的膠囊，在出蛋口產生同色剛體，由 Rapier 模擬落地和滾動。
3. 點擊膠囊或「打開膠囊」。隨機獲得星光聖誕樹、圍巾小雪人、紅金禮物盒、金色聖誕星其中一款。選擇「儲存籤文卡片」下載 1080 × 1500 PNG，或「再扭一次」重設。
4. 右上角可切換音效、查看說明。系統開啟減少動態效果時，飄雪、開盒粒子與吊飾自轉會減少或停止。

## 選用的 AI 籤文

複製 .env.example 為 .env.local，填寫 VITE_API_KEY、VITE_API_BASE_URL 和選填的 VITE_API_MODEL，再重新啟動開發伺服器。網址填寫到版本路徑，服務會附加 /chat/completions。專案透過 Vite 的 envPrefix 設定隔離用戶端環境變數，金鑰僅由伺服器端讀取。請勿提交金鑰。

```dotenv
VITE_API_KEY=
VITE_API_BASE_URL=https://api.openai.com/v1
VITE_API_MODEL=gpt-4o-mini
```

啟用後向同源 POST /api/fortune 提交三個關鍵字，伺服器端依 Chat Completions 格式轉發。請求失敗、逾時、回應無法解析或欄位無效時，自動產生本機籤文。模型輸出僅作為文字顯示。

開發伺服器和本機預覽內建代理。修改設定後需重新建置預覽版本。純靜態託管 dist 可以使用本機籤文。

## 部署到 Vercel

在 Vercel 匯入儲存庫，選擇根目錄和 Vite 框架，建置指令為 `npm run build`，產出目錄為 `dist`。首次部署可將環境變數留空，瀏覽器會在本機產生籤文。

如需線上籤文，請先為公開介面設定存取頻率限制和服務商消費上限，再在 Vercel 專案設定中新增上述三個環境變數，重新部署。Vercel 會將 `api/fortune.ts` 部署為同源函式。訪客的關鍵字會傳送至所設定的模型服務。請勿把本機的 .env 上傳到儲存庫或作為靜態檔案發布。

## 檢查和預覽

```bash
npm run check
npm test
npm run build
npm run preview
```

測試使用 Node 內建測試框架和模擬回應，無需連網或真實金鑰。建置時場景單獨載入，Three.js 和 Rapier WASM 會使 3D 分包較大。所有模型均由程式碼建立，背景與冬青為本機圖片，音效由瀏覽器即時合成。

## 授權與素材

專案以 [MIT 授權條款](LICENSE) 開源。背景與冬青裝飾由 ImageGen 生成。Noto Serif SC 透過 Fontsource 載入，遵循 SIL Open Font License 1.1。各第三方相依套件遵循各自的授權條款。

介紹影片採用網站的實際 3D 場景與本機範例籤文，配有原創合成配樂和 MeloTTS 普通話合成旁白。
