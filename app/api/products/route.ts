import { jsonErr, jsonOk } from '@/lib/api/http'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET() {
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('active', true)
      .order('category', { ascending: true })

    if (error) return jsonErr(error.message, 500, error.code)
    return jsonOk({ products: data ?? [] })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error'
    return jsonErr(message, 500)
  }
}
