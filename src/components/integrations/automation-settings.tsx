'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Bot,
  DollarSign,
  PieChart,
  TrendingUp,
  Clock,
  Settings,
  Play,
  Pause,
  AlertCircle,
  CheckCircle,
  Calendar,
  Target,
  Link,
  Upload,
  FileText
} from 'lucide-react';

interface AutoBudgetRule {
  id: string;
  name: string;
  type: 'INCOME_BASED' | 'EXPENSE_BASED' | '50_30_20' | 'CUSTOM';
  isActive: boolean;
  schedule: {
    frequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'QUARTERLY';
    nextRun?: string;
  };
}

interface PortfolioPreference {
  id: string;
  name: string;
  riskTolerance: 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE' | 'VERY_AGGRESSIVE';
  targetAllocation: {
    stocks: number;
    bonds: number;
    realEstate: number;
    crypto: number;
    cash: number;
  };
  isActive: boolean;
}

interface AutoInvestmentRule {
  id: string;
  name: string;
  type: 'DOLLAR_COST_AVERAGE' | 'THRESHOLD_BASED' | 'SIGNAL_BASED';
  isActive: boolean;
  amount: number;
  schedule: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    nextRun?: string;
  };
}

export default function AutomationSettings() {
  const [budgetRules, setBudgetRules] = useState<AutoBudgetRule[]>([
    {
      id: '1',
      name: '50/30/20 Budget',
      type: '50_30_20',
      isActive: true,
      schedule: { frequency: 'MONTHLY', nextRun: '2025-08-01T00:00:00Z' }
    },
    {
      id: '2',
      name: 'Income-Based Allocation',
      type: 'INCOME_BASED',
      isActive: false,
      schedule: { frequency: 'BIWEEKLY' }
    }
  ]);

  const [portfolioPreferences, setPortfolioPreferences] = useState<PortfolioPreference[]>([
    {
      id: '1',
      name: 'Balanced Growth',
      riskTolerance: 'MODERATE',
      targetAllocation: { stocks: 60, bonds: 30, realEstate: 5, crypto: 3, cash: 2 },
      isActive: true
    },
    {
      id: '2',
      name: 'Aggressive Growth',
      riskTolerance: 'AGGRESSIVE',
      targetAllocation: { stocks: 80, bonds: 10, realEstate: 5, crypto: 5, cash: 0 },
      isActive: false
    }
  ]);

  const [investmentRules, setInvestmentRules] = useState<AutoInvestmentRule[]>([
    {
      id: '1',
      name: 'Weekly S&P 500 DCA',
      type: 'DOLLAR_COST_AVERAGE',
      isActive: true,
      amount: 500,
      schedule: { frequency: 'WEEKLY', nextRun: '2025-07-19T00:00:00Z' }
    },
    {
      id: '2',
      name: 'Excess Cash Investment',
      type: 'THRESHOLD_BASED',
      isActive: true,
      amount: 1000,
      schedule: { frequency: 'DAILY' }
    }
  ]);

  const [newBudgetRule, setNewBudgetRule] = useState({
    name: '',
    type: '50_30_20' as const,
    frequency: 'MONTHLY' as const
  });

  const [newPortfolioPreference, setNewPortfolioPreference] = useState({
    name: '',
    riskTolerance: 'MODERATE' as const,
    stocks: 60,
    bonds: 30,
    realEstate: 5,
    crypto: 3,
    cash: 2
  });

  const [newInvestmentRule, setNewInvestmentRule] = useState({
    name: '',
    type: 'DOLLAR_COST_AVERAGE' as const,
    amount: 500,
    frequency: 'WEEKLY' as const
  });

  const toggleBudgetRule = (id: string) => {
    setBudgetRules(rules => 
      rules.map(rule => 
        rule.id === id ? { ...rule, isActive: !rule.isActive } : rule
      )
    );
  };

  const togglePortfolioPreference = (id: string) => {
    setPortfolioPreferences(preferences => 
      preferences.map(pref => 
        pref.id === id ? { ...pref, isActive: !pref.isActive } : pref
      )
    );
  };

  const toggleInvestmentRule = (id: string) => {
    setInvestmentRules(rules => 
      rules.map(rule => 
        rule.id === id ? { ...rule, isActive: !rule.isActive } : rule
      )
    );
  };

  const createBudgetRule = () => {
    if (!newBudgetRule.name) return;
    
    const rule: AutoBudgetRule = {
      id: Date.now().toString(),
      name: newBudgetRule.name,
      type: newBudgetRule.type,
      isActive: true,
      schedule: { frequency: newBudgetRule.frequency }
    };
    
    setBudgetRules([...budgetRules, rule]);
    setNewBudgetRule({ name: '', type: '50_30_20', frequency: 'MONTHLY' });
  };

  const createPortfolioPreference = () => {
    if (!newPortfolioPreference.name) return;
    
    const total = newPortfolioPreference.stocks + newPortfolioPreference.bonds + 
                  newPortfolioPreference.realEstate + newPortfolioPreference.crypto + 
                  newPortfolioPreference.cash;
    
    if (total !== 100) {
      alert('Asset allocation must total 100%');
      return;
    }
    
    const preference: PortfolioPreference = {
      id: Date.now().toString(),
      name: newPortfolioPreference.name,
      riskTolerance: newPortfolioPreference.riskTolerance,
      targetAllocation: {
        stocks: newPortfolioPreference.stocks,
        bonds: newPortfolioPreference.bonds,
        realEstate: newPortfolioPreference.realEstate,
        crypto: newPortfolioPreference.crypto,
        cash: newPortfolioPreference.cash
      },
      isActive: false
    };
    
    setPortfolioPreferences([...portfolioPreferences, preference]);
    setNewPortfolioPreference({
      name: '',
      riskTolerance: 'MODERATE',
      stocks: 60,
      bonds: 30,
      realEstate: 5,
      crypto: 3,
      cash: 2
    });
  };

  const createInvestmentRule = () => {
    if (!newInvestmentRule.name || newInvestmentRule.amount <= 0) return;
    
    const rule: AutoInvestmentRule = {
      id: Date.now().toString(),
      name: newInvestmentRule.name,
      type: newInvestmentRule.type,
      isActive: true,
      amount: newInvestmentRule.amount,
      schedule: { frequency: newInvestmentRule.frequency }
    };
    
    setInvestmentRules([...investmentRules, rule]);
    setNewInvestmentRule({
      name: '',
      type: 'DOLLAR_COST_AVERAGE',
      amount: 500,
      frequency: 'WEEKLY'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getRiskColor = (risk: string) => {
    const colors = {
      CONSERVATIVE: 'gradient-success',
      MODERATE: 'gradient-primary',
      AGGRESSIVE: 'gradient-warning',
      VERY_AGGRESSIVE: 'gradient-danger'
    };
    return colors[risk as keyof typeof colors] || 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text-primary">Automation Settings</h1>
          <p className="text-muted-foreground">
            Configure automated budgeting, portfolio management, and investments
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gradient-hover border-0 text-white">
            <Bot className="h-4 w-4 mr-2" />
            Automation Status
          </Button>
          <Button variant="outline" className="gradient-border">
            <Settings className="h-4 w-4 mr-2" />
            Global Settings
          </Button>
        </div>
      </div>

      <Tabs defaultValue="budgeting" className="space-y-4">
        <TabsList className="gradient-card border-0">
          <TabsTrigger value="budgeting" className="flex items-center gap-2 data-[state=active]:gradient-primary data-[state=active]:text-white">
            <DollarSign className="h-4 w-4" />
            Auto Budgeting
          </TabsTrigger>
          <TabsTrigger value="portfolio" className="flex items-center gap-2 data-[state=active]:gradient-primary data-[state=active]:text-white">
            <PieChart className="h-4 w-4" />
            Portfolio Preferences
          </TabsTrigger>
          <TabsTrigger value="investing" className="flex items-center gap-2 data-[state=active]:gradient-primary data-[state=active]:text-white">
            <TrendingUp className="h-4 w-4" />
            Auto Investing
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center gap-2 data-[state=active]:gradient-primary data-[state=active]:text-white">
            <Link className="h-4 w-4" />
            Integrations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="budgeting" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Existing Budget Rules */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold gradient-text-primary">Active Budget Rules</h3>
              {budgetRules.map((rule) => (
                <Card key={rule.id} className="glass border-0 hover:shadow-xl transition-all duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{rule.name}</CardTitle>
                      <Switch
                        checked={rule.isActive}
                        onCheckedChange={() => toggleBudgetRule(rule.id)}
                      />
                    </div>
                    <CardDescription>
                      {rule.type.replace('_', ' ')} • {rule.schedule.frequency}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        {rule.isActive ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <Pause className="h-4 w-4 text-gray-500" />
                        )}
                        {rule.isActive ? 'Active' : 'Paused'}
                      </div>
                      {rule.schedule.nextRun && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          Next: {new Date(rule.schedule.nextRun).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Create New Budget Rule */}
            <div className="lg:pt-2.5">
              <Card className="glass border-0">
                <CardHeader>
                  <CardTitle className="gradient-text-primary">Create Budget Rule</CardTitle>
                  <CardDescription>
                    Set up automated budget allocation based on your income
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="budget-name">Rule Name</Label>
                    <Input
                      id="budget-name"
                      placeholder="e.g., Monthly 50/30/20 Budget"
                      value={newBudgetRule.name}
                      onChange={(e) => setNewBudgetRule({ ...newBudgetRule, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="budget-type">Budget Type</Label>
                    <Select
                      value={newBudgetRule.type}
                      onValueChange={(value: any) => setNewBudgetRule({ ...newBudgetRule, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="50_30_20">50/30/20 Rule</SelectItem>
                        <SelectItem value="INCOME_BASED">Income Based</SelectItem>
                        <SelectItem value="EXPENSE_BASED">Expense Based</SelectItem>
                        <SelectItem value="CUSTOM">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="budget-frequency">Frequency</Label>
                    <Select
                      value={newBudgetRule.frequency}
                      onValueChange={(value: any) => setNewBudgetRule({ ...newBudgetRule, frequency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="WEEKLY">Weekly</SelectItem>
                        <SelectItem value="BIWEEKLY">Bi-weekly</SelectItem>
                        <SelectItem value="MONTHLY">Monthly</SelectItem>
                        <SelectItem value="QUARTERLY">Quarterly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={createBudgetRule} className="w-full gradient-primary text-white hover:opacity-90">
                    Create Budget Rule
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="portfolio" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Existing Portfolio Preferences */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold gradient-text-primary">Portfolio Preferences</h3>
              {portfolioPreferences.map((preference) => (
                <Card key={preference.id} className="glass border-0 hover:shadow-xl transition-all duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{preference.name}</CardTitle>
                      <Switch
                        checked={preference.isActive}
                        onCheckedChange={() => togglePortfolioPreference(preference.id)}
                      />
                    </div>
                    <CardDescription className="text-sm text-muted-foreground">Risk tolerance</CardDescription>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge className={`${getRiskColor(preference.riskTolerance)} text-white border-0`}>
                        {preference.riskTolerance.replace('_', ' ')}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="text-sm font-medium">Asset Allocation</div>
                      {Object.entries(preference.targetAllocation).map(([asset, percentage]) => (
                        percentage > 0 && (
                          <div key={asset} className="flex justify-between text-sm">
                            <span className="capitalize">{asset}</span>
                            <span>{percentage}%</span>
                          </div>
                        )
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Create New Portfolio Preference */}
            <Card className="glass border-0">
              <CardHeader>
                <CardTitle className="gradient-text-primary">Create Portfolio Preference</CardTitle>
                <CardDescription>
                  Define your target asset allocation and risk tolerance
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="portfolio-name">Preference Name</Label>
                  <Input
                    id="portfolio-name"
                    placeholder="e.g., Balanced Growth Portfolio"
                    value={newPortfolioPreference.name}
                    onChange={(e) => setNewPortfolioPreference({ ...newPortfolioPreference, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="risk-tolerance">Risk Tolerance</Label>
                  <Select
                    value={newPortfolioPreference.riskTolerance}
                    onValueChange={(value: any) => setNewPortfolioPreference({ ...newPortfolioPreference, riskTolerance: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CONSERVATIVE">Conservative</SelectItem>
                      <SelectItem value="MODERATE">Moderate</SelectItem>
                      <SelectItem value="AGGRESSIVE">Aggressive</SelectItem>
                      <SelectItem value="VERY_AGGRESSIVE">Very Aggressive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-3">
                  <Label>Asset Allocation (%)</Label>
                  {Object.entries(newPortfolioPreference).filter(([key]) => 
                    ['stocks', 'bonds', 'realEstate', 'crypto', 'cash'].includes(key)
                  ).map(([asset, value]) => (
                    <div key={asset} className="flex items-center gap-3">
                      <Label className="w-20 capitalize">{asset.replace('realEstate', 'Real Estate')}</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={value}
                        onChange={(e) => setNewPortfolioPreference({
                          ...newPortfolioPreference,
                          [asset]: parseInt(e.target.value) || 0
                        })}
                        className="w-20"
                      />
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                  ))}
                  <div className="text-sm text-muted-foreground">
                    Total: {Object.entries(newPortfolioPreference).filter(([key]) => 
                      ['stocks', 'bonds', 'realEstate', 'crypto', 'cash'].includes(key)
                    ).reduce((sum, [_, value]) => sum + (typeof value === 'number' ? value : 0), 0)}%
                  </div>
                </div>
                
                <Button onClick={createPortfolioPreference} className="w-full gradient-primary text-white hover:opacity-90">
                  Create Portfolio Preference
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="investing" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Existing Investment Rules */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold gradient-text-primary">Auto Investment Rules</h3>
              {investmentRules.map((rule) => (
                <Card key={rule.id} className="glass border-0 hover:shadow-xl transition-all duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{rule.name}</CardTitle>
                      <Switch
                        checked={rule.isActive}
                        onCheckedChange={() => toggleInvestmentRule(rule.id)}
                      />
                    </div>
                    <CardDescription>
                      {rule.type.replace('_', ' ')} • {formatCurrency(rule.amount)} • {rule.schedule.frequency}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        {rule.isActive ? (
                          <Play className="h-4 w-4 text-green-500" />
                        ) : (
                          <Pause className="h-4 w-4 text-gray-500" />
                        )}
                        {rule.isActive ? 'Active' : 'Paused'}
                      </div>
                      {rule.schedule.nextRun && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          Next: {new Date(rule.schedule.nextRun).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Create New Investment Rule */}
            <Card className="glass border-0">
              <CardHeader>
                <CardTitle className="gradient-text-primary">Create Investment Rule</CardTitle>
                <CardDescription>
                  Set up automated investing based on schedules or market conditions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="investment-name">Rule Name</Label>
                  <Input
                    id="investment-name"
                    placeholder="e.g., Weekly S&P 500 Investment"
                    value={newInvestmentRule.name}
                    onChange={(e) => setNewInvestmentRule({ ...newInvestmentRule, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="investment-type">Investment Type</Label>
                  <Select
                    value={newInvestmentRule.type}
                    onValueChange={(value: any) => setNewInvestmentRule({ ...newInvestmentRule, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DOLLAR_COST_AVERAGE">Dollar Cost Average</SelectItem>
                      <SelectItem value="THRESHOLD_BASED">Threshold Based</SelectItem>
                      <SelectItem value="SIGNAL_BASED">Signal Based</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="investment-amount">Amount</Label>
                  <Input
                    id="investment-amount"
                    type="number"
                    placeholder="500"
                    value={newInvestmentRule.amount}
                    onChange={(e) => setNewInvestmentRule({ ...newInvestmentRule, amount: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label htmlFor="investment-frequency">Frequency</Label>
                  <Select
                    value={newInvestmentRule.frequency}
                    onValueChange={(value: any) => setNewInvestmentRule({ ...newInvestmentRule, frequency: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DAILY">Daily</SelectItem>
                      <SelectItem value="WEEKLY">Weekly</SelectItem>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={createInvestmentRule} className="w-full gradient-primary text-white hover:opacity-90">
                  Create Investment Rule
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Mint Integration */}
            <Card className="glass border-0">
              <CardHeader>
                <CardTitle className="gradient-text-primary flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  Mint Integration
                </CardTitle>
                <CardDescription>
                  Connect your Mint account to automatically sync transactions and budgets
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Status</span>
                  <Badge variant="secondary">Not Connected</Badge>
                </div>
                <Button className="w-full gradient-primary text-white hover:opacity-90">
                  Connect Mint Account
                </Button>
                <p className="text-xs text-muted-foreground">
                  Secure OAuth connection to import your financial data from Mint.
                </p>
              </CardContent>
            </Card>

            {/* Intuit Integration */}
            <Card className="glass border-0">
              <CardHeader>
                <CardTitle className="gradient-text-primary flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Intuit Integration
                </CardTitle>
                <CardDescription>
                  Link your QuickBooks or TurboTax account for advanced financial insights
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Status</span>
                  <Badge variant="secondary">Not Connected</Badge>
                </div>
                <Button className="w-full gradient-primary text-white hover:opacity-90">
                  Connect Intuit Account
                </Button>
                <p className="text-xs text-muted-foreground">
                  API integration for comprehensive business and personal finance data.
                </p>
              </CardContent>
            </Card>

            {/* CSV Upload */}
            <Card className="glass border-0 lg:col-span-2">
              <CardHeader>
                <CardTitle className="gradient-text-primary flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  CSV Data Import
                </CardTitle>
                <CardDescription>
                  Upload CSV files to import transactions, budgets, or other financial data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                  <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Drag and drop CSV files here, or click to browse
                  </p>
                  <Input
                    type="file"
                    accept=".csv"
                    className="hidden"
                    id="csv-upload"
                  />
                  <Label htmlFor="csv-upload">
                    <Button variant="outline" className="cursor-pointer">
                      Choose CSV File
                    </Button>
                  </Label>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span>Supported formats: CSV with headers</span>
                  <Button variant="link" className="p-0 h-auto text-xs">
                    View template
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
