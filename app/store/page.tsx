import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { StoreClient } from "@/components/store/store-client"

export default async function StorePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Products should be visible to guests; use Admin client to avoid RLS surprises.
  const admin = createAdminClient()

  // Fetch all active products
  const { data: products } = await admin
    .from("products")
    .select("*")
    .eq("active", true)
    .order("category", { ascending: true })

  return <StoreClient user={user} products={products || []} />
}
