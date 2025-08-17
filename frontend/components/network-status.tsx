"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Wifi, WifiOff } from "lucide-react"
import { CONTRACT_CONFIG } from "@/lib/contract"
import { blockchainService } from "@/lib/blockchain-utils"

interface NetworkStatusProps {
  className?: string
}

export function NetworkStatus({ className }: NetworkStatusProps) {
  const [currentChainId, setCurrentChainId] = useState<number | null>(null)
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(true)
  const [isSwitching, setIsSwitching] = useState(false)

  useEffect(() => {
    const checkNetwork = async () => {
      if (typeof window !== "undefined" && window.ethereum) {
        try {
          const chainId = await window.ethereum.request({ method: "eth_chainId" })
          const numericChainId = Number.parseInt(chainId, 16)
          setCurrentChainId(numericChainId)
          setIsCorrectNetwork(numericChainId === CONTRACT_CONFIG.chainId)
        } catch (error) {
          console.error("Failed to get chain ID:", error)
        }
      }
    }

    checkNetwork()

    // Listen for network changes
    if (typeof window !== "undefined" && window.ethereum) {
      const handleChainChanged = (chainId: string) => {
        const numericChainId = Number.parseInt(chainId, 16)
        setCurrentChainId(numericChainId)
        setIsCorrectNetwork(numericChainId === CONTRACT_CONFIG.chainId)
      }

      window.ethereum.on("chainChanged", handleChainChanged)
      return () => {
        window.ethereum.removeListener("chainChanged", handleChainChanged)
      }
    }
  }, [])

  const handleSwitchNetwork = async () => {
    setIsSwitching(true)
    try {
      await blockchainService.switchNetwork()
    } catch (error) {
      console.error("Failed to switch network:", error)
    } finally {
      setIsSwitching(false)
    }
  }

  const getNetworkName = (chainId: number) => {
    switch (chainId) {
      case 1:
        return "Ethereum Mainnet"
      case 11155111:
        return "Sepolia Testnet"
      case 137:
        return "Polygon"
      case 80001:
        return "Mumbai Testnet"
      default:
        return `Chain ${chainId}`
    }
  }

  if (currentChainId === null) {
    return (
      <Badge variant="outline" className={className}>
        <WifiOff className="h-3 w-3 mr-1" />
        No Network
      </Badge>
    )
  }

  if (!isCorrectNetwork) {
    return (
      <div className={className}>
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="flex items-center justify-between">
            <span className="text-yellow-800">
              Wrong network. Please switch to {getNetworkName(CONTRACT_CONFIG.chainId)}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={handleSwitchNetwork}
              disabled={isSwitching}
              className="ml-2 bg-transparent"
            >
              {isSwitching ? "Switching..." : "Switch Network"}
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <Badge variant="outline" className={`${className} text-green-700 border-green-200 bg-green-50`}>
      <Wifi className="h-3 w-3 mr-1" />
      {getNetworkName(currentChainId)}
    </Badge>
  )
}
