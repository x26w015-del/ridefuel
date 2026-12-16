/**
 * ガソリンスタンドのブランド：名前からブランドを判定し、アイコンの色を決める。
 */

/** ブランドごとのアイコンの背景色 */
export const BRAND_COLOR: Record<string, string> = {
  ENEOS: "#ff6a00",
  apollostation: "#e6002d",
  コスモ石油: "#0070c9",
  キグナス: "#00a0e0",
  SOLATO: "#f5a300",
  "JA-SS": "#1aa34a",
  宇佐美: "#d6001c",
  昭和シェル: "#e8b100",
  ENEX: "#3b5bdb",
  その他: "#7a8796",
};

/** 店名やブランド名からブランドを判定する（旧ブランド名・英語表記もまとめる） */
export function detectBrand(name: string): string {
  const patterns: [RegExp, string][] = [
    [/ENEOS|エネオス|JX|Mobil|モービル|Esso|エッソ|General|ゼネラル/i, "ENEOS"],
    [/apollo|アポロ|出光|idemitsu/i, "apollostation"],
    [/Shell|シェル/i, "昭和シェル"],
    [/コスモ|cosmo/i, "コスモ石油"],
    [/キグナス|kygnus/i, "キグナス"],
    [/SOLATO|ソラト|太陽石油/i, "SOLATO"],
    [/JA-?SS|JA |ＪＡ|農協|全農/i, "JA-SS"],
    [/宇佐美|usami/i, "宇佐美"],
    [/伊藤忠|enex/i, "ENEX"],
  ];
  return patterns.find(([pattern]) => pattern.test(name))?.[1] ?? "その他";
}
