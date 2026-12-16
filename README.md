# RideFuel — 出発前の給油チェック

公開中のアプリ：**https://x26w015-del.github.io/ridefuel/**

バイク・クルマで出かける前に「今のガソリンで目的地まで着けるか」を判定し、足りなければルート沿いの実在するガソリンスタンドを選んで、**出発地 → 給油スタンド → 目的地** の3地点を Googleマップ / Appleマップ にそのまま渡すツールです。地図の表示とナビは外部の地図アプリに任せています。

## できること

1. **車両を選ぶ**：70車種のプリセット（検索・分類タブ）か、自分で燃費とタンク容量を登録
2. **残量を登録**：燃料計の目盛り（E〜F）に合わせて % で入力。走り方（峠道・街乗り・標準・高速）で燃費を補正
3. **出発地と目的地**：距離・時間・必要な燃料・燃料代を計算し、「給油なしで到着できます／ギリギリです／途中で給油が必要です」を判定
4. **給油スタンドを選ぶ**：ルート沿い2km以内の実在店舗を「おすすめ／安い順／寄りやすい順」で比較。価格は自分でメモできる
5. **地図アプリで開く**：Googleマップ（Apple 端末では Appleマップも）にルートを渡す

車両・残量・価格メモ・検索履歴・設定は、使っている端末のブラウザ（localStorage）にだけ保存されます。サーバーには何も送りません。

## フォルダの見方

```
index.html          ← 公開しているアプリ本体（npm run build で作られる。直接編集しない）
src/
  main.tsx          入口。App を画面に表示するだけ
  types.ts          車両・ルート・スタンドなど、データの形の定義
  styles.css        色（ライト/ダーク）・フォントなど見た目の共通設定
  components/       画面の部品（React）
    App.tsx           画面全体。hooks と lib をつないで部品に渡す
    home/             ホーム画面の部品：ヘッダー、車両と残量のカード、ルートと到着判定、下の地図ボタン
    stations/         給油スタンドの一覧とカード
    sheets/           開いて使う画面：残量登録、車両選択、自作車両の登録、行き先、価格入力
    settings/         設定画面
    ui/               共通の部品：ボタン、下から出るシート、確認ダイアログ、お知らせ、燃料ゲージ、アイコン
  hooks/            状態と保存（localStorage）
    useSettings.ts    設定（テーマ・APIキー・走り方・バイブ）
    useGarage.ts      車両と残量
    useRouteSearch.ts 出発地・目的地・ルート検索・検索履歴
    useStations.ts    スタンド検索の状態
    usePriceMemo.ts   価格メモ
    useStoredState.ts localStorage と連動する state（上の hooks が使う）
    useTheme.ts / useToast.ts  テーマの反映 / お知らせ
  lib/              計算や処理（画面とは関係ない純粋な処理）
    fuelPlan.ts       燃料の計算と「届くか」の判定 ★アプリの中心
    verdict.ts        到着判定の文言
    stationRanking.ts スタンドの評価（着いた時の残量・満タン金額・おすすめ順）
    routeSearch.ts    ルート検索の流れ（Google → OpenStreetMap → デモ）
    stationSearch.ts  スタンド検索の流れ（Google → OpenStreetMap）とルート上の位置の計算
    mapLinks.ts       Googleマップ / Appleマップ を開く URL
    geo.ts            距離・ルート上の位置・ポリラインの計算
    demoRoute.ts      通信できないとき用のデモルート
    その他            format（表示の整形）、storage、device（端末判定・現在地）、brands、haptics、
                      majorPlaces、vehicleSearch
  api/              外部 API との通信だけを書いたファイル
    nominatim.ts      地名 → 座標（OpenStreetMap）
    osrm.ts           車のルート（OpenStreetMap）
    overpass.ts       ガソリンスタンド（OpenStreetMap）
    googleRoutes.ts / googlePlaces.ts / googleApiKey.ts  Google（APIキーを設定したときだけ）
    http.ts           タイムアウト付きの取得
  data/             最初から入っているデータ
    vehicles.ts       車両プリセット70台
    demoRoutes.ts     デモルートと主要地名の座標 / routePaths.json：その道路の形
    courses.ts        定番ツーリングコース
    referencePrices.ts 参考価格（全国平均の目安）/ driveModes.ts：走り方の補正係数
scripts/build.mjs   1ファイルの index.html を作るビルドスクリプト
```

## 読む順番のコツ

1. **`src/types.ts`**：どんなデータを扱うかをつかむ
2. **`src/components/App.tsx`**：画面の全体像。どの hooks・lib・部品を使っているかが一覧できる
3. **`src/lib/fuelPlan.ts` → `verdict.ts` → `stationRanking.ts`**：アプリの中心の計算（届くか・判定の文言・スタンドの比較）
4. **`src/hooks/`**：データがどう保存・検索されるか
5. **`src/lib/routeSearch.ts`・`stationSearch.ts` → `src/api/`**：外部とどう通信しているか
6. 見た目を変えたいときは **`src/components/`** の該当する部品へ（色は `src/styles.css`）

各ファイルの先頭に「このファイルは何か」、各関数の上に「何をするか」を日本語で書いています。

## ビルドと公開

必要なもの：Node.js 20 以上

```bash
npm install        # 最初の1回だけ
npm run build      # src/ から index.html（1ファイル・約330KB）を作る
npm run preview    # http://localhost:3000 で確認
npm run check      # TypeScript の型チェック
npm run format     # Prettier でコードの形をそろえる（1行100文字目安）
```

**公開の仕組み**：GitHub Pages が `main` ブランチ直下の `index.html` をそのまま公開しています（Settings → Pages → Branch: `main` / `(root)`）。

更新するときは、`npm run build` で `index.html` を作り直し、ソースと一緒に `main` にコミット・プッシュするだけです。1〜2分で同じURLに反映されます（GitHub Actions は使っていません）。

`index.html` は CSS と JavaScript を中に埋め込んだ1ファイルなので、ファイル単体で開いても動きます。

## 使用技術

- React 19 + TypeScript
- Tailwind CSS v4（見た目）、lucide-react（アイコン）
- esbuild（JavaScript を1つにまとめる）
- Prettier（コードの整形）

## 外部 API と表記

APIキーなしで、OpenStreetMap の公開サービスを使っています。どれも無料の公開サーバーなので、利用規約に沿って控えめに使います（検索は操作したときだけ行います）。

| 用途 | サービス | ファイル |
|---|---|---|
| 地名 → 座標 | [Nominatim](https://nominatim.org/)（[利用規約](https://operations.osmfoundation.org/policies/nominatim/)） | `src/api/nominatim.ts` |
| 車のルート | [OSRM](https://project-osrm.org/) 公開デモサーバー | `src/api/osrm.ts` |
| ガソリンスタンド | [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API)（OSM Wiki 掲載の公開サーバーを順に試す） | `src/api/overpass.ts` |

データの表記：**© OpenStreetMap contributors**（[ODbL ライセンス](https://www.openstreetmap.org/copyright)）。アプリの設定画面にも表示しています。

設定画面で Google の APIキー（Routes API・Places API (New)）を入れると、ルートとスタンドの検索に Google を使います。キーはその端末の localStorage にだけ保存され、このリポジトリや `index.html` には入りません。**APIキーは絶対にコミットしないでください。**

価格が分からない店は、全国平均の目安（`src/data/referencePrices.ts`）で計算しています。
