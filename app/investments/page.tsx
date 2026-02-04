"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, DollarSign, PieChart, Activity, Plus } from "lucide-react"

const investments = [
  {
    name: "Tech Growth Fund",
    type: "Mutual Fund",
    value: 15420.50,
    change: 2.34,
    changeAmount: 352.80,
    allocation: 35,
    icon: "📈"
  },
  {
    name: "S&P 500 Index",
    type: "ETF",
    value: 12350.00,
    change: 1.12,
    changeAmount: 136.72,
    allocation: 28,
    icon: "🏢"
  },
  {
    name: "Bitcoin",
    type: "Cryptocurrency",
    value: 8750.25,
    change: -3.45,
    changeAmount: -312.15,
    allocation: 20,
    icon: "₿"
  },
  {
    name: "Real Estate REIT",
    type: "REIT",
    value: 6540.75,
    change: 0.89,
    changeAmount: 57.61,
    allocation: 15,
    icon: "🏠"
  },
  {
    name: "Emergency Fund",
    type: "High-Yield Savings",
    value: 2150.00,
    change: 0.15,
    changeAmount: 3.22,
    allocation: 2,
    icon: "🛡️"
  }
]

const totalValue = investments.reduce((sum, inv) => sum + inv.value, 0)
const totalChange = investments.reduce((sum, inv) => sum + inv.changeAmount, 0)
const totalChangePercent = (totalChange / (totalValue - totalChange)) * 100

export default function InvestmentsPage() {
  return (
    <div className="container mx-auto px-[25px] py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Investment Portfolio</h1>
        <p className="text-muted-foreground">Track and manage your investment portfolio performance</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toFixed(2)}</div>
            <p className={`text-xs ${totalChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalChange >= 0 ? '+' : ''}{totalChangePercent.toFixed(2)}% today
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Gain</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalChange >= 0 ? '+' : ''}${Math.abs(totalChange).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalChange >= 0 ? 'Positive' : 'Negative'} performance
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Holdings</CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{investments.length}</div>
            <p className="text-xs text-muted-foreground">Different investments</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Performer</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">Tech Growth</div>
            <p className="text-xs text-green-600">+2.34% today</p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Portfolio Allocation</h2>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Investment
          </Button>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {investments.map((investment, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{investment.icon}</span>
                    <div>
                      <p className="font-medium">{investment.name}</p>
                      <p className="text-sm text-muted-foreground">{investment.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${investment.value.toFixed(2)}</p>
                    <p className={`text-sm ${investment.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {investment.change >= 0 ? '+' : ''}{investment.change.toFixed(2)}%
                    </p>
                  </div>
                  <div className="w-24">
                    <div className="text-right text-sm text-muted-foreground mb-1">
                      {investment.allocation}%
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${investment.allocation}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {investments.map((investment, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{investment.icon}</span>
                  <div>
                    <CardTitle className="text-lg">{investment.name}</CardTitle>
                    <CardDescription className="text-sm">{investment.type}</CardDescription>
                  </div>
                </div>
                <Badge variant={investment.change >= 0 ? "default" : "destructive"}>
                  {investment.change >= 0 ? '+' : ''}{investment.change.toFixed(2)}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Current Value:</span>
                    <span className="font-medium">${investment.value.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Daily Change:</span>
                    <span className={`font-medium ${investment.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {investment.change >= 0 ? '+' : ''}${Math.abs(investment.changeAmount).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Allocation:</span>
                    <span className="font-medium">{investment.allocation}%</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Performance</span>
                    <span>{investment.change >= 0 ? '+' : ''}{investment.change.toFixed(2)}%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        investment.change >= 0 ? 'bg-green-500' : 'bg-red-500'
                      }`} 
                      style={{ 
                        width: `${Math.min(Math.abs(investment.change) * 20, 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Buy
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    Sell
                  </Button>
                  <Button variant="ghost" size="sm">
                    Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Investment Insights</CardTitle>
            <CardDescription>AI-powered recommendations based on your portfolio</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Rebalancing Recommendation</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Your tech allocation is 35% of your portfolio. Consider diversifying to reduce risk.
                </p>
                <Button variant="outline" size="sm">Review Allocation</Button>
              </div>
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Opportunity Alert</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Bitcoin is down 3.45% today. Consider this as a buying opportunity.
                </p>
                <Button variant="outline" size="sm">Learn More</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
