import { InitializePortfolioRequest, AddAssetRequest, UpdateAssetRequest, RecordTransactionRequest, CreateGoalRequest, UpdateGoalProgressRequest, SolanaTransactionResponse, PortfolioResponse, AssetResponse, TransactionResponse, GoalResponse, SolanaConnectionStatus, WalletInfo } from '../types/solana';
export declare class SolanaService {
    private isInitialized;
    private connectionStatus;
    constructor();
    /**
     * Initialize Solana connection and program
     * This will be implemented when Solana dependencies are installed
     */
    initialize(): Promise<void>;
    /**
     * Initialize a new portfolio for a user
     */
    initializePortfolio(request: InitializePortfolioRequest): Promise<SolanaTransactionResponse>;
    /**
     * Add a crypto asset to a user's portfolio
     */
    addAsset(request: AddAssetRequest): Promise<SolanaTransactionResponse>;
    /**
     * Update an existing asset
     */
    updateAsset(request: UpdateAssetRequest): Promise<SolanaTransactionResponse>;
    /**
     * Record a transaction on-chain
     */
    recordTransaction(request: RecordTransactionRequest): Promise<SolanaTransactionResponse>;
    /**
     * Create a financial goal
     */
    createGoal(request: CreateGoalRequest): Promise<SolanaTransactionResponse>;
    /**
     * Update goal progress
     */
    updateGoalProgress(request: UpdateGoalProgressRequest): Promise<SolanaTransactionResponse>;
    /**
     * Get portfolio data
     */
    getPortfolio(userPublicKey: string): Promise<PortfolioResponse | null>;
    /**
     * Get all assets for a portfolio
     */
    getAssets(userPublicKey: string): Promise<AssetResponse[]>;
    /**
     * Get all transactions for a portfolio
     */
    getTransactions(userPublicKey: string): Promise<TransactionResponse[]>;
    /**
     * Get all goals for a portfolio
     */
    getGoals(userPublicKey: string): Promise<GoalResponse[]>;
    /**
     * Verify connection to Solana network
     */
    verifyConnection(): Promise<boolean>;
    /**
     * Get current connection status
     */
    getConnectionStatus(): SolanaConnectionStatus;
    /**
     * Get wallet information
     */
    getWalletInfo(publicKey: string): Promise<WalletInfo>;
    /**
     * Get current slot height
     */
    getCurrentSlot(): Promise<number>;
    private ensureInitialized;
}
export declare const solanaService: SolanaService;
//# sourceMappingURL=solana.service.d.ts.map