"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { MapPin, TrendingUp, Loader2 } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"
import { useWallet } from "@/hooks/use-wallet"
import { useToast } from "@/hooks/use-toast"
import type { LandDetails } from "@/lib/contract"

interface UserHolding {
  landId: number
  tokenBalance: number
  landDetails: LandDetails
}

export function MyHoldings() {
  const [holdings, setHoldings] = useState<UserHolding[]>([])
  const [loading, setLoading] = useState(true)
  const [listingModal, setListingModal] = useState<{ holding: UserHolding; isOpen: boolean } | null>(null)
  const [listingData, setListingData] = useState({ tokenAmount: "", pricePerToken: "" })
  const [isListing, setIsListing] = useState(false)
  const { address } = useWallet()
  const { toast } = useToast()

  useEffect(() => {
    if (address) {
      loadHoldings()
    }
  }, [address])

  const loadHoldings = async () => {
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
    } catch (error) {
      console.error("Failed to load holdings:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleListForSale = async () => {
    if (!listingModal) return

    const tokenAmount = Number.parseInt(listingData.tokenAmount)
    const pricePerToken = Number.parseFloat(listingData.pricePerToken)

    if (!tokenAmount || !pricePerToken || tokenAmount <= 0 || pricePerToken <= 0) {
      toast({
        title: "Invalid Input",
        description: "Please enter valid amounts",
        variant: "destructive",
      })
      return
    }

    if (tokenAmount > listingModal.holding.tokenBalance) {
      toast({
        title: "Insufficient Tokens",
        description: "You don't have enough tokens to list",
        variant: "destructive",
      })
      return
    }

    setIsListing(true)
    try {
      await blockchainService.listForSale(listingModal.holding.landId, tokenAmount, pricePerToken.toString())
      toast({
        title: "Listed Successfully!",
        description: `${tokenAmount} tokens listed for ${pricePerToken} ETH each`,
      })
      setListingModal(null)
      setListingData({ tokenAmount: "", pricePerToken: "" })
      loadHoldings() // Refresh holdings
    } catch (error) {
      toast({
        title: "Listing Failed",
        description: error instanceof Error ? error.message : "Failed to list tokens",
        variant: "destructive",
      })
    } finally {
      setIsListing(false)
    }
  }

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-3/4"></div>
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

  if (holdings.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Holdings Found</h3>
          <p className="text-muted-foreground">
            You don't own any land tokens yet. Start investing in the marketplace!
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">My Land Holdings</h2>
          <p className="text-muted-foreground">Manage and trade your land token investments</p>
        </div>
        <Badge variant="outline">{holdings.length} Properties</Badge>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {holdings.map((holding) => {
          const totalValue = holding.tokenBalance * Number.parseFloat(holding.landDetails.tokenPrice)

          return (
            <Card key={holding.landId}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-lg">{holding.landDetails.location}</CardTitle>
                  </div>
                  <Badge variant={holding.landDetails.active ? "default" : "secondary"}>
                    {holding.landDetails.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <CardDescription>{holding.landDetails.acreage} acres</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">My Tokens</p>
                    <p className="font-semibold">{holding.tokenBalance}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Token Price</p>
                    <p className="font-semibold">{holding.landDetails.tokenPrice} ETH</p>
                  </div>
                </div>

                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Total Value</p>
                  <p className="text-lg font-bold">{totalValue.toFixed(6)} ETH</p>
                </div>

                <Dialog
                  open={listingModal?.holding.landId === holding.landId && listingModal.isOpen}
                  onOpenChange={(open) => setListingModal(open ? { holding, isOpen: true } : null)}
                >
                  <DialogTrigger asChild>
                    <Button className="w-full">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      List for Sale
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>List Tokens for Sale</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="tokenAmount">Number of Tokens (Max: {holding.tokenBalance})</Label>
                        <Input
                          id="tokenAmount"
                          type="number"
                          min="1"
                          max={holding.tokenBalance}
                          value={listingData.tokenAmount}
                          onChange={(e) => setListingData({ ...listingData, tokenAmount: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="pricePerToken">Price per Token (ETH)</Label>
                        <Input
                          id="pricePerToken"
                          type="number"
                          step="0.001"
                          value={listingData.pricePerToken}
                          onChange={(e) => setListingData({ ...listingData, pricePerToken: e.target.value })}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setListingModal(null)}>
                          Cancel
                        </Button>
                        <Button onClick={handleListForSale} disabled={isListing}>
                          {isListing ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Listing...
                            </>
                          ) : (
                            "List for Sale"
                          )}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
