# RideFuel — 出発前の給油チェック

出発前に「給油なしで目的地に着くか」を判定し、ルート沿いの実在ガソリンスタンドを選んで、
出発地 → 給油スタンド → 目的地 の3地点を Googleマップ / Appleマップ に渡すツールです。

- `index.html` 1ファイルで動きます（GitHub Pages で公開）
- 車両・残量・価格メモなどのデータは端末の localStorage にだけ保存されます
- ルート・スタンド：© OpenStreetMap contributors（Nominatim / OSRM / Overpass API）
