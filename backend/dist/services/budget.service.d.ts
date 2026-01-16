export interface BudgetCalculation {
    budgetId: string;
    amount: number;
    spent: number;
    remaining: number;
    percentage: number;
    status: 'on_track' | 'near_limit' | 'over_budget';
}
export declare class BudgetService {
    /**
     * Calculate spending for a specific budget
     */
    calculateBudgetSpending(budgetId: string, userId: string): Promise<BudgetCalculation | null>;
    /**
     * Check all budgets for a user and generate alerts if needed
     */
    checkBudgetAlerts(userId: string): Promise<void>;
    /**
     * Create a budget-related alert
     */
    private createBudgetAlert;
}
export declare const budgetService: BudgetService;
//# sourceMappingURL=budget.service.d.ts.map