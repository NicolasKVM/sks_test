import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardClient } from "@/components/dashboard/dashboard-client"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user's orders
  const { data: orders } = await supabase
    .from("orders")
    .select(`
      *,
      films (
        *,
        film_services (
          *,
          services (*)
        )
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  // Fetch user's profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  return (
    <DashboardClient 
      user={user} 
      orders={orders || []} 
      profile={profile}
    />
  )
}
