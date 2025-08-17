"use client"

import { Header } from "@/components/layout/header"
import { WalletGuard } from "@/components/wallet-guard"
import { LandGrid } from "@/components/marketplace/land-grid"
import { SearchFilters } from "@/components/marketplace/search-filters"
import { MarketplaceStats } from "@/components/marketplace/marketplace-stats"
import { useState } from "react"

export interface FilterState {
  search: string
  minPrice: string
  maxPrice: string
  minAcreage: string
  maxAcreage: string
  activeOnly: boolean
}

export default function MarketplacePage() {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    minPrice: "",
    maxPrice: "",
    minAcreage: "",
    maxAcreage: "",
    activeOnly: true,
  })

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container px-4 py-8 mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Land Marketplace</h1>
          <p className="text-muted-foreground">Discover and invest in tokenized land properties</p>
        </div>

        <MarketplaceStats />

        <div className="grid lg:grid-cols-4 gap-8 mt-8">
          <div className="lg:col-span-1">
            <SearchFilters filters={filters} onFiltersChange={setFilters} />
          </div>
          <div className="lg:col-span-3">
            <WalletGuard>
              <LandGrid filters={filters} />
            </WalletGuard>
          </div>
        </div>
      </div>
    </div>
  )
}
