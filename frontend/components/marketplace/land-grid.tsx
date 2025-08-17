"use client"

import { useState, useEffect } from "react"
import { LandCard } from "@/components/marketplace/land-card"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Landmark, Loader2 } from "lucide-react"
import { blockchainService } from "@/lib/blockchain-utils"
import type { LandDetails } from "@/lib/contract"
import type { FilterState } from "@/app/marketplace/page"

interface LandGridProps {
  filters: FilterState
}

export function LandGrid({ filters }: LandGridProps) {
  const [lands, setLands] = useState<(LandDetails & { id: number })[]>([])
  const [loading, setLoading] = useState(true)
  const [filteredLands, setFilteredLands] = useState<(LandDetails & { id: number })[]>([])

  useEffect(() => {
    loadLands()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [lands, filters])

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
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...lands]

    // Filter by search term
    if (filters.search) {
      filtered = filtered.filter((land) => land.location.toLowerCase().includes(filters.search.toLowerCase()))
    }

    // Filter by price range
    if (filters.minPrice) {
      filtered = filtered.filter((land) => Number.parseFloat(land.tokenPrice) >= Number.parseFloat(filters.minPrice))
    }
    if (filters.maxPrice) {
      filtered = filtered.filter((land) => Number.parseFloat(land.tokenPrice) <= Number.parseFloat(filters.maxPrice))
    }

    // Filter by acreage range
    if (filters.minAcreage) {
      filtered = filtered.filter((land) => land.acreage >= Number.parseFloat(filters.minAcreage))
    }
    if (filters.maxAcreage) {
      filtered = filtered.filter((land) => land.acreage <= Number.parseFloat(filters.maxAcreage))
    }

    // Filter by active status
    if (filters.activeOnly) {
      filtered = filtered.filter((land) => land.active)
    }

    setFilteredLands(filtered)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading properties...</p>
        </div>
      </div>
    )
  }

  if (filteredLands.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <Landmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Properties Found</h3>
          <p className="text-muted-foreground mb-4">
            {lands.length === 0 ? "No land properties have been tokenized yet" : "Try adjusting your search filters"}
          </p>
          {filteredLands.length !== lands.length && (
            <Badge variant="outline">{lands.length} total properties available</Badge>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredLands.length} of {lands.length} properties
        </p>
        <Badge variant="outline">{filteredLands.filter((land) => land.active).length} Active</Badge>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredLands.map((land) => (
          <LandCard key={land.id} land={land} />
        ))}
      </div>
    </div>
  )
}
