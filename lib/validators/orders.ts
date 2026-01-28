import { z } from 'zod'

export const filmEntrySchema = z.object({
  name: z.string().trim().optional().nullable(),
  filmType: z.enum(['ja_revelado', 'c41', 'd76', 'ecn2']),
  serviceIds: z.array(z.string().min(1)).default([]),
  fileFormat: z.enum(['tiff', 'jpg', 'raw']).default('jpg'),
  scanType: z.enum(['normal', 'com_trilhas', 'normal_e_com_trilhas', 'so_revelar']).default('normal'),
  pushPull: z.number().int().min(-4).max(4).default(0),
  observation: z.string().trim().optional().nullable(),
})

export const createOrderSchema = z.object({
  email: z.string().email().optional(),
  notes: z.string().trim().max(2000).optional().default(''),
  films: z.array(filmEntrySchema).min(1),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>