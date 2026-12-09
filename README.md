# A Little Christmas for Kiki — React + Vite

由既有 V10 單檔 HTML 移植，保留原生 Three.js 場景，React 管理頁面與互動狀態。不需要後端。

## 開始開發

建議 Node.js 22 LTS（或符合 Vite 6 要求的 Node.js 版本）。

```bash
npm install
npm run dev
```

開啟終端機顯示的 Local 網址（通常是 http://localhost:5173）。手機與電腦連同一個 Wi-Fi，可使用 Vite 顯示的 Network 網址測試；若無法連線，檢查防火牆及區域網路限制。

```bash
npm run build
npm run preview
```

部署 Vercel 或 Netlify 時，使用 Vite preset、build command `npm run build`、output directory `dist`。不需要設定環境變數。正式分享請使用 HTTPS 網址，不要使用 iOS 檔案預覽。

## 目錄

- `src/config.js`：收件人、彩球文字、禮物、信件全文、照片網址與打字速度。
- `src/App.jsx`：開場、進度、提示視窗、最終動畫與信件的 React 狀態。
- `src/components/AmbientSnow.jsx`：全畫面 Canvas 飄雪。
- `src/components/Letter.jsx`：封蠟信封、逐字動畫、跳過動畫與照片淡入。
- `src/three/createChristmasScene.js`：Three.js 場景、鏡頭、燈光、垂耳兔、笑臉星星、禮物開箱、彩球已讀與粒子名字動畫。
- `src/three/music.js`：Web Audio 合成的原創鋼琴旋律。
- `src/styles.css`：視覺樣式與手機版版面。

## 個人化

編輯 `src/config.js` 的 `letterConfig.photoUrl` 為可直接載入的 HTTPS 圖片網址。也可以將照片放在 `public/kiki.jpg`，設定 `photoUrl: '/kiki.jpg'`（以網站根目錄部署為前提）。空字串代表不顯示照片。請注意公開部署的照片和信件不具有存取保護。

## 實作與驗證

依據 V10 移植，保留其互動設計；使用 React state / effect 與獨立 Three.js controller，不引入 React Three Fiber，以減少原有 3D 邏輯改動。觸控裝置使用 9,600 根松針、350 顆 3D 雪花、3,500 顆名字粒子及較低的 pixel ratio；桌面保留原設定。Three.js 由 npm 安裝，正式建置後不需從 CDN 載入 Three.js。仍需 WebGL 2 支援。

本環境 npm registry DNS 解析失敗，無法安裝套件或執行 Vite build 與瀏覽器渲染測試；請在本機安裝後驗證，尤其是 iPhone Safari。
# christmas_kiki
