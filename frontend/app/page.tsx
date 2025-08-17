"use client"

import { Header } from "@/components/layout/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Landmark, TrendingUp, Shield } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="container px-4 py-16 mx-auto text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <Badge variant="secondary" className="mb-4">
            Blockchain-Powered Real Estate
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">Fractional Land Ownership Made Simple</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Invest in premium land parcels through blockchain tokenization. Buy, sell, and trade land fractions with
            complete transparency and security.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Button size="lg" asChild>
              <Link href="/marketplace">Explore Properties</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/help">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container px-4 py-16 mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Why Choose LandShare?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Revolutionary blockchain technology meets traditional real estate investment
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <Landmark className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Fractional Ownership</CardTitle>
              <CardDescription>
                Own a piece of premium land without the full investment. Start with any amount.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Liquid Trading</CardTitle>
              <CardDescription>Buy and sell land tokens instantly on our peer-to-peer marketplace.</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Blockchain Security</CardTitle>
              <CardDescription>All transactions secured by smart contracts with full transparency.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container px-4 py-16 mx-auto">
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Ready to Start Investing?</h3>
            <p className="mb-6 opacity-90">Connect your wallet and explore available land parcels today</p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/marketplace">Get Started</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
