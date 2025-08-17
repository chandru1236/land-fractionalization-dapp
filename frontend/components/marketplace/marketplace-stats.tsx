"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Landmark, DollarSign, Users } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"

interface MarketStats {
  totalProperties: number
  activeProperties: number
  averagePrice: string
  totalVolume: string
}

export function MarketplaceStats() {
  const [stats, setStats] = useState<MarketStats>({
    totalProperties: 0,
    activeProperties: 0,
    averagePrice: "0",
    totalVolume: "0",
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const landIds = await blockchainService.getAllLands()
      const landDetails = await Promise.all(
        landIds.map(async (id) => {
          const details = await blockchainService.getLandDetails(id)
          return details
        }),
      )

      const activeProperties = landDetails.filter((land) => land.active)
      const totalPrices = activeProperties.reduce((sum, land) => sum + Number.parseFloat(land.tokenPrice), 0)
      const averagePrice = activeProperties.length > 0 ? (totalPrices / activeProperties.length).toFixed(4) : "0"

      // Mock total volume calculation (in a real app, you'd track this from events)
      const totalVolume = (activeProperties.length * 0.5).toFixed(2)

      setStats({
        totalProperties: landDetails.length,
        activeProperties: activeProperties.length,
        averagePrice,
        totalVolume,
      })
    } catch (error) {
      console.error("Failed to load marketplace stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ title, value, description, icon: Icon }: any) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{loading ? "..." : value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Properties"
        value={stats.totalProperties}
        description="Tokenized land parcels"
        icon={Landmark}
      />
      <StatCard
        title="Active Listings"
        value={stats.activeProperties}
        description="Available for purchase"
        icon={TrendingUp}
      />
      <StatCard
        title="Average Token Price"
        value={`${stats.averagePrice} ETH`}
        description="Across all active properties"
        icon={DollarSign}
      />
      <StatCard
        title="Trading Volume"
        value={`${stats.totalVolume} ETH`}
        description="Total marketplace activity"
        icon={Users}
      />
    </div>
  )
}
