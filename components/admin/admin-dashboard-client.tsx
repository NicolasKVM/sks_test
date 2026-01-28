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
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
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
  LogOut,
  Search,
  Filter,
  ChevronRight,
  Film,
  ArrowRight,
  Loader2
} from "lucide-react"
import type { User } from "@supabase/supabase-js"

interface Order {
  id: string
  status: string
  total_price: number
  created_at: string
  notes?: string
  guest_email?: string
  user_id?: string
  profiles?: {
    first_name?: string
    last_name?: string
  }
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

interface Service {
  id: string
  name: string
  description: string
  price: number
  category: string
  active: boolean
}

interface AdminDashboardClientProps {
  user: User
  orders: Order[]
  services: Service[]
  stats: {
    total: number
    pending: number
    processing: number
    ready: number
  }
}

const statusConfig: Record<string, { color: string; icon: React.ReactNode; label: string; nextStatus?: string }> = {
  pending: { 
    color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/50", 
    icon: <Clock className="h-4 w-4" />,
    label: "Awaiting Drop-off",
    nextStatus: "received"
  },
  received: { 
    color: "bg-blue-500/20 text-blue-500 border-blue-500/50", 
    icon: <Package className="h-4 w-4" />,
    label: "Film Received",
    nextStatus: "processing"
  },
  processing: { 
    color: "bg-purple-500/20 text-purple-500 border-purple-500/50", 
    icon: <Film className="h-4 w-4" />,
    label: "In Development",
    nextStatus: "ready"
  },
  ready: { 
    color: "bg-green-500/20 text-green-500 border-green-500/50", 
    icon: <CheckCircle2 className="h-4 w-4" />,
    label: "Ready for Pickup",
    nextStatus: "completed"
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

const allStatuses = ["pending", "received", "processing", "ready", "completed", "cancelled"]

export function AdminDashboardClient({ user, orders, services, stats }: AdminDashboardClientProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null)

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = searchQuery === "" || 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.profiles?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.profiles?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.guest_email?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <AnimatedLogo className="w-40 h-auto" />
          </Link>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="font-mono text-xs border-primary text-primary">
              ADMIN MODE
            </Badge>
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
        <FadeIn>
          <h1 className="text-3xl font-mono font-bold mb-2">ADMIN DASHBOARD</h1>
          <p className="text-muted-foreground font-mono text-sm mb-8">
            Manage orders, services, and lab operations
          </p>
        </FadeIn>

        {/* Stats */}
        <SlideIn direction="up" delay={0.1}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatsCard label="TOTAL ORDERS" value={stats.total} icon={<Package className="h-5 w-5" />} />
            <StatsCard label="PENDING" value={stats.pending} icon={<Clock className="h-5 w-5" />} highlight />
            <StatsCard label="PROCESSING" value={stats.processing} icon={<Film className="h-5 w-5" />} />
            <StatsCard label="READY" value={stats.ready} icon={<CheckCircle2 className="h-5 w-5" />} />
          </div>
        </SlideIn>

        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="orders" className="font-mono text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Orders
            </TabsTrigger>
            <TabsTrigger value="services" className="font-mono text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              Services
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            {/* Search and Filter */}
            <FadeIn delay={0.2}>
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by order ID, customer name, or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 font-mono bg-input"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48 font-mono bg-input">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" className="font-mono">All Statuses</SelectItem>
                      {allStatuses.map((status) => (
                        <SelectItem key={status} value={status} className="font-mono capitalize">
                          {statusConfig[status]?.label || status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </FadeIn>

            {/* Orders List */}
            <FadeIn delay={0.3}>
              <div className="space-y-4">
                {filteredOrders.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <Package className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground font-mono">No orders found</p>
                    </CardContent>
                  </Card>
                ) : (
                  filteredOrders.map((order, index) => (
                    <AdminOrderCard
                      key={order.id}
                      order={order}
                      index={index}
                      isSelected={selectedOrder === order.id}
                      onSelect={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)}
                      onRefresh={() => router.refresh()}
                    />
                  ))
                )}
              </div>
            </FadeIn>
          </TabsContent>

          <TabsContent value="services">
            <FadeIn delay={0.2}>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <Card key={service.id} className={`${!service.active ? "opacity-50" : ""}`}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="font-mono text-lg">{service.name}</CardTitle>
                        <Badge variant="outline" className="font-mono text-xs capitalize">
                          {service.category}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground text-sm mb-4">{service.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-2xl font-bold">${service.price.toFixed(2)}</span>
                        <Badge variant={service.active ? "default" : "secondary"} className="font-mono text-xs">
                          {service.active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </FadeIn>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

function StatsCard({ 
  label, 
  value, 
  icon,
  highlight = false
}: { 
  label: string
  value: number
  icon: React.ReactNode
  highlight?: boolean
}) {
  return (
    <Card className={`border-border ${highlight ? "border-primary bg-primary/5" : ""} hover:border-primary/50 transition-colors`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className={highlight ? "text-primary" : "text-muted-foreground"}>{icon}</span>
        </div>
        <p className={`text-2xl font-mono font-bold ${highlight ? "text-primary" : ""}`}>{value}</p>
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{label}</p>
      </CardContent>
    </Card>
  )
}

function AdminOrderCard({
  order,
  index,
  isSelected,
  onSelect,
  onRefresh,
}: {
  order: Order
  index: number
  isSelected: boolean
  onSelect: () => void
  onRefresh: () => void
}) {
  const [isUpdating, setIsUpdating] = useState(false)
  const status = statusConfig[order.status] || statusConfig.pending
  const totalRolls = order.films.reduce((acc, f) => acc + f.roll_count, 0)
  const customerName = order.profiles 
    ? `${order.profiles.first_name || ""} ${order.profiles.last_name || ""}`.trim() || "Unknown"
    : order.guest_email || "Guest"

  const updateStatus = async (newStatus: string) => {
    setIsUpdating(true)
    const supabase = createClient()
    
    await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", order.id)

    setIsUpdating(false)
    onRefresh()
  }

  return (
    <TooltipProvider>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
      >
        <Card 
          className={`border-border hover:border-primary/50 transition-all cursor-pointer ${
            isSelected ? "border-primary bg-primary/5" : ""
          }`}
          onClick={onSelect}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="font-mono text-muted-foreground text-sm">
                  #{order.id.slice(0, 8).toUpperCase()}
                </div>
                <div className="font-mono text-sm">
                  {customerName}
                </div>
                <Tooltip>
                  <TooltipTrigger>
                    <Badge variant="outline" className={`font-mono text-xs ${status.color}`}>
                      {status.icon}
                      <span className="ml-1">{status.label}</span>
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent className="bg-card border-primary">
                    <p className="font-mono text-xs">Click to expand order details</p>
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
                <span className="font-mono text-xs text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString()}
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
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="grid gap-6 md:grid-cols-2">
                    {/* Order details */}
                    <div>
                      <h4 className="font-mono text-xs uppercase text-muted-foreground mb-3">Films & Services</h4>
                      {order.films.map((film) => (
                        <div key={film.id} className="mb-3 p-3 bg-muted/30 rounded">
                          <div className="flex justify-between text-sm font-mono mb-1">
                            <span className="font-bold">{film.film_type}</span>
                            <span>x{film.roll_count}</span>
                          </div>
                          <div className="text-xs text-muted-foreground font-mono">
                            {film.film_services.map(fs => fs.services.name).join(", ")}
                          </div>
                        </div>
                      ))}
                      {order.notes && (
                        <div className="mt-3 p-3 bg-secondary/20 rounded">
                          <p className="font-mono text-xs uppercase text-muted-foreground mb-1">Notes:</p>
                          <p className="font-mono text-sm">{order.notes}</p>
                        </div>
                      )}
                    </div>

                    {/* Status controls */}
                    <div>
                      <h4 className="font-mono text-xs uppercase text-muted-foreground mb-3">Update Status</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {allStatuses.map((s) => {
                          const statusInfo = statusConfig[s]
                          const isCurrentStatus = order.status === s
                          return (
                            <Button
                              key={s}
                              variant={isCurrentStatus ? "default" : "outline"}
                              size="sm"
                              disabled={isUpdating || isCurrentStatus}
                              onClick={() => updateStatus(s)}
                              className={`font-mono text-xs justify-start ${!isCurrentStatus ? "bg-transparent" : ""}`}
                            >
                              {isUpdating ? (
                                <Loader2 className="h-3 w-3 animate-spin mr-2" />
                              ) : (
                                statusInfo.icon
                              )}
                              <span className="ml-2 truncate">{statusInfo.label}</span>
                            </Button>
                          )
                        })}
                      </div>

                      {status.nextStatus && (
                        <Button
                          className="w-full mt-4 font-mono text-xs uppercase"
                          onClick={() => updateStatus(status.nextStatus!)}
                          disabled={isUpdating}
                        >
                          {isUpdating ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              Move to {statusConfig[status.nextStatus].label}
                              <ArrowRight className="h-4 w-4 ml-2" />
                            </>
                          )}
                        </Button>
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
