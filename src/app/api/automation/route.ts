import { NextRequest, NextResponse } from 'next/server';
import { getAutomationEngine } from '@/lib/automation/engine';
import { z } from 'zod';

// Ensure Node runtime so node-cron/node-schedule work (not supported in Edge runtime)
export const runtime = 'nodejs';

// Validation schemas
const CreateBudgetRuleSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['INCOME_BASED', 'EXPENSE_BASED', '50_30_20', 'CUSTOM']),
  isActive: z.boolean().default(true),
  rules: z.object({
    incomePercentages: z.object({
      needs: z.number().min(0).max(100),
      wants: z.number().min(0).max(100),
      savings: z.number().min(0).max(100),
      investments: z.number().min(0).max(100)
    }).optional(),
    expenseCategories: z.array(z.object({
      category: z.string(),
      maxAmount: z.number(),
      type: z.enum(['FIXED', 'PERCENTAGE', 'VARIABLE'])
    })).optional()
  }),
  schedule: z.object({
    frequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY', 'QUARTERLY'])
  })
});

const CreateInvestmentRuleSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['DOLLAR_COST_AVERAGE', 'THRESHOLD_BASED', 'SIGNAL_BASED', 'REBALANCE']),
  isActive: z.boolean().default(true),
  sourceAccount: z.string(),
  targetAccount: z.string(),
  rules: z.object({
    dollarCostAverage: z.object({
      amount: z.number().positive(),
      frequency: z.enum(['DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY']),
      symbols: z.array(z.string()),
      weights: z.array(z.number())
    }).optional(),
    thresholdBased: z.object({
      cashThreshold: z.number().positive(),
      investPercentage: z.number().min(1).max(100),
      symbols: z.array(z.string()),
      weights: z.array(z.number())
    }).optional()
  }),
  schedule: z.object({
    frequency: z.enum(['CONTINUOUS', 'DAILY', 'WEEKLY', 'MONTHLY']),
    time: z.string().optional()
  }),
  limits: z.object({
    maxDailyInvestment: z.number().positive(),
    maxMonthlyInvestment: z.number().positive(),
    emergencyReserve: z.number().min(0)
  })
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    
    const automationEngine = getAutomationEngine();
    
    let data;
    switch (type) {
      case 'budget':
        data = automationEngine.getBudgetRules();
        break;
      case 'portfolio':
        data = automationEngine.getPortfolioPreferences();
        break;
      case 'investment':
        data = automationEngine.getInvestmentRules();
        break;
      default:
        data = {
          budgetRules: automationEngine.getBudgetRules(),
          portfolioPreferences: automationEngine.getPortfolioPreferences(),
          investmentRules: automationEngine.getInvestmentRules()
        };
    }
    
    return NextResponse.json({
      success: true,
      data,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Automation API Error:', error);
    // Fall back to empty data instead of propagating 500/HTML to the client
    return NextResponse.json(
      {
        success: true,
        data: {
          budgetRules: [],
          portfolioPreferences: [],
          investmentRules: []
        },
        error: 'Failed to fetch automation rules',
        message: error.message,
        timestamp: new Date().toISOString()
      },
      { status: 200 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, type, ruleId, data } = body;
    
    const automationEngine = getAutomationEngine();
    
    switch (action) {
      case 'create':
        if (type === 'budget') {
          const validatedData = CreateBudgetRuleSchema.parse(data);
          const rule = await automationEngine.createBudgetRule(validatedData);
          return NextResponse.json({
            success: true,
            data: rule,
            message: 'Budget rule created successfully',
            timestamp: new Date().toISOString()
          });
        } else if (type === 'investment') {
          const validatedData = CreateInvestmentRuleSchema.parse(data);
          const rule = await automationEngine.createInvestmentRule(validatedData);
          return NextResponse.json({
            success: true,
            data: rule,
            message: 'Investment rule created successfully',
            timestamp: new Date().toISOString()
          });
        } else if (type === 'portfolio') {
          const rule = await automationEngine.createPortfolioPreference(data);
          return NextResponse.json({
            success: true,
            data: rule,
            message: 'Portfolio preference created successfully',
            timestamp: new Date().toISOString()
          });
        } else {
          return NextResponse.json(
            { error: 'Invalid rule type' },
            { status: 400 }
          );
        }
      
      case 'pause':
        if (!ruleId) {
          return NextResponse.json(
            { error: 'Rule ID is required' },
            { status: 400 }
          );
        }
        await automationEngine.pauseRule(ruleId);
        return NextResponse.json({
          success: true,
          message: 'Rule paused successfully',
          timestamp: new Date().toISOString()
        });
      
      case 'resume':
        if (!ruleId) {
          return NextResponse.json(
            { error: 'Rule ID is required' },
            { status: 400 }
          );
        }
        await automationEngine.resumeRule(ruleId);
        return NextResponse.json({
          success: true,
          message: 'Rule resumed successfully',
          timestamp: new Date().toISOString()
        });

      case 'delete':
        if (!ruleId) {
          return NextResponse.json(
            { error: 'Rule ID is required' },
            { status: 400 }
          );
        }
        if (type === 'budget') {
          const deleted = automationEngine.deleteBudgetRule(ruleId);
          if (!deleted) {
            return NextResponse.json(
              { error: 'Rule not found' },
              { status: 404 }
            );
          }
          return NextResponse.json({
            success: true,
            message: 'Budget rule deleted successfully',
            timestamp: new Date().toISOString()
          });
        }
        return NextResponse.json(
          { error: 'Invalid rule type for delete' },
          { status: 400 }
        );
      
      case 'rebalance':
        await automationEngine.checkPortfolioRebalancing();
        return NextResponse.json({
          success: true,
          message: 'Portfolio rebalancing check completed',
          timestamp: new Date().toISOString()
        });
      
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Automation API Error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'Validation error', 
          details: error.errors,
          timestamp: new Date().toISOString()
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to execute automation action', 
        message: error.message,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
