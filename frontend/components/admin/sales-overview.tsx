"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, User, DollarSign, Calendar } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"
import type { SaleDetails } from "@/lib/contract"

export function SalesOverview() {
  const [sales, setSales] = useState<(SaleDetails & { id: number })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSales()
  }, [])

  const loadSales = async () => {
    try {
      const saleIds = await blockchainService.getActiveSales()
      const salesDetails = await Promise.all(
        saleIds.map(async (id) => {
          const details = await blockchainService.getSaleDetails(id)
          return { ...details, id }
        }),
      )
      setSales(salesDetails)
    } catch (error) {
      console.error("Failed to load sales:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-1/3"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-3 bg-muted rounded"></div>
                <div className="h-3 bg-muted rounded w-2/3"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Active Sales</h2>
          <p className="text-muted-foreground">Monitor peer-to-peer marketplace activity</p>
        </div>
        <Badge variant="outline">{sales.length} Active Listings</Badge>
      </div>

      {sales.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Active Sales</h3>
            <p className="text-muted-foreground">Users haven't listed any tokens for sale yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sales.map((sale) => (
            <Card key={sale.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">Sale #{sale.id}</CardTitle>
                    <CardDescription>Land ID: {sale.landId}</CardDescription>
                  </div>
                  <Badge variant={sale.active ? "default" : "secondary"}>{sale.active ? "Active" : "Completed"}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Seller</p>
                      <p className="font-medium">{formatAddress(sale.seller)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Price per Token</p>
                      <p className="font-medium">{sale.pricePerToken} ETH</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Token Amount</p>
                      <p className="font-medium">{sale.tokenAmount} tokens</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Value</p>
                      <p className="font-medium">
                        {(Number.parseFloat(sale.pricePerToken) * sale.tokenAmount).toFixed(4)} ETH
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
