import { NextRequest } from 'next/server'

import { jsonErr, jsonOk } from '@/lib/api/http'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkoutSchema } from '@/lib/validators/store'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    const parsed = checkoutSchema.safeParse(body)
    if (!parsed.success) {
      return jsonErr('Body inválido. Verifique itens e formato.', 422)
    }

    const { items, email } = parsed.data

    const supabaseUser = await createClient()
    const {
      data: { user },
    } = await supabaseUser.auth.getUser()

    if (!user && !email) {
      return jsonErr('Para comprar como convidado, informe um email.', 400)
    }

    const supabase = createAdminClient()

    const productIds = Array.from(new Set(items.map((i) => String(i.productId))))
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, price, stock_quantity, active')
      .in('id', productIds)

    if (productsError) return jsonErr(productsError.message, 500, productsError.code)

    const productMap = new Map<string, { price: number; stock: number; active: boolean }>()
    for (const p of products ?? []) {
      productMap.set(String(p.id), {
        price: Number(p.price ?? 0),
        stock: Number(p.stock_quantity ?? 0),
        active: Boolean(p.active),
      })
    }

    // Validate availability
    for (const it of items) {
      const p = productMap.get(String(it.productId))
      if (!p) return jsonErr(`Produto inválido: ${it.productId}`, 400)
      if (!p.active) return jsonErr(`Produto inativo: ${it.productId}`, 400)
      if (it.quantity > p.stock) {
        return jsonErr(`Estoque insuficiente para ${it.productId}.`, 409)
      }
    }

    const total = items.reduce(
      (sum, it) => sum + (productMap.get(String(it.productId))?.price ?? 0) * it.quantity,
      0,
    )

    // Create store order
    const { data: order, error: orderError } = await supabase
      .from('store_orders')
      .insert({
        user_id: user?.id ?? null,
        status: 'pending',
        total_price: total,
        guest_email: user ? null : email ?? null,
      })
      .select('id')
      .single()

    if (orderError) return jsonErr(orderError.message, 500, orderError.code)

    // Create items
    const payload = items.map((it) => ({
      order_id: order.id,
      product_id: String(it.productId),
      quantity: it.quantity,
      price: productMap.get(String(it.productId))?.price ?? 0,
    }))

    const { error: itemsError } = await supabase.from('store_order_items').insert(payload)
    if (itemsError) {
      // Cleanup best-effort
      await supabase.from('store_orders').delete().eq('id', order.id)
      return jsonErr(itemsError.message, 500, itemsError.code)
    }

    // Update stock (best-effort)
    for (const it of items) {
      const p = productMap.get(String(it.productId))!
      const nextStock = p.stock - it.quantity
      const { error: stockError } = await supabase
        .from('products')
        .update({ stock_quantity: nextStock })
        .eq('id', String(it.productId))

      if (stockError) {
        // Not failing the whole order, but let caller know
        return jsonOk({ orderId: order.id, warning: 'Pedido criado, mas falha ao atualizar estoque.' }, 201)
      }
    }

    return jsonOk({ orderId: order.id }, 201)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error'
    return jsonErr(message, 500)
  }
}
