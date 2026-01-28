import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AccountClient } from "@/components/account/account-client"

export default async function AccountPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user's profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  // Fetch user's store orders
  const { data: storeOrders } = await supabase
    .from("store_orders")
    .select(`
      *,
      store_order_items (
        *,
        products (*)
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <AccountClient 
      user={user} 
      profile={profile}
      storeOrders={storeOrders || []}
    />
  )
}
