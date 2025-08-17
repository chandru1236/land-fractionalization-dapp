"use client"

import { Header } from "@/components/layout/header"
import { WalletGuard } from "@/components/wallet-guard"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TokenizeLandForm } from "@/components/admin/tokenize-land-form"
import { LandManagement } from "@/components/admin/land-management"
import { PlatformSettings } from "@/components/admin/platform-settings"
import { SalesOverview } from "@/components/admin/sales-overview"
import { FinancialOverview } from "@/components/admin/financial-overview"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Settings, Landmark, TrendingUp, DollarSign, BarChart3 } from "lucide-react"

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <WalletGuard requireOwner>
        <div className="container px-4 py-8 mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage your land fractionalization platform</p>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">
                <BarChart3 className="h-4 w-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="tokenize">
                <Landmark className="h-4 w-4 mr-2" />
                Tokenize Land
              </TabsTrigger>
              <TabsTrigger value="manage">
                <Settings className="h-4 w-4 mr-2" />
                Manage Properties
              </TabsTrigger>
              <TabsTrigger value="sales">
                <TrendingUp className="h-4 w-4 mr-2" />
                Sales Overview
              </TabsTrigger>
              <TabsTrigger value="settings">
                <DollarSign className="h-4 w-4 mr-2" />
                Platform Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <FinancialOverview />
            </TabsContent>

            <TabsContent value="tokenize" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tokenize New Land Property</CardTitle>
                  <CardDescription>Add a new land parcel to the platform and create tradeable tokens</CardDescription>
                </CardHeader>
                <CardContent>
                  <TokenizeLandForm />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="manage" className="space-y-6">
              <LandManagement />
            </TabsContent>

            <TabsContent value="sales" className="space-y-6">
              <SalesOverview />
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <PlatformSettings />
            </TabsContent>
          </Tabs>
        </div>
      </WalletGuard>
    </div>
  )
}
