/**
 * アプリ全体の画面。上から「車両と残量」→「ルートと到着判定」→「給油スタンド」を並べ、
 * 画面下の「Googleマップでルートを開く」で外部の地図アプリに渡す。
 * データの保存や検索は hooks/、計算は lib/ にあり、
 * ここではそれらをつないで部品に渡すだけにしている。
 */
import { useEffect, useMemo, useState } from "react";
import { DRIVE_MODES } from "@/data/driveModes";
import { useGarage } from "@/hooks/useGarage";
import { usePriceMemo } from "@/hooks/usePriceMemo";
import { useRouteSearch } from "@/hooks/useRouteSearch";
import { useSettings } from "@/hooks/useSettings";
import { useStations } from "@/hooks/useStations";
import { useAppliedTheme } from "@/hooks/useTheme";
import { useToast } from "@/hooks/useToast";
import { isAppleDevice, supportsAppleMapsWaypoints } from "@/lib/device";
import { averageUnitPrice, planTrip, stationPrice } from "@/lib/fuelPlan";
import { vibrate } from "@/lib/haptics";
import { appleMapsUrl, googleMapsUrl } from "@/lib/mapLinks";
import { evaluateStations } from "@/lib/stationRanking";
import { buildVerdict } from "@/lib/verdict";
import { FUEL_LABEL, type Station } from "@/types";
import { HomeHeader } from "./home/HomeHeader";
import { MapLaunchBar } from "./home/MapLaunchBar";
import { RouteCard } from "./home/RouteCard";
import { VehicleFuelCard } from "./home/VehicleFuelCard";
import { SettingsScreen } from "./settings/SettingsScreen";
import { DestinationPicker } from "./sheets/DestinationPicker";
import { FuelLevelSheet } from "./sheets/FuelLevelSheet";
import { PriceKeypad } from "./sheets/PriceKeypad";
import { VehiclePicker } from "./sheets/VehiclePicker";
import { StationSection } from "./stations/StationSection";
import { Toast } from "./ui/Toast";

/** 今開いている全画面・シート（null ならホームだけ） */
type OpenPanel = null | "settings" | "destination" | "vehicle" | "fuel";

