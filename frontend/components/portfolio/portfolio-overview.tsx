"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, DollarSign, Landmark, PieChart } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"
import { useWallet } from "@/hooks/use-wallet"
import type { LandDetails } from "@/lib/contract"

interface PortfolioStats {
  totalValue: number
  totalHoldings: number
  uniqueProperties: number
  averageTokenPrice: number
}

interface UserHolding {
  landId: number
  tokenBalance: number
  landDetails: LandDetails
}

export function PortfolioOverview() {
  const [stats, setStats] = useState<PortfolioStats>({
    totalValue: 0,
    totalHoldings: 0,
    uniqueProperties: 0,
    averageTokenPrice: 0,
  })
  const [holdings, setHoldings] = useState<UserHolding[]>([])
  const [loading, setLoading] = useState(true)
  const { address } = useWallet()

  useEffect(() => {
    if (address) {
      loadPortfolioData()
    }
  }, [address])

  const loadPortfolioData = async () => {
    if (!address) return

    try {
      const landIds = await blockchainService.getAllLands()
      const userHoldings: UserHolding[] = []

      for (const landId of landIds) {
        const balance = await blockchainService.getUserTokenBalance(address, landId)
        if (balance > 0) {
          const landDetails = await blockchainService.getLandDetails(landId)
          userHoldings.push({
            landId,
            tokenBalance: balance,
            landDetails,
          })
        }
      }

      setHoldings(userHoldings)

      // Calculate portfolio stats
      const totalHoldings = userHoldings.reduce((sum, holding) => sum + holding.tokenBalance, 0)
      const totalValue = userHoldings.reduce(
        (sum, holding) => sum + holding.tokenBalance * Number.parseFloat(holding.landDetails.tokenPrice),
        0,
      )
      const averageTokenPrice = totalHoldings > 0 ? totalValue / totalHoldings : 0

      setStats({
        totalValue,
        totalHoldings,
        uniqueProperties: userHoldings.length,
        averageTokenPrice,
      })
    } catch (error) {
      console.error("Failed to load portfolio data:", error)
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
        <div className="text-2xl font-bold">{loading ? "..." : value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
        {trend && (
          <div className="flex items-center mt-2">
            {trend > 0 ? (
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
            )}
            <span className={`text-xs ${trend > 0 ? "text-green-500" : "text-red-500"}`}>
              {Math.abs(trend)}% from last month
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Portfolio Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Portfolio Value"
          value={`${stats.totalValue.toFixed(4)} ETH`}
          description="Current market value"
          icon={DollarSign}
          trend={5.2}
        />
        <StatCard
          title="Total Token Holdings"
          value={stats.totalHoldings}
          description="Across all properties"
          icon={PieChart}
        />
        <StatCard
          title="Properties Owned"
          value={stats.uniqueProperties}
          description="Unique land parcels"
          icon={Landmark}
        />
        <StatCard
          title="Average Token Price"
          value={`${stats.averageTokenPrice.toFixed(4)} ETH`}
          description="Weighted average"
          icon={TrendingUp}
          trend={2.1}
        />
      </div>

      {/* Top Holdings */}
      <Card>
        <CardHeader>
          <CardTitle>Top Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg animate-pulse">
                  <div className="space-y-1">
                    <div className="h-4 bg-muted-foreground/20 rounded w-32"></div>
                    <div className="h-3 bg-muted-foreground/20 rounded w-20"></div>
                  </div>
                  <div className="h-4 bg-muted-foreground/20 rounded w-16"></div>
                </div>
              ))}
            </div>
          ) : holdings.length === 0 ? (
            <div className="text-center py-8">
              <Landmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Holdings Yet</h3>
              <p className="text-muted-foreground">Start investing in land tokens to build your portfolio</p>
            </div>
          ) : (
            <div className="space-y-3">
              {holdings
                .sort((a, b) => {
                  const aValue = a.tokenBalance * Number.parseFloat(a.landDetails.tokenPrice)
                  const bValue = b.tokenBalance * Number.parseFloat(b.landDetails.tokenPrice)
                  return bValue - aValue
                })
                .slice(0, 5)
                .map((holding) => {
                  const value = holding.tokenBalance * Number.parseFloat(holding.landDetails.tokenPrice)
                  const percentage = stats.totalValue > 0 ? (value / stats.totalValue) * 100 : 0

                  return (
                    <div key={holding.landId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium">{holding.landDetails.location}</p>
                        <p className="text-sm text-muted-foreground">
                          {holding.tokenBalance} tokens • {holding.landDetails.acreage} acres
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{value.toFixed(4)} ETH</p>
                        <Badge variant="outline" className="text-xs">
                          {percentage.toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
