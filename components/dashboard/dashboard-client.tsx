"use client"

import React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { AnimatedLogo } from "@/components/animated-logo"
import { GameMenuNav } from "@/components/game-menu-nav"
import { FadeIn, SlideIn } from "@/components/page-transition"
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  LogOut,
  Camera,
  Film,
  ChevronRight
} from "lucide-react"
import type { User } from "@supabase/supabase-js"

interface Order {
  id: string
  status: string
  total_price: number
  created_at: string
  notes?: string
  films: Array<{
    id: string
    film_type: string
    roll_count: number
    film_services: Array<{
      services: {
        name: string
        price: number
      }
    }>
  }>
}

interface Profile {
  id: string
  first_name?: string
  last_name?: string
}

interface DashboardClientProps {
  user: User
  orders: Order[]
  profile: Profile | null
}

const statusConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
  pending: { 
    color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/50", 
    icon: <Clock className="h-4 w-4" />,
    label: "Awaiting Drop-off"
  },
  received: { 
    color: "bg-blue-500/20 text-blue-500 border-blue-500/50", 
    icon: <Package className="h-4 w-4" />,
    label: "Film Received"
  },
  processing: { 
    color: "bg-purple-500/20 text-purple-500 border-purple-500/50", 
    icon: <Film className="h-4 w-4" />,
    label: "In Development"
  },
  ready: { 
    color: "bg-green-500/20 text-green-500 border-green-500/50", 
    icon: <CheckCircle2 className="h-4 w-4" />,
    label: "Ready for Pickup"
  },
  completed: { 
    color: "bg-muted text-muted-foreground border-muted", 
    icon: <CheckCircle2 className="h-4 w-4" />,
    label: "Completed"
  },
  cancelled: { 
    color: "bg-red-500/20 text-red-500 border-red-500/50", 
    icon: <AlertCircle className="h-4 w-4" />,
    label: "Cancelled"
  },
}

