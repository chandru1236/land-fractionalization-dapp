"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowUpRight, ArrowDownLeft, Search, ExternalLink, History } from "lucide-react"
import { useWallet } from "@/hooks/use-wallet"

interface Transaction {
  id: string
  type: "purchase" | "sale" | "listing"
  landId: number
  landLocation: string
  tokenAmount: number
  price: string
  timestamp: number
  txHash: string
  status: "completed" | "pending" | "failed"
}

export function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const { address } = useWallet()

  useEffect(() => {
    if (address) {
      loadTransactionHistory()
    }
  }, [address])

  useEffect(() => {
    applyFilters()
  }, [transactions, searchTerm, typeFilter])

  const loadTransactionHistory = async () => {
    // Mock transaction data - in a real app, you'd fetch from blockchain events or a backend
    const mockTransactions: Transaction[] = [
      {
        id: "1",
        type: "purchase",
        landId: 1,
        landLocation: "Austin, TX - Premium Downtown Plot",
        tokenAmount: 10,
        price: "0.1",
        timestamp: Date.now() - 86400000, // 1 day ago
        txHash: "0x1234567890abcdef1234567890abcdef12345678",
        status: "completed",
      },
      {
        id: "2",
        type: "sale",
        landId: 2,
        landLocation: "Miami, FL - Beachfront Property",
        tokenAmount: 5,
        price: "0.15",
        timestamp: Date.now() - 172800000, // 2 days ago
        txHash: "0xabcdef1234567890abcdef1234567890abcdef12",
        status: "completed",
      },
      {
        id: "3",
        type: "listing",
        landId: 1,
        landLocation: "Austin, TX - Premium Downtown Plot",
        tokenAmount: 3,
        price: "0.12",
        timestamp: Date.now() - 259200000, // 3 days ago
        txHash: "0x567890abcdef1234567890abcdef1234567890ab",
        status: "completed",
      },
    ]

    setTransactions(mockTransactions)
    setLoading(false)
  }

  const applyFilters = () => {
    let filtered = [...transactions]

    if (searchTerm) {
      filtered = filtered.filter(
        (tx) =>
          tx.landLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.txHash.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (typeFilter !== "all") {
      filtered = filtered.filter((tx) => tx.type === typeFilter)
    }

    setFilteredTransactions(filtered)
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatTxHash = (hash: string) => {
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`
  }

  const openEtherscan = (txHash: string) => {
    window.open(`https://etherscan.io/tx/${txHash}`, "_blank")
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "purchase":
        return <ArrowDownLeft className="h-4 w-4 text-green-500" />
      case "sale":
        return <ArrowUpRight className="h-4 w-4 text-blue-500" />
      case "listing":
        return <ArrowUpRight className="h-4 w-4 text-orange-500" />
      default:
        return <History className="h-4 w-4" />
    }
  }

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "purchase":
        return "text-green-600 bg-green-50 border-green-200"
      case "sale":
        return "text-blue-600 bg-blue-50 border-blue-200"
      case "listing":
        return "text-orange-600 bg-orange-50 border-orange-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-48"></div>
                  <div className="h-3 bg-muted rounded w-32"></div>
                </div>
                <div className="h-4 bg-muted rounded w-20"></div>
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
          <h2 className="text-2xl font-bold">Transaction History</h2>
          <p className="text-muted-foreground">Track all your land token transactions</p>
        </div>
        <Badge variant="outline">{transactions.length} Transactions</Badge>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by location or transaction hash..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Transaction Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="purchase">Purchases</SelectItem>
                <SelectItem value="sale">Sales</SelectItem>
                <SelectItem value="listing">Listings</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Transaction List */}
      {filteredTransactions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Transactions Found</h3>
            <p className="text-muted-foreground">
              {transactions.length === 0
                ? "You haven't made any transactions yet"
                : "Try adjusting your search filters"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredTransactions.map((tx) => (
            <Card key={tx.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
                      {getTransactionIcon(tx.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{tx.landLocation}</h3>
                        <Badge className={getTransactionColor(tx.type)} variant="outline">
                          {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {tx.tokenAmount} tokens • {formatDate(tx.timestamp)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{tx.price} ETH</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant={tx.status === "completed" ? "default" : "secondary"} className="text-xs">
                        {tx.status}
                      </Badge>
                      <Button variant="ghost" size="sm" onClick={() => openEtherscan(tx.txHash)}>
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
