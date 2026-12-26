import { useState, useEffect } from "react";
import { version } from "../../package.json";
import AddressInput from "./AddressInput";
import RouteCard from "./RouteCard";
import LoadingProgress from "./LoadingProgress";
import ErrorNotice from "./ErrorNotice";
import type { LoadingStep } from "./LoadingProgress";
import type { NominatimResult } from "@/lib/api";
import type { FeatureCollection } from "geojson";
import { Download, Loader2, Share2, Sun } from "lucide-react";

export interface RouteData {
  label: string;
  lightCount: number;
  time: number;
  distance: number;
  ascend: number;
  descend: number;
  geojson: FeatureCollection;
  coordinates: [number, number][];
  lights: { lat: number; lon: number }[];
}

interface SidebarProps {
  onFindRoutes: (startLat: number, startLon: number, endLat: number, endLon: number) => void;
  routes: RouteData[];
  loading: boolean;
  error: string | null;
  errorDetails?: string | null;
  activeRouteIndex: number | null;
  onSelectRoute: (index: number) => void;
  onHoverRoute: (index: number | null) => void;
  onReset: () => void;
  locationStartText?: string | null;
  locationStartCoord?: { lat: number; lon: number } | null;
  onUseCurrentLocation?: () => void;
  locationLoading?: boolean;
  onCopyLink?: () => void;
  onExportRoute?: () => void;
  loadingSteps?: LoadingStep[];
  wakeLockSupported?: boolean;
  wakeLockActive?: boolean;
  onToggleWakeLock?: () => void;
  sharedStartName?: string | null;
  sharedEndName?: string | null;
  sharedStartCoord?: { lat: number; lon: number } | null;
  sharedEndCoord?: { lat: number; lon: number } | null;
}

export default function Sidebar({
  onFindRoutes,
  routes,
  loading,
  error,
  errorDetails,
  activeRouteIndex,
  onSelectRoute,
  onHoverRoute,
  onReset,
  locationStartText,
  locationStartCoord,
  onUseCurrentLocation,
  locationLoading,
  onCopyLink,
  onExportRoute,
  loadingSteps,
  wakeLockSupported,
  wakeLockActive,
  onToggleWakeLock,
  sharedStartName,
  sharedEndName,
  sharedStartCoord,
  sharedEndCoord,
}: SidebarProps) {
  const [startText, setStartText] = useState("");
  const [endText, setEndText] = useState("");
  const [startCoord, setStartCoord] = useState<{ lat: number; lon: number } | null>(null);
  const [endCoord, setEndCoord] = useState<{ lat: number; lon: number } | null>(null);

  // Accept location from GPS / LocationButton
  useEffect(() => {
    if (locationStartText && locationStartCoord) {
      setStartText(locationStartText);
      setStartCoord(locationStartCoord);
    }
  }, [locationStartText, locationStartCoord]);

  // Accept shared route from URL
  useEffect(() => {
    if (sharedStartName && sharedStartCoord) {
      setStartText(sharedStartName);
      setStartCoord(sharedStartCoord);
    }
  }, [sharedStartName, sharedStartCoord]);

  useEffect(() => {
    if (sharedEndName && sharedEndCoord) {
      setEndText(sharedEndName);
      setEndCoord(sharedEndCoord);
    }
  }, [sharedEndName, sharedEndCoord]);

  const fewestIdx = routes.length
    ? routes.reduce((min, r, i) => (r.lightCount < routes[min].lightCount ? i : min), 0)
    : -1;

  const handleFind = () => {
    if (!startCoord || !endCoord) return;
    onFindRoutes(startCoord.lat, startCoord.lon, endCoord.lat, endCoord.lon);
  };

  const handleReset = () => {
    setStartText("");
    setEndText("");
    setStartCoord(null);
    setEndCoord(null);
    onReset();
  };

  return (
    <aside className="w-80 max-w-[85vw] shrink-0 h-dvh overflow-y-auto bg-card panel-shadow flex flex-col z-10">
      <div className="p-5 border-b border-border">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground flex items-center gap-1.5">
            🚲 GreenLight
          </h1>
          <span className="text-[10px] text-muted-foreground font-mono">v{version}</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Find the route with fewest traffic lights
        </p>
      </div>

      <div className="p-5 flex flex-col gap-3">
        <AddressInput
          placeholder="Start address or place"
          value={startText}
          onChange={setStartText}
          onSelect={(r: NominatimResult) => setStartCoord({ lat: +r.lat, lon: +r.lon })}
          showCurrentLocation
          onUseCurrentLocation={onUseCurrentLocation}
          locationLoading={locationLoading}
        />
        <AddressInput
          placeholder="Destination address or place"
          value={endText}
          onChange={setEndText}
          onSelect={(r: NominatimResult) => setEndCoord({ lat: +r.lat, lon: +r.lon })}
        />
        <button
          onClick={handleFind}
          disabled={!startCoord || !endCoord || loading}
          className="w-full rounded-lg bg-primary text-primary-foreground font-semibold py-2.5 text-sm transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {loading ? "Calculating..." : "Find Routes"}
        </button>
      </div>

      {loading && loadingSteps && loadingSteps.length > 0 && (
        <LoadingProgress steps={loadingSteps} />
      )}

      {error && <ErrorNotice message={error} details={errorDetails} />}

      {!loading && routes.length > 0 && (
        <div className="p-5 flex flex-col gap-3">
          {routes.map((r, i) => (
            <RouteCard
              key={i}
              label={r.label}
              lightCount={r.lightCount}
              time={r.time}
              distance={r.distance}
              ascend={r.ascend}
              descend={r.descend}
              isFewest={i === fewestIdx}
              isActive={i === activeRouteIndex}
              onSelect={() => onSelectRoute(i)}
              onHover={(h) => onHoverRoute(h ? i : null)}
            />
          ))}
        </div>
      )}

      {routes.length > 0 && (
        <div className="p-5 pt-0 mt-auto flex flex-col gap-2">
          {wakeLockSupported && onToggleWakeLock && (
            <button
              onClick={onToggleWakeLock}
              className={`w-full rounded-lg text-xs py-2 transition-colors flex items-center justify-center gap-1.5 font-medium ${
                wakeLockActive
                  ? "bg-primary/20 text-primary"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted"
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              {wakeLockActive ? "Screen stays on ✓" : "Keep screen on"}
            </button>
          )}
          {onCopyLink && (
            <button
              onClick={onCopyLink}
              className="w-full rounded-lg bg-primary/10 text-primary text-xs py-2 hover:bg-primary/20 transition-colors flex items-center justify-center gap-1.5 font-medium"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share Route Link
            </button>
          )}
          {onExportRoute && (
            <button
              onClick={onExportRoute}
              className="w-full rounded-lg bg-primary/10 text-primary text-xs py-2 hover:bg-primary/20 transition-colors flex items-center justify-center gap-1.5 font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              Export as GPX
            </button>
          )}
          <button
            onClick={handleReset}
            className="w-full rounded-lg border border-border text-muted-foreground text-xs py-2 hover:bg-muted transition-colors"
          >
            Reset
          </button>
        </div>
      )}

      <div className="mt-auto p-3 border-t border-border text-center">
        <a href="https://github.com/ThatsTheEnd/avoid-traffic-lights/issues" target="_blank" rel="noopener noreferrer" className="text-[10px] text-muted-foreground hover:text-foreground transition-colors">
          Found a bug? Report it →
        </a>
      </div>
    </aside>
  );
}
