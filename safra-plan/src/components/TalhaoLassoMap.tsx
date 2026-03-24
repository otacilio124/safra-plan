import type { Dispatch, SetStateAction } from 'react'
import { useEffect } from 'react'
import { CircleMarker, MapContainer, Polygon, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet'

type Point = [number, number]

type FarmPolygon = {
  id: string
  name: string
  colorHex: string
  coordinates: number[][][]
}

export function TalhaoLassoMap({
  farmPolygons,
  focusCoordinates,
  baseLayer,
  ndviOverlay,
  points,
  selectedTalhaoId,
  setPoints,
  onSelectTalhao,
  sketchColor,
}: {
  farmPolygons: FarmPolygon[]
  focusCoordinates: Point[]
  baseLayer?: {
    url: string
    attribution: string
    maxZoom?: number
  }
  ndviOverlay?: {
    enabled: boolean
    url: string
    opacity: number
  }
  points: Point[]
  selectedTalhaoId: string
  setPoints: Dispatch<SetStateAction<Point[]>>
  onSelectTalhao: (talhaoId: string) => void
  sketchColor: string
}) {
  return (
    <MapContainer
      center={focusCoordinates[0] ?? points[0] ?? [-15.793889, -47.882778]}
      zoom={13}
      scrollWheelZoom
      className="h-full w-full"
    >
      <TileLayer
        attribution={baseLayer?.attribution ?? '&copy; OpenStreetMap contributors'}
        maxZoom={baseLayer?.maxZoom ?? 19}
        url={baseLayer?.url ?? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
      />
      {ndviOverlay?.enabled && ndviOverlay.url ? (
        <TileLayer opacity={ndviOverlay.opacity} url={ndviOverlay.url} />
      ) : null}
      <MapViewport focusCoordinates={focusCoordinates} points={points} />
      <LassoInteraction setPoints={setPoints} />
      {farmPolygons.map((talhao) => {
        const positions = talhao.coordinates[0].map(([lng, lat]) => [lat, lng] as Point)
        const selected = talhao.id === selectedTalhaoId
        return (
          <Polygon
            key={talhao.id}
            eventHandlers={{
              click: () => onSelectTalhao(talhao.id),
            }}
            pathOptions={{
              color: talhao.colorHex,
              weight: selected ? 4 : 2,
              fillColor: talhao.colorHex,
              fillOpacity: selected ? 0.34 : 0.2,
            }}
            positions={positions}
          />
        )
      })}
      {points.length >= 2 ? <Polyline pathOptions={{ color: sketchColor, weight: 3 }} positions={points} /> : null}
      {points.length >= 3 ? (
        <Polygon pathOptions={{ color: sketchColor, fillColor: sketchColor, weight: 3, fillOpacity: 0.24 }} positions={points} />
      ) : null}
      {points.map((point, index) => (
        <CircleMarker
          key={`${point[0]}-${point[1]}-${index}`}
          center={point}
          radius={7}
          pathOptions={{
            color: index === 0 ? '#17351c' : sketchColor,
            fillColor: index === 0 ? '#dce8b2' : sketchColor,
            fillOpacity: 1,
          }}
        />
      ))}
    </MapContainer>
  )
}

function LassoInteraction({ setPoints }: { setPoints: Dispatch<SetStateAction<Point[]>> }) {
  useMapEvents({
    click(event) {
      setPoints((current) => [...current, [event.latlng.lat, event.latlng.lng]])
    },
  })

  return null
}

function MapViewport({ focusCoordinates, points }: { focusCoordinates: Point[]; points: Point[] }) {
  const map = useMap()
  const referencePoints = points.length >= 3 ? points : focusCoordinates

  useEffect(() => {
    if (!referencePoints.length) {
      return
    }

    const bounds = referencePoints.map(([lat, lng]) => [lat, lng] as [number, number])
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 16 })
  }, [map, referencePoints])

  return null
}
