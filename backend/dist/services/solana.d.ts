/**
 * Solana service for interacting with the TinTin Finance program
 */
export declare class SolanaService {
    private connection;
    private program;
    private wallet;
    private programId;
    constructor();
    /**
     * Initialize the Anchor program
     */
    private initializeProgram;
    /**
     * Load the program IDL
     * This is a placeholder - in production, load from the actual compiled IDL
     */
    private loadProgramIdl;
    /**
     * Initialize a user portfolio on-chain
     */
    initializePortfolio(userPublicKey: string): Promise<string>;
    /**
     * Add a crypto asset to the on-chain portfolio
     */
    addAsset(userPublicKey: string, symbol: string, amount: number, priceUsd: number, network: string): Promise<string>;
    /**
     * Record a transaction on-chain for audit trail
     */
    recordTransaction(userPublicKey: string, transactionId: string, amount: number, transactionType: string, category: string, description: string): Promise<string>;
    /**
     * Get portfolio data from Solana
     */
    getPortfolio(userPublicKey: string): Promise<any>;
    /**
     * Check Solana connection status
     */
    checkConnection(): Promise<boolean>;
    /**
     * Get SOL balance for a public key
     */
    getBalance(publicKey: string): Promise<number>;
}
export declare const solanaService: SolanaService;
//# sourceMappingURL=solana.d.ts.map