'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Activity, 
  RefreshCw, 
  Settings,
  PieChart,
  BarChart3,
  Eye,
  AlertCircle
} from 'lucide-react';

interface MonarchAccount {
  id: string;
  name: string;
  type: 'STORAGE' | 'SEAS' | 'SWELL' | 'SURF';
  balance: number;
  currency: string;
  isActive: boolean;
  lastSync: string;
}

interface MonarchPortfolio {
  id: string;
  name: string;
  totalValue: number;
  performance: {
    dayChange: number;
    dayChangePercent: number;
    totalReturn: number;
    totalReturnPercent: number;
  };
  allocation: Array<{
    assetClass: string;
    percentage: number;
    value: number;
  }>;
}

interface MonarchPosition {
  id: string;
  symbol: string;
  quantity: number;
  marketValue: number;
  unrealizedGainLoss: number;
  unrealizedGainLossPercent: number;
}

export default function MonarchDashboard() {
  const [accounts, setAccounts] = useState<MonarchAccount[]>([]);
  const [portfolio, setPortfolio] = useState<MonarchPortfolio | null>(null);
  const [positions, setPositions] = useState<MonarchPosition[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    loadMonarchData();
  }, []);

  const loadMonarchData = async () => {
    setIsLoading(true);
    try {
      // Mock data for demonstration
      const mockAccounts: MonarchAccount[] = [
        {
          id: 'acc_1',
          name: 'Storage Trading Account',
          type: 'STORAGE',
          balance: 45230.50,
          currency: 'USD',
          isActive: true,
          lastSync: new Date().toISOString()
        },
        {
          id: 'acc_2',
          name: 'Seas Investment Portfolio',
          type: 'SEAS',
          balance: 128750.25,
          currency: 'USD',
          isActive: true,
          lastSync: new Date().toISOString()
        },
        {
          id: 'acc_3',
          name: 'Swell Growth Account',
          type: 'SWELL',
          balance: 67890.75,
          currency: 'USD',
          isActive: true,
          lastSync: new Date().toISOString()
        },
        {
          id: 'acc_4',
          name: 'Surf Conservative Fund',
          type: 'SURF',
          balance: 34567.80,
          currency: 'USD',
          isActive: false,
          lastSync: new Date(Date.now() - 86400000).toISOString()
        }
      ];

      const mockPortfolio: MonarchPortfolio = {
        id: 'portfolio_1',
        name: 'Total Portfolio',
        totalValue: 276439.30,
        performance: {
          dayChange: 2847.50,
          dayChangePercent: 1.04,
          totalReturn: 32847.80,
          totalReturnPercent: 13.5
        },
        allocation: [
          { assetClass: 'Stocks', percentage: 65, value: 179685.55 },
          { assetClass: 'Bonds', percentage: 25, value: 69109.83 },
          { assetClass: 'Real Estate', percentage: 8, value: 22115.14 },
          { assetClass: 'Cash', percentage: 2, value: 5528.78 }
        ]
      };

      const mockPositions: MonarchPosition[] = [
        {
          id: 'pos_1',
          symbol: 'AAPL',
          quantity: 150,
          marketValue: 28500.00,
          unrealizedGainLoss: 2850.00,
          unrealizedGainLossPercent: 11.1
        },
        {
          id: 'pos_2',
          symbol: 'GOOGL',
          quantity: 75,
          marketValue: 31875.00,
          unrealizedGainLoss: -1275.00,
          unrealizedGainLossPercent: -3.8
        },
        {
          id: 'pos_3',
          symbol: 'MSFT',
          quantity: 200,
          marketValue: 42000.00,
          unrealizedGainLoss: 4200.00,
          unrealizedGainLossPercent: 11.1
        }
      ];

      setAccounts(mockAccounts);
      setPortfolio(mockPortfolio);
      setPositions(mockPositions);
      setIsConnected(true);
    } catch (error) {
      console.error('Failed to load Monarch data:', error);
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  };

  const syncAccounts = async () => {
    setIsSyncing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      await loadMonarchData();
    } catch (error) {
      console.error('Failed to sync accounts:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(2)}%`;
  };

  const getBrokerColor = (type: string) => {
    const colors = {
      STORAGE: 'gradient-primary',
      SEAS: 'gradient-emerald',
      SWELL: 'gradient-purple',
      SURF: 'gradient-sunset'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-500';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading Monarch data...</p>
        </div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <Card className="p-8">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-yellow-500" />
          <h3 className="text-lg font-semibold mb-2">Monarch Not Connected</h3>
          <p className="text-muted-foreground mb-4">
            Connect your Monarch account to view portfolio data and broker connections.
          </p>
          <Button onClick={loadMonarchData}>
            <Settings className="h-4 w-4 mr-2" />
            Setup Monarch Integration
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text-primary">Monarch Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your multi-broker portfolio and investment accounts
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={syncAccounts} disabled={isSyncing} className="gradient-hover border-0 text-white">
            <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing...' : 'Sync All'}
          </Button>
          <Button variant="outline" className="gradient-border">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Portfolio Overview */}
      {portfolio && (
        <Card className="gradient-card border-0 text-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <PieChart className="h-5 w-5" />
              Portfolio Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold">{formatCurrency(portfolio.totalValue)}</div>
                <div className="text-sm text-gray-200">Total Portfolio Value</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold flex items-center justify-center gap-1 ${
                  portfolio.performance.dayChange >= 0 ? 'gradient-text-success' : 'gradient-text-warning'
                }`}>
                  {portfolio.performance.dayChange >= 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                  {formatCurrency(Math.abs(portfolio.performance.dayChange))}
                </div>
                <div className="text-sm text-gray-200">
                  {formatPercentage(portfolio.performance.dayChangePercent)} Today
                </div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${
                  portfolio.performance.totalReturn >= 0 ? 'gradient-text-emerald' : 'gradient-text-warning'
                }`}>
                  {formatCurrency(portfolio.performance.totalReturn)}
                </div>
                <div className="text-sm text-gray-200">
                  {formatPercentage(portfolio.performance.totalReturnPercent)} Total Return
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold gradient-text-success">{accounts.filter(a => a.isActive).length}</div>
                <div className="text-sm text-gray-200">Active Accounts</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="accounts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="accounts">Broker Accounts</TabsTrigger>
          <TabsTrigger value="positions">Positions</TabsTrigger>
          <TabsTrigger value="allocation">Asset Allocation</TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {accounts.map((account) => (
              <Card key={account.id} className="glass border-0 hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge className={`${getBrokerColor(account.type)} text-white border-0`}>
                      {account.type}
                    </Badge>
                    <div className={`h-2 w-2 rounded-full ${account.isActive ? 'gradient-success' : 'bg-red-500'}`} />
                  </div>
                  <CardTitle className="text-lg">{account.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold gradient-text-primary">{formatCurrency(account.balance)}</div>
                    <div className="text-sm text-muted-foreground">
                      Last sync: {new Date(account.lastSync).toLocaleDateString()}
                    </div>
                    <Button variant="outline" size="sm" className="w-full gradient-hover border-0 text-white">
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="positions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Positions</CardTitle>
              <CardDescription>Your largest holdings across all accounts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {positions.map((position) => (
                  <div key={position.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="font-semibold">{position.symbol}</div>
                        <div className="text-sm text-muted-foreground">
                          {position.quantity} shares
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{formatCurrency(position.marketValue)}</div>
                      <div className={`text-sm ${
                        position.unrealizedGainLoss >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {formatCurrency(position.unrealizedGainLoss)} ({formatPercentage(position.unrealizedGainLossPercent)})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="allocation" className="space-y-4">
          {portfolio && (
            <Card>
              <CardHeader>
                <CardTitle>Asset Allocation</CardTitle>
                <CardDescription>Current portfolio distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {portfolio.allocation.map((asset, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">{asset.assetClass}</span>
                        <span className="text-sm text-muted-foreground">
                          {asset.percentage}% • {formatCurrency(asset.value)}
                        </span>
                      </div>
                      <Progress value={asset.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
