"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { DollarSign, Wallet, Settings, AlertTriangle } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"
import { useToast } from "@/hooks/use-toast"
import { useWallet } from "@/hooks/use-wallet"

export function PlatformSettings() {
  const [platformFee, setPlatformFee] = useState<number>(0)
  const [newFee, setNewFee] = useState<string>("")
  const [contractBalance, setContractBalance] = useState<string>("0")
  const [newOwner, setNewOwner] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const { address } = useWallet()

  useEffect(() => {
    loadPlatformData()
  }, [])

  const loadPlatformData = async () => {
    try {
      const [fee, balance] = await Promise.all([
        blockchainService.getPlatformFee(),
        blockchainService.getContractBalance(),
      ])
      setPlatformFee(fee)
      setContractBalance(balance)
      setNewFee(fee.toString())
    } catch (error) {
      console.error("Failed to load platform data:", error)
      toast({
        title: "Error",
        description: "Failed to load platform settings",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFeeUpdate = async () => {
    const feeValue = Number.parseFloat(newFee)
    if (isNaN(feeValue) || feeValue < 0 || feeValue > 10) {
      toast({
        title: "Invalid Fee",
        description: "Platform fee must be between 0% and 10%",
        variant: "destructive",
      })
      return
    }

    try {
      await blockchainService.setPlatformFee(feeValue)
      toast({
        title: "Fee Updated",
        description: `Platform fee set to ${feeValue}%`,
      })
      loadPlatformData()
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update fee",
        variant: "destructive",
      })
    }
  }

  const handleWithdrawFees = async () => {
    try {
      await blockchainService.withdrawFees()
      toast({
        title: "Withdrawal Initiated",
        description: "Contract fees are being withdrawn to your wallet",
      })
      loadPlatformData()
    } catch (error) {
      toast({
        title: "Withdrawal Failed",
        description: error instanceof Error ? error.message : "Failed to withdraw fees",
        variant: "destructive",
      })
    }
  }

  const handleOwnershipTransfer = async () => {
    if (!newOwner || newOwner === address) {
      toast({
        title: "Invalid Address",
        description: "Please enter a valid new owner address",
        variant: "destructive",
      })
      return
    }

    try {
      await blockchainService.transferOwnership(newOwner)
      toast({
        title: "Ownership Transfer Initiated",
        description: "Contract ownership is being transferred",
      })
      setNewOwner("")
    } catch (error) {
      toast({
        title: "Transfer Failed",
        description: error instanceof Error ? error.message : "Failed to transfer ownership",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-5 bg-muted rounded w-1/3"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
            </CardHeader>
            <CardContent>
              <div className="h-10 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Platform Fee Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            <CardTitle>Platform Fee Settings</CardTitle>
          </div>
          <CardDescription>Set the platform fee percentage (maximum 10%) charged on transactions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Label htmlFor="platformFee">Current Fee: {platformFee}%</Label>
              <Input
                id="platformFee"
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={newFee}
                onChange={(e) => setNewFee(e.target.value)}
                placeholder="Enter new fee percentage"
              />
            </div>
            <Button onClick={handleFeeUpdate} className="mt-6">
              Update Fee
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Financial Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            <CardTitle>Financial Management</CardTitle>
          </div>
          <CardDescription>Manage platform earnings and contract balance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Contract Balance</p>
              <p className="text-2xl font-bold">{contractBalance} ETH</p>
            </div>
            <Button onClick={handleWithdrawFees} disabled={contractBalance === "0"}>
              Withdraw Fees
            </Button>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Ownership Transfer */}
      <Card className="border-destructive/20">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-destructive" />
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
          </div>
          <CardDescription>Irreversible actions that affect contract ownership</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              Transferring ownership will permanently give control of this contract to another address. This action
              cannot be undone.
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label htmlFor="newOwner">New Owner Address</Label>
            <div className="flex gap-2">
              <Input
                id="newOwner"
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                placeholder="0x..."
                className="flex-1"
              />
              <Button variant="destructive" onClick={handleOwnershipTransfer} disabled={!newOwner}>
                Transfer Ownership
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
