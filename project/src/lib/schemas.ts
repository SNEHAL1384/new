import { z } from 'zod'

export const trafficRowSchema = z.object({
  timestamp: z.union([z.string(), z.date()]),
  location: z.string().min(1, 'Location is required'),
  vehicle_type: z.enum(['car', 'bike', 'bus', 'truck', 'auto', 'other']),
  count: z.number().min(0, 'Count must be non-negative'),
  direction: z.string().optional()
})

export type TrafficRow = z.infer<typeof trafficRowSchema>

export const mappingSchema = z.record(
  z.string(),
  z.enum(['timestamp', 'location', 'vehicle_type', 'count', 'direction'])
)

export const wasteReportSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  category: z.enum(['Organic', 'Recyclable', 'E-Waste', 'Hazardous', 'Other']),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required')
})

export type WasteReport = z.infer<typeof wasteReportSchema>

export const weatherQuerySchema = z.object({
  city: z.string().min(1, 'City is required'),
  lat: z.number().optional(),
  lon: z.number().optional()
})

export type WeatherQuery = z.infer<typeof weatherQuerySchema>