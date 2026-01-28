import { NextRequest } from 'next/server'

import { jsonErr, jsonOk } from '@/lib/api/http'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createOrderSchema } from '@/lib/validators/orders'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    const parsed = createOrderSchema.safeParse(body)
    if (!parsed.success) {
      return jsonErr('Body inválido. Verifique campos e formatos.', 422)
    }

    const { films, notes, email } = parsed.data

    // Auth (if logged in)
    const supabaseUser = await createClient()
    const {
      data: { user },
    } = await supabaseUser.auth.getUser()

    if (!user && !email) {
      return jsonErr('Para pedidos como convidado, informe um email.', 400)
    }

    // Load service prices once
    const allServiceIds = Array.from(new Set(films.flatMap((f) => f.serviceIds.map(String))))
    const supabaseAdmin = createAdminClient()

    const { data: services, error: servicesError } = await supabaseAdmin
      .from('services')
      .select('id, price, active')
      .in('id', allServiceIds)

    if (servicesError) return jsonErr(servicesError.message, 500, servicesError.code)

    const serviceMap = new Map<string, { price: number; active: boolean }>()
    for (const s of services ?? []) {
      serviceMap.set(String(s.id), { price: Number(s.price ?? 0), active: Boolean(s.active) })
    }

    // Validate: all service ids must exist and be active
    for (const id of allServiceIds) {
      const s = serviceMap.get(String(id))
      if (!s) return jsonErr(`Serviço inválido: ${id}`, 400)
      if (!s.active) return jsonErr(`Serviço inativo: ${id}`, 400)
    }

    const total = films.reduce((acc, f) => {
      const filmTotal = f.serviceIds.reduce((s, id) => s + (serviceMap.get(String(id))?.price ?? 0), 0)
      return acc + filmTotal
    }, 0)

    // Create order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: user?.id ?? null,
        status: 'pending',
        total_price: total,
        notes,
        guest_email: user ? null : email ?? null,
      })
      .select('id')
      .single()

    if (orderError) return jsonErr(orderError.message, 500, orderError.code)

    // Create films and film_services
    const createdFilmIds: string[] = []
    try {
      for (const film of films) {
        const { data: filmRow, error: filmError } = await supabaseAdmin
          .from('films')
          .insert({
            order_id: order.id,
            name: film.name ?? null,
            film_type: film.filmType,
            file_format: film.fileFormat,
            scan_type: film.scanType,
            push_pull: film.pushPull,
            observation: film.observation ?? null,
          })
          .select('id')
          .single()

        if (filmError) throw filmError
        createdFilmIds.push(String(filmRow.id))

        if (film.serviceIds.length) {
          const payload = film.serviceIds.map((serviceId) => ({
            film_id: filmRow.id,
            service_id: String(serviceId),
            price: serviceMap.get(String(serviceId))?.price ?? 0,
          }))

          const { error: fsError } = await supabaseAdmin
            .from('film_services')
            .insert(payload)

          if (fsError) throw fsError
        }
      }
    } catch (err) {
      // Best-effort cleanup to avoid half-created orders
      if (createdFilmIds.length) {
        await supabaseAdmin.from('film_services').delete().in('film_id', createdFilmIds)
        await supabaseAdmin.from('films').delete().in('id', createdFilmIds)
      }
      await supabaseAdmin.from('orders').delete().eq('id', order.id)
      const message = err instanceof Error ? err.message : 'Falha ao criar pedido'
      return jsonErr(message, 500)
    }

    return jsonOk({ orderId: order.id }, 201)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error'
    return jsonErr(message, 500)
  }
}
