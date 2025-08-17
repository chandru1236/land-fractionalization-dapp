"use client"

import { Header } from "@/components/layout/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { HelpCircle, Book, MessageCircle, ExternalLink } from "lucide-react"

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container px-4 py-8 mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">Help & Support</h1>
          <p className="text-muted-foreground">Learn how to use LandShare and get the most out of your investments</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Quick Start Guide */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Book className="h-5 w-5" />
                  Getting Started
                </CardTitle>
                <CardDescription>Learn the basics of land fractionalization</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="wallet">
                    <AccordionTrigger>How do I connect my wallet?</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2">
                        <p>To connect your wallet:</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>Click the "Connect Wallet" button in the top right</li>
                          <li>Select MetaMask or your preferred wallet</li>
                          <li>Approve the connection request</li>
                          <li>Ensure you're on the correct network</li>
                        </ol>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="buying">
                    <AccordionTrigger>How do I buy land tokens?</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2">
                        <p>To purchase land tokens:</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>Browse available properties in the Marketplace</li>
                          <li>Click "View Details" on a property you're interested in</li>
                          <li>Enter the number of tokens you want to buy</li>
                          <li>Review the total cost and confirm the transaction</li>
                          <li>Wait for blockchain confirmation</li>
                        </ol>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="selling">
                    <AccordionTrigger>How do I sell my tokens?</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2">
                        <p>To sell your land tokens:</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>Go to your Portfolio and select "My Holdings"</li>
                          <li>Find the property you want to sell</li>
                          <li>Click "List for Sale"</li>
                          <li>Set your price and number of tokens</li>
                          <li>Confirm the listing transaction</li>
                        </ol>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="fees">
                    <AccordionTrigger>What fees are involved?</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2">
                        <p>LandShare charges minimal fees:</p>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>Platform fee: Up to 10% on transactions (set by admin)</li>
                          <li>Gas fees: Standard Ethereum network fees</li>
                          <li>No hidden fees or subscription costs</li>
                        </ul>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="security">
                    <AccordionTrigger>Is my investment secure?</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2">
                        <p>Your investments are protected by:</p>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>Smart contract security on Ethereum blockchain</li>
                          <li>Transparent, immutable transaction records</li>
                          <li>No central authority controlling your tokens</li>
                          <li>Open-source, auditable smart contracts</li>
                        </ul>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>

          {/* Support Resources */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5" />
                  Need More Help?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Contact Support
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Documentation
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Community Discord
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Smart Contract</span>
                  <Badge variant="default">Active</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Network</span>
                  <Badge variant="default">Ethereum</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Platform Fee</span>
                  <Badge variant="outline">2.5%</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
