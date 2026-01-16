export interface JobConfig {
    name: string;
    schedule: string;
    enabled: boolean;
    handler: () => Promise<void>;
}
export declare class JobProcessor {
    private jobs;
    private jobConfigs;
    constructor();
    /**
     * Initialize all background jobs
     */
    initialize(): Promise<void>;
    private processAutopayRules;
    /**
     * Register a new job
     */
    private registerJob;
    /**
     * Start all jobs
     */
    startAll(): void;
    /**
     * Stop all jobs
     */
    stopAll(): void;
    /**
     * Get job status
     */
    getJobStatus(): Array<{
        name: string;
        running: boolean;
        nextDate: Date | null;
    }>;
    /**
     * Setup all job configurations
     */
    private setupJobConfigs;
    /**
     * Sync cryptocurrency prices for all crypto assets
     */
    private syncCryptoPrices;
    /**
     * Process recurring transactions
     */
    private processRecurringTransactions;
    /**
     * Generate budget alerts for users exceeding their budgets
     */
    private generateBudgetAlerts;
    /**
     * Cleanup old audit logs
     */
    private cleanupAuditLogs;
    /**
     * Sync data with Solana blockchain
     */
    private syncSolanaData;
    /**
     * Send daily notification digest
     */
    private sendNotificationDigest;
    /**
     * Backup database (placeholder)
     */
    private backupDatabase;
    private calculateNextDate;
    /**
     * Check goal milestones and deadlines for all users
     */
    private checkGoalMilestones;
    private createAlert;
}
export declare const jobProcessor: JobProcessor;
//# sourceMappingURL=processor.d.ts.map