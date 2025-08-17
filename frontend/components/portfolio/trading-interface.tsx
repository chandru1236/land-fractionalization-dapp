"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, User, DollarSign, Loader2, ShoppingCart } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"
import { useWallet } from "@/hooks/use-wallet"
import { useToast } from "@/hooks/use-toast"
import type { SaleDetails, LandDetails } from "@/lib/contract"

interface MarketSale extends SaleDetails {
  id: number
  landDetails: LandDetails
}

export function TradingInterface() {
  const [sales, setSales] = useState<MarketSale[]>([])
  const [loading, setLoading] = useState(true)
  const [purchasingId, setPurchasingId] = useState<number | null>(null)
  const { address } = useWallet()
  const { toast } = useToast()

  useEffect(() => {
    loadMarketSales()
  }, [])

  const loadMarketSales = async () => {
    try {
      const saleIds = await blockchainService.getActiveSales()
      const salesWithDetails: MarketSale[] = []

      for (const saleId of saleIds) {
        const saleDetails = await blockchainService.getSaleDetails(saleId)
        if (saleDetails.active) {
          const landDetails = await blockchainService.getLandDetails(saleDetails.landId)
          salesWithDetails.push({
            ...saleDetails,
            id: saleId,
            landDetails,
          })
        }
      }

      setSales(salesWithDetails)
    } catch (error) {
      console.error("Failed to load market sales:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePurchase = async (saleId: number, sale: MarketSale) => {
    setPurchasingId(saleId)
    try {
      await blockchainService.buyFromUser(saleId)
      toast({
        title: "Purchase Successful!",
        description: `Successfully purchased ${sale.tokenAmount} tokens from ${sale.landDetails.location}`,
      })
      loadMarketSales() // Refresh the list
    } catch (error) {
      toast({
        title: "Purchase Failed",
        description: error instanceof Error ? error.message : "Transaction failed",
        variant: "destructive",
      })
    } finally {
      setPurchasingId(null)
    }
  }

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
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
          <h2 className="text-2xl font-bold">P2P Marketplace</h2>
          <p className="text-muted-foreground">Buy land tokens directly from other users</p>
        </div>
        <Badge variant="outline">{sales.length} Active Listings</Badge>
      </div>

      {sales.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Active Sales</h3>
            <p className="text-muted-foreground">No users are currently selling their land tokens</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sales.map((sale) => {
            const totalCost = Number.parseFloat(sale.pricePerToken) * sale.tokenAmount
            const isOwnSale = sale.seller.toLowerCase() === address?.toLowerCase()

            return (
              <Card key={sale.id} className={isOwnSale ? "border-primary/50 bg-primary/5" : ""}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {sale.landDetails.location}
                      </CardTitle>
                      <CardDescription>
                        {sale.landDetails.acreage} acres • Sale #{sale.id}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <Badge variant={isOwnSale ? "secondary" : "default"}>
                        {isOwnSale ? "Your Listing" : "Available"}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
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

                    <div>
                      <p className="text-sm text-muted-foreground">Token Amount</p>
                      <p className="font-medium">{sale.tokenAmount} tokens</p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground">Total Cost</p>
                      <p className="font-medium text-lg">{totalCost.toFixed(6)} ETH</p>
                    </div>
                  </div>

                  {isOwnSale ? (
                    <Alert>
                      <AlertDescription>This is your listing. You cannot purchase your own tokens.</AlertDescription>
                    </Alert>
                  ) : (
                    <Button
                      onClick={() => handlePurchase(sale.id, sale)}
                      disabled={purchasingId === sale.id}
                      className="w-full"
                    >
                      {purchasingId === sale.id ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing Purchase...
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          Buy {sale.tokenAmount} Tokens for {totalCost.toFixed(6)} ETH
                        </>
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
