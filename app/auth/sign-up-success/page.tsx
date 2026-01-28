"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { FadeIn } from "@/components/page-transition"
import { AnimatedLogo } from "@/components/animated-logo"
import { Mail, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-8">
      <div className="max-w-md text-center">
        <FadeIn delay={0.1}>
          <AnimatedLogo className="w-48 h-auto mx-auto mb-8" />
        </FadeIn>

        <FadeIn delay={0.2}>
          <motion.div
            className="w-24 h-24 border-4 border-green-500 mx-auto mb-8 flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
          >
            <Mail className="h-10 w-10 text-green-500" />
          </motion.div>
        </FadeIn>

        <FadeIn delay={0.4}>
          <h1 className="text-3xl font-mono font-bold mb-4">CHECK YOUR EMAIL</h1>
          <p className="text-muted-foreground font-mono text-sm mb-8">
            We have sent a confirmation link to your email address. 
            Click the link to verify your account and start using PhotoLab.
          </p>
        </FadeIn>

        <FadeIn delay={0.5}>
          <div className="space-y-4">
            <Button asChild className="w-full font-mono uppercase tracking-wider h-12">
              <Link href="/auth/login">
                GO TO LOGIN
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full font-mono uppercase tracking-wider h-12 bg-transparent">
              <Link href="/">
                BACK TO HOME
              </Link>
            </Button>
          </div>
        </FadeIn>

        <FadeIn delay={0.6}>
          <p className="text-xs text-muted-foreground font-mono mt-8">
            Did not receive the email? Check your spam folder or contact support.
          </p>
        </FadeIn>
      </div>
    </div>
  )
}
