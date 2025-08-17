"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, DollarSign, Landmark, Users } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"

interface PlatformStats {
  totalLands: number
  contractBalance: string
  platformFee: number
  activeSales: number
}

export function FinancialOverview() {
  const [stats, setStats] = useState<PlatformStats>({
    totalLands: 0,
    contractBalance: "0",
    platformFee: 0,
    activeSales: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const [lands, balance, fee, sales] = await Promise.all([
        blockchainService.getAllLands(),
        blockchainService.getContractBalance(),
        blockchainService.getPlatformFee(),
        blockchainService.getActiveSales(),
      ])

      setStats({
        totalLands: lands.length,
        contractBalance: balance,
        platformFee: fee,
        activeSales: sales.length,
      })
    } catch (error) {
      console.error("Failed to load stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ title, value, description, icon: Icon, trend }: any) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
        {trend && (
          <Badge variant="secondary" className="mt-2">
            {trend}
          </Badge>
        )}
      </CardContent>
    </Card>
  )

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-2/3"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-muted rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Platform Overview</h2>
        <p className="text-muted-foreground">Key metrics and financial data for your platform</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Properties"
          value={stats.totalLands}
          description="Tokenized land parcels"
          icon={Landmark}
          trend={stats.totalLands > 0 ? "Active" : "Getting Started"}
        />

        <StatCard
          title="Contract Balance"
          value={`${stats.contractBalance} ETH`}
          description="Available for withdrawal"
          icon={DollarSign}
          trend={Number.parseFloat(stats.contractBalance) > 0 ? "Earning" : "No Earnings"}
        />

        <StatCard
          title="Platform Fee"
          value={`${stats.platformFee}%`}
          description="Current transaction fee"
          icon={TrendingUp}
        />

        <StatCard
          title="Active Sales"
          value={stats.activeSales}
          description="P2P marketplace listings"
          icon={Users}
          trend={stats.activeSales > 0 ? "Active Market" : "No Sales"}
        />
      </div>
    </div>
  )
}
