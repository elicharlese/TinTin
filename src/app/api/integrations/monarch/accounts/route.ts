import { NextRequest, NextResponse } from 'next/server';
import { getMonarchClient } from '@/lib/integrations/monarch/client';

export async function GET(request: NextRequest) {
  try {
    const monarchClient = getMonarchClient();
    
    // Test connection first
    const isConnected = await monarchClient.testConnection();
    if (!isConnected) {
      return NextResponse.json(
        { error: 'Unable to connect to Monarch API' },
        { status: 503 }
      );
    }

    // Get all accounts
    const accounts = await monarchClient.getAccounts();
    
    return NextResponse.json({
      success: true,
      data: accounts,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Monarch API Error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch Monarch accounts', 
        message: error.message,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, accountId, brokerType } = body;
    
    const monarchClient = getMonarchClient();
    
    switch (action) {
      case 'sync':
        if (accountId && brokerType) {
          await monarchClient.syncAccount(accountId, brokerType);
          return NextResponse.json({
            success: true,
            message: `Account ${accountId} synced successfully`,
            timestamp: new Date().toISOString()
          });
        } else {
          await monarchClient.syncAllAccounts();
          return NextResponse.json({
            success: true,
            message: 'All accounts synced successfully',
            timestamp: new Date().toISOString()
          });
        }
      
      case 'connect':
        const { credentials } = body;
        if (!brokerType || !credentials) {
          return NextResponse.json(
            { error: 'Broker type and credentials are required' },
            { status: 400 }
          );
        }
        
        const newAccount = await monarchClient.connectBroker(brokerType, credentials);
        return NextResponse.json({
          success: true,
          data: newAccount,
          message: `${brokerType} broker connected successfully`,
          timestamp: new Date().toISOString()
        });
      
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Monarch API Error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to execute Monarch action', 
        message: error.message,
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
