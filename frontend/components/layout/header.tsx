"use client"

import { WalletConnectButton } from "@/components/wallet-connect-button"
import { NetworkStatus } from "@/components/network-status"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Landmark, Menu } from "lucide-react"
import { useWallet } from "@/hooks/use-wallet"
import Link from "next/link"

export function Header() {
  const { isOwner } = useWallet()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo and Brand */}
        <div className="flex items-center gap-2">
          <Landmark className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">LandShare</span>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
            Marketplace
          </Link>
          <Link href="/portfolio" className="text-sm font-medium hover:text-primary transition-colors">
            Portfolio
          </Link>
          {isOwner && (
            <Link href="/admin" className="text-sm font-medium hover:text-primary transition-colors">
              Admin Dashboard
            </Link>
          )}
          <Link href="/help" className="text-sm font-medium hover:text-primary transition-colors">
            Help
          </Link>
        </nav>

        {/* Right side - Network Status and Wallet */}
        <div className="flex items-center gap-3">
          <NetworkStatus className="hidden sm:block" />
          <Separator orientation="vertical" className="h-6 hidden sm:block" />
          <WalletConnectButton />

          {/* Mobile menu button */}
          <Button variant="ghost" size="sm" className="md:hidden">
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
