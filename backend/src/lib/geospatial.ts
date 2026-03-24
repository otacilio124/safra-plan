import { prisma } from './prisma.js'

type PolygonGeoJson = {
  type: 'Polygon'
  coordinates: number[][][]
}

type GeometryMetricsRow = {
  area_hectares: number
  centroid_latitude: number
  centroid_longitude: number
}

export async function calculatePolygonMetrics(geoJson: PolygonGeoJson) {
  const [metrics] = (await prisma.$queryRawUnsafe(
    `
      WITH polygon AS (
        SELECT ST_SetSRID(ST_GeomFromGeoJSON($1), 4326) AS geom
      )
      SELECT
        ROUND((ST_Area(geom::geography) / 10000.0)::numeric, 2)::float8 AS area_hectares,
        ROUND(ST_Y(ST_Centroid(geom))::numeric, 6)::float8 AS centroid_latitude,
        ROUND(ST_X(ST_Centroid(geom))::numeric, 6)::float8 AS centroid_longitude
      FROM polygon
    `,
    JSON.stringify(geoJson),
  )) as GeometryMetricsRow[]

  return metrics
}
