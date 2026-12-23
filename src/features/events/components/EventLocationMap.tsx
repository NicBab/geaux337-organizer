"use client";
import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { useTheme } from "next-themes";
import "leaflet/dist/leaflet.css";
import type { EventLocation } from "../events.types";

const key = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY;
const icon = L.divIcon({
  className: "",
  html: '<span style="display:block;width:22px;height:22px;border-radius:50%;background:#7c3aed;border:3px solid white;box-shadow:0 1px 6px #0008"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});
function PickPin({
  editable,
  onChange,
}: {
  editable: boolean;
  onChange: (location: EventLocation) => void;
}) {
  useMapEvents({
    click: (event) => {
      if (editable)
        onChange({
          latitude: event.latlng.lat,
          longitude: L.Util.wrapNum(event.latlng.lng, [-180, 180], true),
        });
    },
  });
  return null;
}
function LocationMap({
  location,
  editable,
  onChange,
  mapKey,
  dark,
}: {
  location: EventLocation | null;
  editable: boolean;
  onChange: (location: EventLocation) => void;
  mapKey: string;
  dark: boolean;
}) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        {editable
          ? "Tap the exact event location to adjust the pin. Zoom in for accuracy."
          : "Event map location."}
      </p>
      <MapContainer
        center={
          location
            ? [location.latitude, location.longitude]
            : [30.2241, -92.0198]
        }
        zoom={location ? 16 : 12}
        maxZoom={19}
        scrollWheelZoom={false}
        className="relative z-0 h-[250px] w-full rounded-xl border border-border bg-muted"
      >
        <TileLayer
          url={`https://maps.geoapify.com/v1/tile/${dark ? "dark-matter" : "positron"}/{z}/{x}/{y}.png?apiKey=${encodeURIComponent(mapKey)}`}
          attribution={
            'Powered by <a href="https://www.geoapify.com/">Geoapify</a> | © <a href="https://openmaptiles.org/">OpenMapTiles</a> | © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          }
          eventHandlers={{
            tileload: () => setStatus("ready"),
            tileerror: () => setStatus("error"),
          }}
        />
        {location && (
          <Marker
            position={[location.latitude, location.longitude]}
            icon={icon}
          />
        )}
        <PickPin
          editable={editable && status === "ready"}
          onChange={onChange}
        />
      </MapContainer>
      {status === "error" && (
        <p role="status" className="text-xs text-muted-foreground">
          Map tiles unavailable. Try again or keep the current address.
        </p>
      )}
    </div>
  );
}
export default function EventLocationMap(props: {
  location: EventLocation | null;
  editable: boolean;
  onChange: (location: EventLocation) => void;
}) {
  const { resolvedTheme } = useTheme();
  if (!key)
    return (
      <p role="status" className="text-xs text-muted-foreground">
        Map key not configured. Address search can still set the location.
      </p>
    );
  const dark = resolvedTheme === "dark";
  return (
    <LocationMap
      key={dark ? "dark" : "light"}
      {...props}
      mapKey={key}
      dark={dark}
    />
  );
}
