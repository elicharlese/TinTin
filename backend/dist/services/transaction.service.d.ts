import { Transaction, CreateTransactionRequest, UpdateTransactionRequest, TransactionFilters, TransactionSummary, PaginatedResponse } from '../types';
export declare class TransactionService {
    /**
     * Get transactions with filtering and pagination
     */
    getTransactions(userId: string, filters?: TransactionFilters, page?: number, limit?: number): Promise<PaginatedResponse<Transaction>>;
    /**
     * Get single transaction by ID
     */
    getTransactionById(userId: string, transactionId: string): Promise<Transaction | null>;
    /**
     * Create new transaction
     */
    createTransaction(userId: string, data: CreateTransactionRequest): Promise<Transaction>;
    /**
     * Update transaction
     */
    updateTransaction(userId: string, transactionId: string, data: UpdateTransactionRequest): Promise<Transaction>;
    /**
     * Delete transaction
     */
    deleteTransaction(userId: string, transactionId: string): Promise<void>;
    /**
     * Get transaction summary statistics
     */
    getTransactionSummary(userId: string, startDate?: string, endDate?: string): Promise<TransactionSummary>;
    /**
     * Get transactions grouped by category
     */
    getTransactionsByCategory(userId: string, startDate?: string, endDate?: string): Promise<Array<{
        category: string;
        amount: number;
        count: number;
    }>>;
    /**
     * Import transactions in bulk
     */
    importTransactions(userId: string, transactions: CreateTransactionRequest[]): Promise<Transaction[]>;
    private verifyAccountOwnership;
    private verifyCategoryOwnership;
    private associateTags;
}
export declare const transactionService: TransactionService;
//# sourceMappingURL=transaction.service.d.ts.map