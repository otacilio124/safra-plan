import { z } from 'zod'

const coordinateSchema = z.tuple([z.coerce.number(), z.coerce.number()])

const polygonSchema = z.object({
  type: z.literal('Polygon'),
  coordinates: z.array(z.array(coordinateSchema)).min(1),
})

export const createFarmSchema = z.object({
  name: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  cityCode: z.string().trim().min(1),
  stateCode: z.string().trim().min(2).max(2),
})

export const updateFarmSchema = createFarmSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'At least one field must be provided.',
)

export const createTalhaoSchema = z.object({
  farmId: z.string().trim().min(1),
  name: z.string().trim().min(1).max(120),
  colorHex: z.string().regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/).default('#16a34a'),
  cropType: z.string().trim().min(1).max(120),
  variety: z.string().trim().max(120).optional(),
  plantingDate: z.string().datetime().optional(),
  expectedHarvestStart: z.string().datetime().optional(),
  expectedHarvestEnd: z.string().datetime().optional(),
  soilType: z.string().trim().max(120).optional(),
  historicalYield: z.string().trim().max(500).optional(),
  areaHectares: z.number().nonnegative().optional(),
  centroidLatitude: z.number().min(-90).max(90).optional(),
  centroidLongitude: z.number().min(-180).max(180).optional(),
  geoJson: polygonSchema,
})

export const updateTalhaoSchema = createTalhaoSchema
  .omit({ farmId: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'At least one field must be provided.')
