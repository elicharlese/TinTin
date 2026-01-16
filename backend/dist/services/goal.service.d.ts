export interface GoalProgress {
    goalId: string;
    targetAmount: number;
    currentAmount: number;
    remaining: number;
    percentage: number;
    isCompleted: boolean;
    daysRemaining?: number;
}
export declare class GoalService {
    /**
     * Calculate progress for a specific goal
     */
    calculateGoalProgress(goalId: string, userId: string): Promise<GoalProgress | null>;
    /**
     * Add progress to a goal
     */
    addProgress(goalId: string, userId: string, amount: number, note?: string): Promise<boolean>;
    /**
     * Check all goals for a user and generate milestone alerts
     */
    checkGoalMilestones(userId: string): Promise<void>;
    /**
     * Create goal completion alert
     */
    private createGoalCompletionAlert;
    /**
     * Check and create milestone alert if it doesn't exist
     */
    private checkAndCreateMilestoneAlert;
    /**
     * Create deadline warning alert
     */
    private createDeadlineAlert;
}
export declare const goalService: GoalService;
//# sourceMappingURL=goal.service.d.ts.map