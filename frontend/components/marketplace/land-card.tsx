"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, TrendingUp, Eye } from "lucide-react"
import { LandDetailModal } from "@/components/marketplace/land-detail-modal"
import type { LandDetails } from "@/lib/contract"

interface LandCardProps {
  land: LandDetails & { id: number }
}

export function LandCard({ land }: LandCardProps) {
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  return (
    <>
      <Card className={`transition-all hover:shadow-lg ${!land.active ? "opacity-60" : ""}`}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 flex-1">
              <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <CardTitle className="text-lg line-clamp-2">{land.location}</CardTitle>
            </div>
            <Badge variant={land.active ? "default" : "secondary"} className="ml-2">
              {land.active ? "Active" : "Inactive"}
            </Badge>
          </div>
          <CardDescription>{land.acreage} acres</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Property Image Placeholder */}
          <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
            <img
              src={`/placeholder-wpvyz.png?height=200&width=300&query=land property ${land.location}`}
              alt={`Land property at ${land.location}`}
              className="w-full h-full object-cover rounded-lg"
            />
          </div>

          {/* Property Stats */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Token Price</p>
              <p className="font-semibold">{land.tokenPrice} ETH</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Tokens</p>
              <p className="font-semibold">{land.totalTokens}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsDetailOpen(true)} className="flex-1">
              <Eye className="h-3 w-3 mr-1" />
              View Details
            </Button>
            {land.active && (
              <Button size="sm" className="flex-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                Buy Tokens
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <LandDetailModal land={land} isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} />
    </>
  )
}
