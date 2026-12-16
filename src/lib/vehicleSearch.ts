/**
 * 車両の絞り込み検索。全角/半角・カタカナ/ひらがなの違いを吸収して、部分一致で探す。
 */
import { CATEGORY_LABEL, MAKER_READING } from "@/data/vehicles";
import type { Vehicle } from "@/types";

/** 表記ゆれをそろえる：全角→半角、カタカナ→ひらがな、小文字化、記号・空白を除去 */
export function normalizeForSearch(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (katakana) => String.fromCharCode(katakana.charCodeAt(0) - 0x60))
    .replace(/ゔ/g, "ぶ")
    .replace(/[\s\-・:（）()]/g, "");
}

/** 検索語（空白区切りで複数可）をすべて含む車両だけを返す */
export function searchVehicles(vehicles: Vehicle[], query: string): Vehicle[] {
  const words = query.trim().split(/\s+/).map(normalizeForSearch).filter(Boolean);
  if (!words.length) return vehicles;
  return vehicles.filter((vehicle) => {
    // 車種名だけでなく、メーカーの読み・分類・燃料の種類でもヒットするようにする
    const searchableText = normalizeForSearch(
      [
        vehicle.name,
        vehicle.maker,
        vehicle.model,
        vehicle.alias,
        MAKER_READING[vehicle.maker ?? ""],
        vehicle.cat ? CATEGORY_LABEL[vehicle.cat] : "",
        vehicle.kind === "bike" ? "バイク" : "くるま 車 自動車",
        vehicle.fuel === "diesel"
          ? "軽油 ディーゼル"
          : vehicle.fuel === "premium"
            ? "ハイオク"
            : "レギュラー",
      ]
        .filter(Boolean)
        .join(" "),
    );
    return words.every((word) => searchableText.includes(word));
  });
}
