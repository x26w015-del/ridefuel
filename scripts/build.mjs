/**
 * ビルド：src/ のコードから、外部ファイルに頼らない1ファイルの index.html をリポジトリ直下に作る。
 *   1. Tailwind CSS で src/styles.css から CSS を作る
 *   2. esbuild で src/main.tsx（React のコード）を1つの JS にまとめる
 *   3. CSS と JS を HTML の中に埋め込んで index.html に書き出す
 * GitHub Pages は main ブランチ直下の index.html をそのまま公開している。
 */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// 1. CSS（一時フォルダに書き出してから読み込む）
const cssFile = join(mkdtempSync(join(tmpdir(), "ridefuel-")), "app.css");
execFileSync("npx", ["@tailwindcss/cli", "-i", "src/styles.css", "-o", cssFile, "--minify"], {
  stdio: "inherit",
});
const css = readFileSync(cssFile, "utf8");

// 2. JS（古めの iPhone の Safari でも動くように safari15 向けに変換する）
const result = await build({
  entryPoints: ["src/main.tsx"],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: ["safari15", "chrome100"],
  jsx: "automatic",
  alias: { "@": "./src" },
  define: { "process.env.NODE_ENV": '"production"' },
});
const js = result.outputFiles[0].text;

// HTML の中に埋め込むので、</script> や </style> という文字列があると途中で終わってしまう。
// エスケープしておく
const safeJs = js.replace(/<\/script/gi, "<\\/script");
const safeCss = css.replace(/<\/style/gi, "<\\/style");

// 3. HTML
// 先頭の小さなスクリプトは、表示前に保存済みのテーマ（ライト/ダーク）を反映して、
// 一瞬白く光るのを防ぐ
const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#f5f7fa">
<script>try{var s=(JSON.parse(localStorage.getItem('rf.settings')||'{}').theme)||'light';document.documentElement.dataset.theme=s==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):s}catch(e){document.documentElement.dataset.theme='light'}</script>
<title>RideFuel ツーリング燃費ナビ</title>
<meta name="description" content="出発前に、給油なしで目的地に着けるかを判定。ルート沿いの実在ガソリンスタンドを選んで、出発地→スタンド→目的地をGoogleマップ/Appleマップに渡せるツール。">
<style>${safeCss}</style>
</head>
<body class="font-sans antialiased">
<div id="root"></div>
<script>${safeJs}</script>
</body>
</html>`;
writeFileSync("index.html", html);
console.log(`index.html ${(html.length / 1024).toFixed(0)}KB`);
