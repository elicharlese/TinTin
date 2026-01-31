'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
  AlertCircle,
  Link as LinkIcon,
  ShieldCheck,
  Loader2
} from 'lucide-react';

const BROKER_OPTIONS = [
  { value: 'SURF', label: 'Surf (Broker API)' },
  { value: 'SWELL', label: 'Swell (Broker API)' },
  { value: 'SEAS', label: 'Seas (Broker API)' },
  { value: 'STORAGE', label: 'Storage / Data' },
];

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
  const [isTesting, setIsTesting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [brokerType, setBrokerType] = useState<string>('SURF');
  const [credentialsJson, setCredentialsJson] = useState<string>('');

  useEffect(() => {
    loadMonarchData();
  }, []);

  const loadMonarchData = async () => {
    setIsLoading(true);
    setConnectError(null);
    try {
      const res = await fetch('/api/integrations/monarch/accounts');
      if (!res.ok) {
        setIsConnected(false);
        const body = await res.json();
        setConnectError(body?.error || 'Unable to connect to Monarch');
        return;
      }

      const body = await res.json();
      setAccounts(body.data || []);
      // Placeholder portfolio/positions until API is wired fully
      setPortfolio(null);
      setPositions([]);
      setIsConnected(true);
      setStatusMessage('Connected to Monarch');
    } catch (error) {
      console.error('Failed to load Monarch data:', error);
      setIsConnected(false);
      setConnectError('Failed to load Monarch data');
    } finally {
      setIsLoading(false);
    }
  };

  const syncAccounts = async () => {
    setIsSyncing(true);
    setStatusMessage('Syncing accounts...');
    try {
      const res = await fetch('/api/integrations/monarch/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync' })
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error || 'Sync failed');
      }
      setStatusMessage(body?.message || 'Accounts synced');
      await loadMonarchData();
    } catch (error) {
      console.error('Failed to sync accounts:', error);
      setStatusMessage('Sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const testConnection = async () => {
    setIsTesting(true);
    setStatusMessage('Testing connection...');
    try {
      const res = await fetch('/api/integrations/monarch/accounts');
      if (!res.ok) {
        const body = await res.json();
        setStatusMessage(body?.error || 'Connection failed');
        setIsConnected(false);
        return;
      }
      setStatusMessage('Connection successful');
      setIsConnected(true);
    } catch (error) {
      console.error(error);
      setStatusMessage('Connection failed');
      setIsConnected(false);
    } finally {
      setIsTesting(false);
    }
  };

  const connectBroker = async () => {
    setStatusMessage('Connecting broker...');
    try {
      let creds: any = {};
      if (credentialsJson.trim()) {
        try {
          creds = JSON.parse(credentialsJson);
        } catch (err) {
          setStatusMessage('Invalid credentials JSON');
          return;
        }
      }

      const res = await fetch('/api/integrations/monarch/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'connect', brokerType, credentials: creds })
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error || body?.message || 'Failed to connect broker');
      }

      setStatusMessage(body?.message || 'Broker connected');
      setCredentialsJson('');
      await loadMonarchData();
    } catch (error) {
      console.error(error);
      setStatusMessage(error instanceof Error ? error.message : 'Broker connection failed');
    }
  };

  const brokerLabel = useMemo(() => BROKER_OPTIONS.find((b) => b.value === brokerType)?.label ?? brokerType, [brokerType]);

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
          {connectError && <p className="text-sm text-red-500 mb-3">{connectError}</p>}
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button onClick={testConnection} disabled={isTesting}>
              {isTesting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
              {isTesting ? 'Testing...' : 'Test Connection'}
            </Button>
            <Button onClick={connectBroker} variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Setup Monarch Integration
            </Button>
          </div>
          {statusMessage && <p className="text-xs text-muted-foreground mt-2">{statusMessage}</p>}
          <div className="mt-4 space-y-2 text-left max-w-md mx-auto">
            <label className="text-sm font-medium text-left block">Broker</label>
            <select
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              value={brokerType}
              onChange={(e) => setBrokerType(e.target.value)}
            >
              {BROKER_OPTIONS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
            <label className="text-sm font-medium text-left block mt-2">Credentials (JSON)</label>
            <textarea
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              rows={3}
              placeholder='{"apiKey":"..."}'
              value={credentialsJson}
              onChange={(e) => setCredentialsJson(e.target.value)}
            />
          </div>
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
          <Button variant="outline" onClick={testConnection} disabled={isTesting} className="gradient-border">
            {isTesting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
            {isTesting ? 'Testing...' : 'Test Connection'}
          </Button>
          <Button variant="outline" className="gradient-border">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-lg border border-border/60 bg-muted/30 px-4 py-3 text-sm flex items-center gap-2">
          <LinkIcon className="h-4 w-4" />
          <span>{statusMessage}</span>
        </div>
      )}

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
