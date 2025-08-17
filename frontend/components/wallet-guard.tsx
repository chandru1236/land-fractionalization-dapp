"use client"

import type { ReactNode } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { WalletConnectButton } from "@/components/wallet-connect-button"
import { NetworkStatus } from "@/components/network-status"
import { Wallet } from "lucide-react"
import { useWallet } from "@/hooks/use-wallet"

interface WalletGuardProps {
  children: ReactNode
  requireOwner?: boolean
}

export function WalletGuard({ children, requireOwner = false }: WalletGuardProps) {
  const { isConnected, isOwner, address } = useWallet()

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Wallet className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Connect Your Wallet</CardTitle>
            <CardDescription>Please connect your wallet to access this feature</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <NetworkStatus />
            <WalletConnectButton />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (requireOwner && !isOwner) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>This area is restricted to contract owners only.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Connected as: {address}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
