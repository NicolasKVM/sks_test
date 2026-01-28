"use client"

import React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { AnimatedLogo } from "@/components/animated-logo"
import { GameMenuNav } from "@/components/game-menu-nav"
import { FadeIn, SlideIn } from "@/components/page-transition"
import { 
  User, 
  Mail, 
  LogOut,
  Save,
  Loader2,
  ShoppingBag,
  Package
} from "lucide-react"
import type { User as SupabaseUser } from "@supabase/supabase-js"

interface Profile {
  id: string
  first_name?: string
  last_name?: string
  phone?: string
  address?: string
}

interface StoreOrder {
  id: string
  status: string
  total_price: number
  created_at: string
  store_order_items: Array<{
    quantity: number
    price: number
    products: {
      name: string
    }
  }>
}

interface AccountClientProps {
  user: SupabaseUser
  profile: Profile | null
  storeOrders: StoreOrder[]
}

export function AccountClient({ user, profile, storeOrders }: AccountClientProps) {
  const router = useRouter()
  const [formData, setFormData] = useState({
    first_name: profile?.first_name || "",
    last_name: profile?.last_name || "",
    phone: profile?.phone || "",
    address: profile?.address || "",
  })
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setMessage(null)

    const supabase = createClient()
    
    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        ...formData,
      })

    if (error) {
      setMessage({ type: "error", text: error.message })
    } else {
      setMessage({ type: "success", text: "Profile updated successfully!" })
      router.refresh()
    }

    setIsSaving(false)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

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

      <main className="container mx-auto px-6 py-8 max-w-4xl">
        <FadeIn>
          <h1 className="text-3xl font-mono font-bold mb-2">MY ACCOUNT</h1>
          <p className="text-muted-foreground font-mono text-sm mb-8">
            Manage your profile and view purchase history
          </p>
        </FadeIn>

        <Tabs defaultValue="profile" className="space-y-6">
          <SlideIn direction="up" delay={0.1}>
            <TabsList className="bg-muted/50 p-1">
              <TabsTrigger value="profile" className="font-mono text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <User className="h-4 w-4 mr-2" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="purchases" className="font-mono text-xs uppercase data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <ShoppingBag className="h-4 w-4 mr-2" />
                Store Purchases
              </TabsTrigger>
            </TabsList>
          </SlideIn>

          <TabsContent value="profile">
            <FadeIn delay={0.2}>
              <Card>
                <CardHeader>
                  <CardTitle className="font-mono text-lg flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    PROFILE INFORMATION
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSave} className="space-y-6">
                    {/* Email (read-only) */}
                    <div className="space-y-2">
                      <Label className="font-mono text-xs uppercase tracking-wider">
                        Email Address
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          value={user.email || ""}
                          disabled
                          className="pl-10 font-mono bg-muted"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">
                        Email cannot be changed
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="first_name" className="font-mono text-xs uppercase tracking-wider">
                          First Name
                        </Label>
                        <Input
                          id="first_name"
                          name="first_name"
                          value={formData.first_name}
                          onChange={handleChange}
                          className="font-mono bg-input"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="last_name" className="font-mono text-xs uppercase tracking-wider">
                          Last Name
                        </Label>
                        <Input
                          id="last_name"
                          name="last_name"
                          value={formData.last_name}
                          onChange={handleChange}
                          className="font-mono bg-input"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="font-mono text-xs uppercase tracking-wider">
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        className="font-mono bg-input"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address" className="font-mono text-xs uppercase tracking-wider">
                        Address
                      </Label>
                      <Input
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        className="font-mono bg-input"
                        placeholder="123 Main St, City, State 12345"
                      />
                    </div>

                    {message && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 border font-mono text-sm ${
                          message.type === "error" 
                            ? "border-destructive bg-destructive/10 text-destructive" 
                            : "border-green-500 bg-green-500/10 text-green-500"
                        }`}
                      >
                        {message.text}
                      </motion.div>
                    )}

                    <Button
                      type="submit"
                      disabled={isSaving}
                      className="font-mono uppercase"
                    >
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      SAVE CHANGES
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </FadeIn>

            {/* Admin badge */}
            {user.user_metadata?.is_admin && (
              <FadeIn delay={0.3}>
                <Card className="mt-6 border-primary">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div>
                      <Badge className="font-mono text-xs mb-2">ADMIN</Badge>
                      <p className="font-mono text-sm text-muted-foreground">
                        You have administrator access to the lab management system.
                      </p>
                    </div>
                    <Button asChild variant="outline" className="font-mono uppercase bg-transparent">
                      <Link href="/admin">GO TO ADMIN</Link>
                    </Button>
                  </CardContent>
                </Card>
              </FadeIn>
            )}
          </TabsContent>

          <TabsContent value="purchases">
            <FadeIn delay={0.2}>
              {storeOrders.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <ShoppingBag className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground font-mono text-center">
                      No store purchases yet
                    </p>
                    <Button asChild className="mt-4 font-mono uppercase">
                      <Link href="/store">BROWSE STORE</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {storeOrders.map((order, index) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card>
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-4">
                              <Package className="h-5 w-5 text-primary" />
                              <span className="font-mono text-sm text-muted-foreground">
                                #{order.id.slice(0, 8).toUpperCase()}
                              </span>
                              <Badge variant="outline" className="font-mono text-xs capitalize">
                                {order.status}
                              </Badge>
                            </div>
                            <div className="text-right">
                              <p className="font-mono font-bold">${order.total_price.toFixed(2)}</p>
                              <p className="font-mono text-xs text-muted-foreground">
                                {new Date(order.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="border-t border-border pt-4">
                            {order.store_order_items.map((item, i) => (
                              <div key={i} className="flex justify-between text-sm font-mono mb-1">
                                <span>{item.products.name} x{item.quantity}</span>
                                <span className="text-muted-foreground">
                                  ${(item.price * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </FadeIn>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
