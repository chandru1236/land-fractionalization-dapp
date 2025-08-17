"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { MapPin, Edit } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"
import { useToast } from "@/hooks/use-toast"
import type { LandDetails } from "@/lib/contract"
import { Landmark } from "lucide-react" // Import Landmark component

export function LandManagement() {
  const [lands, setLands] = useState<(LandDetails & { id: number })[]>([])
  const [loading, setLoading] = useState(true)
  const [editingLand, setEditingLand] = useState<{ id: number; price: string } | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    loadLands()
  }, [])

  const loadLands = async () => {
    try {
      const landIds = await blockchainService.getAllLands()
      const landDetails = await Promise.all(
        landIds.map(async (id) => {
          const details = await blockchainService.getLandDetails(id)
          return { ...details, id }
        }),
      )
      setLands(landDetails)
    } catch (error) {
      console.error("Failed to load lands:", error)
      toast({
        title: "Error",
        description: "Failed to load land properties",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStatusToggle = async (landId: number, currentStatus: boolean) => {
    try {
      await blockchainService.setLandStatus(landId, !currentStatus)
      toast({
        title: "Status Updated",
        description: `Land ${landId} is now ${!currentStatus ? "active" : "inactive"}`,
      })
      loadLands() // Refresh the list
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update status",
        variant: "destructive",
      })
    }
  }

  const handlePriceUpdate = async () => {
    if (!editingLand) return

    try {
      await blockchainService.setTokenPrice(editingLand.id, editingLand.price)
      toast({
        title: "Price Updated",
        description: `Token price updated to ${editingLand.price} ETH`,
      })
      setEditingLand(null)
      loadLands() // Refresh the list
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update price",
        variant: "destructive",
      })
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Land Properties</h2>
          <p className="text-muted-foreground">Manage your tokenized land parcels</p>
        </div>
        <Badge variant="outline">{lands.length} Properties</Badge>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lands.map((land) => (
          <Card key={land.id} className={land.active ? "" : "opacity-60"}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-lg">{land.location}</CardTitle>
                </div>
                <Badge variant={land.active ? "default" : "secondary"}>{land.active ? "Active" : "Inactive"}</Badge>
              </div>
              <CardDescription>{land.acreage} acres</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Token Price:</span>
                <span className="font-medium">{land.tokenPrice} ETH</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Tokens:</span>
                <span className="font-medium">{land.totalTokens}</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-2">
                  <Switch checked={land.active} onCheckedChange={() => handleStatusToggle(land.id, land.active)} />
                  <Label className="text-sm">Active</Label>
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingLand({ id: land.id, price: land.tokenPrice })}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit Price
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Update Token Price</DialogTitle>
                      <DialogDescription>Set a new price for tokens of {land.location}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="newPrice">New Price (ETH)</Label>
                        <Input
                          id="newPrice"
                          type="number"
                          step="0.001"
                          value={editingLand?.price || ""}
                          onChange={(e) => setEditingLand((prev) => (prev ? { ...prev, price: e.target.value } : null))}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setEditingLand(null)}>
                          Cancel
                        </Button>
                        <Button onClick={handlePriceUpdate}>Update Price</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {lands.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Landmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Land Properties</h3>
            <p className="text-muted-foreground">Start by tokenizing your first land parcel</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
