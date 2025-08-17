"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { MapPin, TrendingUp, DollarSign, Loader2, ExternalLink } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"
import { useToast } from "@/hooks/use-toast"
import type { LandDetails } from "@/lib/contract"

interface LandDetailModalProps {
  land: LandDetails & { id: number }
  isOpen: boolean
  onClose: () => void
}

export function LandDetailModal({ land, isOpen, onClose }: LandDetailModalProps) {
  const [tokenAmount, setTokenAmount] = useState<string>("1")
  const [isPurchasing, setIsPurchasing] = useState(false)
  const { toast } = useToast()

  const totalCost = Number.parseFloat(tokenAmount || "0") * Number.parseFloat(land.tokenPrice)

  const handlePurchase = async () => {
    const amount = Number.parseInt(tokenAmount)
    if (!amount || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid number of tokens to purchase",
        variant: "destructive",
      })
      return
    }

    setIsPurchasing(true)
    try {
      const txHash = await blockchainService.buyFromAdmin(land.id, amount)
      toast({
        title: "Purchase Successful!",
        description: `Successfully purchased ${amount} tokens of ${land.location}`,
      })
      onClose()
      setTokenAmount("1")
    } catch (error) {
      toast({
        title: "Purchase Failed",
        description: error instanceof Error ? error.message : "Transaction failed",
        variant: "destructive",
      })
    } finally {
      setIsPurchasing(false)
    }
  }

  const openMetadata = () => {
    if (land.metadataURL) {
      window.open(land.metadataURL, "_blank")
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                {land.location}
              </DialogTitle>
              <DialogDescription className="mt-1">
                {land.acreage} acres • Land ID: {land.id}
              </DialogDescription>
            </div>
            <Badge variant={land.active ? "default" : "secondary"}>{land.active ? "Active" : "Inactive"}</Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Property Image */}
          <div className="aspect-video bg-muted rounded-lg overflow-hidden">
            <img
              src={`/aerial-land-property.png?height=300&width=500&query=aerial view land property ${land.location}`}
              alt={`Aerial view of ${land.location}`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Property Details */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <DollarSign className="h-6 w-6 mx-auto mb-2 text-primary" />
              <p className="text-sm text-muted-foreground">Token Price</p>
              <p className="text-lg font-bold">{land.tokenPrice} ETH</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <TrendingUp className="h-6 w-6 mx-auto mb-2 text-primary" />
              <p className="text-sm text-muted-foreground">Total Tokens</p>
              <p className="text-lg font-bold">{land.totalTokens}</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <MapPin className="h-6 w-6 mx-auto mb-2 text-primary" />
              <p className="text-sm text-muted-foreground">Acreage</p>
              <p className="text-lg font-bold">{land.acreage}</p>
            </div>
          </div>

          {/* Metadata Link */}
          {land.metadataURL && (
            <div>
              <Button variant="outline" onClick={openMetadata} className="w-full bg-transparent">
                <ExternalLink className="h-4 w-4 mr-2" />
                View Property Documents & Images
              </Button>
            </div>
          )}

          <Separator />

          {/* Purchase Section */}
          {land.active ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Purchase Tokens</h3>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="tokenAmount">Number of Tokens</Label>
                  <Input
                    id="tokenAmount"
                    type="number"
                    min="1"
                    value={tokenAmount}
                    onChange={(e) => setTokenAmount(e.target.value)}
                    placeholder="Enter amount"
                  />
                </div>

                <Alert>
                  <AlertDescription>
                    <div className="flex justify-between items-center">
                      <span>Total Cost:</span>
                      <span className="font-bold">{totalCost.toFixed(6)} ETH</span>
                    </div>
                  </AlertDescription>
                </Alert>

                <Button
                  onClick={handlePurchase}
                  disabled={isPurchasing || !tokenAmount || Number.parseInt(tokenAmount) <= 0}
                  className="w-full"
                >
                  {isPurchasing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing Purchase...
                    </>
                  ) : (
                    `Purchase ${tokenAmount} Token${Number.parseInt(tokenAmount || "0") !== 1 ? "s" : ""}`
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <Alert>
              <AlertDescription>This property is currently inactive and not available for purchase.</AlertDescription>
            </Alert>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
