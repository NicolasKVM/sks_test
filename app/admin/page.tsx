import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client"

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Check if user is admin
  const isAdmin = user.user_metadata?.is_admin
  if (!isAdmin) {
    redirect("/dashboard")
  }

  // Fetch all orders with user info
  const { data: orders } = await supabase
    .from("orders")
    .select(`
      *,
      profiles (first_name, last_name),
      films (
        *,
        film_services (
          *,
          services (*)
        )
      )
    `)
    .order("created_at", { ascending: false })

  // Fetch services for management
  const { data: services } = await supabase
    .from("services")
    .select("*")
    .order("category", { ascending: true })

  // Get basic stats
  const { count: totalOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })

  const { count: pendingOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending")

  const { count: processingOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("status", "processing")

  const { count: readyOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("status", "ready")

  return (
    <AdminDashboardClient 
      user={user}
      orders={orders || []}
      services={services || []}
      stats={{
        total: totalOrders || 0,
        pending: pendingOrders || 0,
        processing: processingOrders || 0,
        ready: readyOrders || 0,
      }}
    />
  )
}