export default function App() {
  /* ---------- 設定・お知らせ ---------- */
  const { settings, updateSettings, loaded: settingsLoaded } = useSettings();
  const theme = useAppliedTheme(settings.theme);
  const toggleTheme = () => updateSettings({ theme: theme === "dark" ? "light" : "dark" });
  const { toast, showToast, hideToast } = useToast();
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const closePanel = () => setOpenPanel(null);

  /* ---------- 車両と残量 ---------- */
  const fuelFactor = DRIVE_MODES[settings.driveMode].factor;
  const garage = useGarage(fuelFactor);
  const { vehicle, effectiveVehicle, fuelLiters } = garage;
  // 初めて開いたときは、まず残量の登録シートを開く
  useEffect(() => {
    if (garage.isFirstVisit) setOpenPanel("fuel");
  }, [garage.isFirstVisit]);

  /* ---------- 給油スタンドの選択 ---------- */
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [departWithoutRefuel, setDepartWithoutRefuel] = useState(false);
  const [priceEditingStation, setPriceEditingStation] = useState<Station | null>(null);
  const { priceMemo, savePrice, deletePrice, hasPrice, clearAllPrices } = usePriceMemo();

  /* ---------- ルートとスタンドの検索 ---------- */
  const trip = useRouteSearch({
    settingsReady: settingsLoaded,
    onNewRoute: () => {
      setSelectedStation(null);
      setDepartWithoutRefuel(false);
    },
    onError: (message) => showToast({ text: message, tone: "warn" }, 4500),
  });
  const stations = useStations(trip.route, trip.currentPosition);

  /* ---------- 計算（燃料代の単価・各スタンドの評価・到着判定） ---------- */
  const stationList = stations.state.stations;
  // 価格が分かる店の平均。1軒も分からなければ参考価格
  const unitPrice = useMemo(
    () => averageUnitPrice(stationList, vehicle.fuel, priceMemo),
    [stationList, vehicle.fuel, priceMemo],
  );
  const evaluations = useMemo(
    () => evaluateStations(stationList, effectiveVehicle, fuelLiters, priceMemo, unitPrice),
    [stationList, effectiveVehicle, fuelLiters, priceMemo, unitPrice],
  );
  const plan = trip.route
    ? planTrip(effectiveVehicle, fuelLiters, trip.route.distanceKm, unitPrice)
    : null;
  const selectedEvaluation = selectedStation
    ? (evaluations.find((evaluation) => evaluation.station.id === selectedStation.id) ?? null)
    : null;
  const verdict =
    trip.route && plan
      ? buildVerdict({
          route: trip.route,
          plan,
          vehicle: effectiveVehicle,
          fuelLiters,
          unitPrice,
          selected: selectedEvaluation,
        })
      : null;
  const needsRefuel = plan?.reach === "must";

  /* ---------- 操作 ---------- */
  const selectStation = (station: Station) => {
    vibrate(15);
    setSelectedStation(station);
    setDepartWithoutRefuel(false);
  };
  const chooseNoRefuel = () => {
    setSelectedStation(null);
    setDepartWithoutRefuel(true);
  };

  /** 燃料が足りないのにスタンドを選んでいなければ、注意を出してスタンド一覧へスクロールする */
  const checkRefuelPlan = () => {
    vibrate(20);
    if (needsRefuel && !selectedStation) {
      showToast(
        { text: "このままでは燃料が足りません。先に給油スタンドを選んでください", tone: "warn" },
        4000,
      );
      document.getElementById("stations")?.scrollIntoView({ behavior: "smooth" });
      return false;
    }
    return true;
  };
  const mapTrip = { origin: trip.origin, destination: trip.destination, stop: selectedStation };
  const openGoogleMaps = () => {
    if (checkRefuelPlan()) window.open(googleMapsUrl(mapTrip), "_blank", "noopener");
  };
  const openAppleMaps = () => {
    if (!checkRefuelPlan()) return;
    const link = appleMapsUrl(mapTrip);
    if (selectedStation && !link.includesStop) {
      showToast(
        {
          text: "このiOSではAppleマップに経由地を渡せないため、まずスタンドまで案内します（iOS 18.4以降は3地点に対応）",
          tone: "warn",
        },
        5000,
      );
    }
    window.open(link.url, "_blank", "noopener");
  };

  return (
    <div className="min-h-dvh bg-ink text-fg">
      <HomeHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setOpenPanel("settings")}
      />

      <main className="mx-auto max-w-xl px-4 pb-[calc(150px+env(safe-area-inset-bottom))]">
        <VehicleFuelCard
          vehicle={vehicle}
          effectiveVehicle={effectiveVehicle}
          fuelPercent={garage.fuelPercent}
          fuelLiters={fuelLiters}
          onChangeVehicle={() => setOpenPanel("vehicle")}
          onChangeFuel={() => setOpenPanel("fuel")}
        />
        <RouteCard
          origin={trip.origin}
          destination={trip.destination}
          route={trip.route}
          plan={plan}
          verdict={verdict}
          isSearching={trip.isSearching}
          notice={trip.notice}
          onEdit={() => setOpenPanel("destination")}
        />
        <StationSection
          showList={!!trip.route}
          showRefuelWarning={needsRefuel && !selectedStation}
          searchState={stations.state}
          evaluations={evaluations}
          fuel={vehicle.fuel}
          selectedId={selectedStation?.id ?? null}
          departWithoutRefuel={departWithoutRefuel}
          needsRefuel={needsRefuel}
          onSelect={selectStation}
          onDepartWithoutRefuel={chooseNoRefuel}
          onEditPrice={setPriceEditingStation}
          onChangeMode={stations.search}
          onRetry={() => stations.search(stations.state.mode)}
        />
      </main>

      <MapLaunchBar
        origin={trip.origin}
        destination={trip.destination}
        stop={selectedStation}
        enabled={!!trip.route}
        showAppleMaps={isAppleDevice()}
        appleMapsToStationOnly={!supportsAppleMapsWaypoints()}
        onOpenGoogleMaps={openGoogleMaps}
        onOpenAppleMaps={openAppleMaps}
      />

      {/* ---------- 全画面・シート ---------- */}
      <DestinationPicker
        open={openPanel === "destination"}
        onClose={closePanel}
        origin={trip.origin}
        destination={trip.destination}
        onUseCurrentLocation={trip.fillCurrentLocation}
        isLocating={trip.isLocating}
        history={trip.history}
        onSearch={(origin, destination) => trip.search(origin, destination)}
        fuelLiters={fuelLiters}
        vehicle={effectiveVehicle}
        unitPrice={unitPrice}
      />
      <VehiclePicker
        open={openPanel === "vehicle"}
        onClose={closePanel}
        vehicles={garage.vehicles}
        selectedId={vehicle.id}
        onSelect={(id) => {
          garage.selectVehicle(id);
          const picked = garage.vehicles.find((candidate) => candidate.id === id);
          if (picked)
            showToast({ text: `${picked.name}（${FUEL_LABEL[picked.fuel]}）に切替` }, 2200);
        }}
        onSave={(saved) => {
          garage.saveCustomVehicle(saved);
          showToast({ text: `${saved.name} を登録して選択しました` });
        }}
        onDelete={(id) => {
          garage.deleteCustomVehicle(id);
          showToast({ text: "車両を削除しました" });
        }}
        fuelPercent={garage.fuelPercent}
        fuelFactor={fuelFactor}
        route={trip.route}
      />
      <FuelLevelSheet
        open={openPanel === "fuel"}
        onClose={closePanel}
        vehicle={vehicle}
        effectiveVehicle={effectiveVehicle}
        fuelPercent={garage.fuelPercent}
        onChangeFuelPercent={garage.setFuelPercent}
        driveMode={settings.driveMode}
        onChangeDriveMode={(mode) => updateSettings({ driveMode: mode })}
      />
      <SettingsScreen
        open={openPanel === "settings"}
        onClose={closePanel}
        theme={theme}
        onToggleTheme={toggleTheme}
        settings={settings}
        updateSettings={updateSettings}
        counts={{ memo: Object.keys(priceMemo).length, history: trip.history.length }}
        onClearData={(kind) => {
          if (kind === "memo") clearAllPrices();
          if (kind === "history") trip.clearHistory();
          showToast({ text: "削除しました" });
        }}
      />
      <PriceKeypad
        open={!!priceEditingStation}
        title={`${priceEditingStation?.name ?? ""} の価格`}
        initialPrice={
          priceEditingStation ? stationPrice(priceEditingStation, vehicle.fuel, priceMemo) : null
        }
        estimate={unitPrice}
        onSave={(price) =>
          priceEditingStation && savePrice(priceEditingStation.id, vehicle.fuel, price)
        }
        onDelete={
          priceEditingStation && hasPrice(priceEditingStation.id, vehicle.fuel)
            ? () => deletePrice(priceEditingStation.id, vehicle.fuel)
            : undefined
        }
        onClose={() => setPriceEditingStation(null)}
      />
      <Toast message={toast} onClose={hideToast} />
    </div>
  );
}
