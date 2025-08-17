"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Upload, MapPin } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"
import { useToast } from "@/hooks/use-toast"

interface LandFormData {
  location: string
  acreage: string
  description: string
  metadataURL: string
  initialPrice: string
}

export function TokenizeLandForm() {
  const [formData, setFormData] = useState<LandFormData>({
    location: "",
    acreage: "",
    description: "",
    metadataURL: "",
    initialPrice: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [txHash, setTxHash] = useState<string | null>(null)
  const { toast } = useToast()

  const handleInputChange = (field: keyof LandFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.location || !formData.acreage || !formData.initialPrice) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    setTxHash(null)

    try {
      // First tokenize the land
      const tokenizeTxHash = await blockchainService.tokenizeLand(
        formData.location,
        Number.parseFloat(formData.acreage),
        formData.metadataURL || `{"description": "${formData.description}"}`,
      )

      toast({
        title: "Land Tokenization Initiated",
        description: "Transaction submitted. Setting initial price...",
      })

      // Wait a moment for the tokenization to be processed
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Then set the initial token price (assuming landId increments)
      // In a real implementation, you'd get the landId from the transaction receipt
      const landId = Date.now() % 1000 // Mock landId for demo
      await blockchainService.setTokenPrice(landId, formData.initialPrice)

      setTxHash(tokenizeTxHash)
      toast({
        title: "Success!",
        description: "Land has been successfully tokenized and price set",
      })

      // Reset form
      setFormData({
        location: "",
        acreage: "",
        description: "",
        metadataURL: "",
        initialPrice: "",
      })
    } catch (error) {
      console.error("Tokenization failed:", error)
      toast({
        title: "Tokenization Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="location">Location *</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="location"
                placeholder="e.g., 123 Main St, Austin, TX"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="acreage">Acreage *</Label>
            <Input
              id="acreage"
              type="number"
              step="0.01"
              placeholder="e.g., 5.25"
              value={formData.acreage}
              onChange={(e) => handleInputChange("acreage", e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="initialPrice">Initial Token Price (ETH) *</Label>
            <Input
              id="initialPrice"
              type="number"
              step="0.001"
              placeholder="e.g., 0.1"
              value={formData.initialPrice}
              onChange={(e) => handleInputChange("initialPrice", e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the land property, its features, and potential..."
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="metadataURL">Metadata URL (Optional)</Label>
            <div className="relative">
              <Upload className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="metadataURL"
                placeholder="https://ipfs.io/ipfs/..."
                value={formData.metadataURL}
                onChange={(e) => handleInputChange("metadataURL", e.target.value)}
                className="pl-10"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              IPFS URL containing property images, documents, and additional metadata
            </p>
          </div>
        </div>
      </div>

      {txHash && (
        <Alert className="border-green-200 bg-green-50">
          <AlertDescription className="text-green-800">
            Transaction successful! Hash: {txHash.slice(0, 10)}...{txHash.slice(-8)}
          </AlertDescription>
        </Alert>
      )}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Tokenizing Land...
          </>
        ) : (
          "Tokenize Land Property"
        )}
      </Button>
    </form>
  )
}