export function DashboardClient({ user, orders, profile }: DashboardClientProps) {
  const router = useRouter()
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null)

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const activeOrders = orders.filter(o => !["completed", "cancelled"].includes(o.status))
  const completedOrders = orders.filter(o => ["completed", "cancelled"].includes(o.status))

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <AnimatedLogo className="w-40 h-auto" />
          </Link>
          <div className="flex items-center gap-4">
            <GameMenuNav user={user} variant="horizontal" />
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleLogout}
              className="font-mono text-xs uppercase bg-transparent"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Welcome section */}
        <FadeIn>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-mono font-bold mb-2">
                WELCOME BACK{profile?.first_name ? `, ${profile.first_name.toUpperCase()}` : ""}
              </h1>
              <p className="text-muted-foreground font-mono text-sm">
                Track your film development orders and manage your account
              </p>
            </div>
            <Button asChild className="font-mono uppercase tracking-wider">
              <Link href="/orders">
                <Plus className="h-4 w-4 mr-2" />
                NEW ORDER
              </Link>
            </Button>
          </div>
        </FadeIn>

        {/* Stats overview */}
        <SlideIn direction="up" delay={0.1}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatsCard
              label="ACTIVE ORDERS"
              value={activeOrders.length}
              icon={<Package className="h-5 w-5" />}
            />
            <StatsCard
              label="TOTAL ORDERS"
              value={orders.length}
              icon={<Camera className="h-5 w-5" />}
            />
            <StatsCard
              label="FILMS PROCESSED"
              value={orders.reduce((acc, o) => acc + o.films.reduce((a, f) => a + f.roll_count, 0), 0)}
              icon={<Film className="h-5 w-5" />}
            />
            <StatsCard
              label="TOTAL SPENT"
              value={`$${orders.reduce((acc, o) => acc + (o.total_price || 0), 0).toFixed(2)}`}
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
          </div>
        </SlideIn>

        {/* Active Orders */}
        <FadeIn delay={0.2}>
          <section className="mb-12">
            <h2 className="text-xl font-mono font-bold mb-4 flex items-center gap-2">
              <span className="text-primary">01</span> ACTIVE ORDERS
            </h2>
            {activeOrders.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Camera className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground font-mono text-center">
                    No active orders. Ready to develop some film?
                  </p>
                  <Button asChild className="mt-4 font-mono uppercase">
                    <Link href="/orders">START NEW ORDER</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {activeOrders.map((order, index) => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    index={index}
                    isSelected={selectedOrder === order.id}
                    onSelect={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </FadeIn>

        {/* Order History */}
        <FadeIn delay={0.3}>
          <section>
            <h2 className="text-xl font-mono font-bold mb-4 flex items-center gap-2">
              <span className="text-primary">02</span> ORDER HISTORY
            </h2>
            {completedOrders.length === 0 ? (
              <p className="text-muted-foreground font-mono text-sm">
                No completed orders yet.
              </p>
            ) : (
              <div className="space-y-2">
                {completedOrders.slice(0, 5).map((order, index) => (
                  <OrderCard 
                    key={order.id} 
                    order={order} 
                    index={index}
                    isSelected={selectedOrder === order.id}
                    onSelect={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)}
                    compact
                  />
                ))}
              </div>
            )}
          </section>
        </FadeIn>
      </main>
    </div>
  )
}

function StatsCard({ 
  label, 
  value, 
  icon 
}: { 
  label: string
  value: string | number
  icon: React.ReactNode 
}) {
  return (
    <Card className="border-border hover:border-primary/50 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-muted-foreground">{icon}</span>
        </div>
        <p className="text-2xl font-mono font-bold">{value}</p>
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{label}</p>
      </CardContent>
    </Card>
  )
}

function OrderCard({ 
  order, 
  index,
  isSelected,
  onSelect,
  compact = false 
}: { 
  order: Order
  index: number
  isSelected: boolean
  onSelect: () => void
  compact?: boolean 
}) {
  const status = statusConfig[order.status] || statusConfig.pending
  const totalRolls = order.films.reduce((acc, f) => acc + f.roll_count, 0)

  return (
    <TooltipProvider>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card 
          className={`border-border hover:border-primary/50 transition-all cursor-pointer ${
            isSelected ? "border-primary bg-primary/5" : ""
          }`}
          onClick={onSelect}
        >
          <CardContent className={compact ? "p-4" : "p-6"}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="font-mono text-muted-foreground text-sm">
                  #{order.id.slice(0, 8).toUpperCase()}
                </div>
                <Tooltip>
                  <TooltipTrigger>
                    <Badge variant="outline" className={`font-mono text-xs ${status.color}`}>
                      {status.icon}
                      <span className="ml-1">{status.label}</span>
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent className="bg-card border-primary">
                    <p className="font-mono text-xs">Current order status</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-sm text-muted-foreground">
                  {totalRolls} roll{totalRolls !== 1 ? "s" : ""}
                </span>
                <span className="font-mono font-bold">
                  ${order.total_price?.toFixed(2) || "0.00"}
                </span>
                <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${isSelected ? "rotate-90" : ""}`} />
              </div>
            </div>

            <AnimatePresence>
              {isSelected && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-border"
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h4 className="font-mono text-xs uppercase text-muted-foreground mb-2">Films</h4>
                      {order.films.map((film) => (
                        <div key={film.id} className="flex justify-between text-sm font-mono mb-1">
                          <span>{film.film_type} x{film.roll_count}</span>
                          <span className="text-muted-foreground">
                            {film.film_services.map(fs => fs.services.name).join(", ")}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <h4 className="font-mono text-xs uppercase text-muted-foreground mb-2">Details</h4>
                      <p className="text-sm font-mono text-muted-foreground">
                        Created: {new Date(order.created_at).toLocaleDateString()}
                      </p>
                      {order.notes && (
                        <p className="text-sm font-mono text-muted-foreground mt-1">
                          Notes: {order.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </TooltipProvider>
  )
}
