"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Search, Filter, RotateCcw } from "lucide-react"
import type { FilterState } from "@/app/marketplace/page"

interface SearchFiltersProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
}

export function SearchFilters({ filters, onFiltersChange }: SearchFiltersProps) {
  const updateFilter = (key: keyof FilterState, value: string | boolean) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const resetFilters = () => {
    onFiltersChange({
      search: "",
      minPrice: "",
      maxPrice: "",
      minAcreage: "",
      maxAcreage: "",
      activeOnly: true,
    })
  }

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <CardTitle className="text-lg">Filters</CardTitle>
          </div>
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3 w-3 mr-1" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Location</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Enter location..."
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Price Range */}
        <div className="space-y-3">
          <Label>Token Price Range (ETH)</Label>
          <div className="grid grid-cols-2 gap-2">
            <Input
              placeholder="Min"
              type="number"
              step="0.001"
              value={filters.minPrice}
              onChange={(e) => updateFilter("minPrice", e.target.value)}
            />
            <Input
              placeholder="Max"
              type="number"
              step="0.001"
              value={filters.maxPrice}
              onChange={(e) => updateFilter("maxPrice", e.target.value)}
            />
          </div>
        </div>

        {/* Acreage Range */}
        <div className="space-y-3">
          <Label>Acreage Range</Label>
          <div className="grid grid-cols-2 gap-2">
            <Input
              placeholder="Min acres"
              type="number"
              step="0.1"
              value={filters.minAcreage}
              onChange={(e) => updateFilter("minAcreage", e.target.value)}
            />
            <Input
              placeholder="Max acres"
              type="number"
              step="0.1"
              value={filters.maxAcreage}
              onChange={(e) => updateFilter("maxAcreage", e.target.value)}
            />
          </div>
        </div>

        {/* Active Only Toggle */}
        <div className="flex items-center justify-between">
          <Label htmlFor="activeOnly" className="text-sm font-medium">
            Active Properties Only
          </Label>
          <Switch
            id="activeOnly"
            checked={filters.activeOnly}
            onCheckedChange={(checked) => updateFilter("activeOnly", checked)}
          />
        </div>
      </CardContent>
    </Card>
  )
}
