'use client';
import 'leaflet/dist/leaflet.css';
import { CircleMarker, MapContainer, Polygon, TileLayer, Tooltip } from 'react-leaflet';
import { CACUACO, NEIGHBORHOODS } from './cacuaco-boundary';

const positions = CACUACO.map(([lng, lat]) => [lat, lng] as [number, number]);

/** Mapa real (OpenStreetMap) com a área de cobertura de Cacuaco e os bairros de referência. */
export default function CoverageLeaflet({ zoneName }: { zoneName: string }) {
  return (
    <MapContainer bounds={positions} boundsOptions={{ padding: [24, 24] }} scrollWheelZoom={false} className="h-[420px] w-full lg:h-[520px]" attributionControl>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        subdomains="abcd" maxZoom={19}
      />
      <Polygon positions={positions} pathOptions={{ color: '#1D3FA8', weight: 2, fillColor: '#1D3FA8', fillOpacity: 0.12 }}>
        <Tooltip sticky>{zoneName} · área de cobertura</Tooltip>
      </Polygon>
      {NEIGHBORHOODS.map((n) => (
        <CircleMarker key={n.name} center={[n.lat, n.lng]} radius={5} pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#0B0D14', fillOpacity: 1 }}>
          <Tooltip direction="top" offset={[0, -6]} permanent className="!rounded-md !border-0 !bg-white !px-2 !py-0.5 !text-xs !font-semibold !text-ink !shadow-sm">{n.name}</Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
