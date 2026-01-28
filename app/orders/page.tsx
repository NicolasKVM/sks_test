import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { OrderFormClient } from '@/components/orders/order-form-client'

export default async function OrdersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Services should be visible to guests; use Admin client to avoid RLS surprises.
  const admin = createAdminClient()
  const { data: services } = await admin
    .from('services')
    .select('*')
    .eq('active', true)
    .order('name')

  return <OrderFormClient user={user} services={services || []} />
}
