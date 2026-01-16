export interface PublicKey {
    toBase58(): string;
    toBuffer(): Buffer;
}
export interface BN {
    toString(): string;
    toNumber(): number;
}
export interface TinTinFinanceIDL {
    version: string;
    name: string;
    instructions: Instruction[];
    accounts: Account[];
    errors: ErrorDef[];
}
export interface Instruction {
    name: string;
    accounts: AccountItem[];
    args: Arg[];
}
export interface AccountItem {
    name: string;
    isMut: boolean;
    isSigner: boolean;
    docs?: string[];
}
export interface Arg {
    name: string;
    type: string;
}
export interface Account {
    name: string;
    type: AccountType;
}
export interface AccountType {
    kind: string;
    fields: Field[];
}
export interface Field {
    name: string;
    type: string;
}
export interface ErrorDef {
    code: number;
    name: string;
    msg: string;
}
export interface PortfolioAccount {
    owner: PublicKey;
    bump: number;
    totalAssets: number;
    totalValueUsd: BN;
    createdAt: BN;
    updatedAt: BN;
}
export interface CryptoAssetAccount {
    portfolio: PublicKey;
    symbol: string;
    amount: BN;
    priceUsd: BN;
    network: string;
    lastUpdated: BN;
}
export interface TransactionRecordAccount {
    portfolio: PublicKey;
    transactionId: string;
    amount: BN;
    transactionType: string;
    category: string;
    description: string;
    timestamp: BN;
}
export interface FinancialGoalAccount {
    portfolio: PublicKey;
    name: string;
    targetAmount: BN;
    currentAmount: BN;
    targetDate: BN;
    category: string;
    isCompleted: boolean;
    createdAt: BN;
    updatedAt: BN;
}
export interface InitializePortfolioRequest {
    userPublicKey: string;
}
export interface AddAssetRequest {
    userPublicKey: string;
    symbol: string;
    amount: number;
    priceUsd: number;
    network: string;
}
export interface UpdateAssetRequest {
    userPublicKey: string;
    assetPublicKey: string;
    amount?: number;
    priceUsd?: number;
}
export interface RecordTransactionRequest {
    userPublicKey: string;
    transactionId: string;
    amount: number;
    transactionType: string;
    category: string;
    description: string;
}
export interface CreateGoalRequest {
    userPublicKey: string;
    name: string;
    targetAmount: number;
    targetDate: string;
    category: string;
}
export interface UpdateGoalProgressRequest {
    userPublicKey: string;
    goalPublicKey: string;
    amountToAdd: number;
}
export interface SolanaTransactionResponse {
    signature: string;
    slot?: number;
    confirmationStatus?: string;
}
export interface PortfolioResponse {
    publicKey: string;
    account: PortfolioAccount;
}
export interface AssetResponse {
    publicKey: string;
    account: CryptoAssetAccount;
}
export interface TransactionResponse {
    publicKey: string;
    account: TransactionRecordAccount;
}
export interface GoalResponse {
    publicKey: string;
    account: FinancialGoalAccount;
}
export declare enum SolanaErrorCodes {
    UNAUTHORIZED = 6000,
    INVALID_AMOUNT = 6001,
    ASSET_NOT_FOUND = 6002,
    GOAL_ALREADY_COMPLETED = 6003
}
export declare class SolanaServiceError extends Error {
    code?: SolanaErrorCodes | undefined;
    programErrorCode?: number | undefined;
    constructor(message: string, code?: SolanaErrorCodes | undefined, programErrorCode?: number | undefined);
}
export interface SolanaConnectionStatus {
    connected: boolean;
    cluster: string;
    version?: string;
    slot?: number;
}
export interface WalletInfo {
    publicKey: string;
    balance: number;
    hasPortfolio: boolean;
}
export declare const PROGRAM_CONSTANTS: {
    readonly PORTFOLIO_SEED: "portfolio";
    readonly ASSET_SEED: "asset";
    readonly TRANSACTION_SEED: "transaction";
    readonly GOAL_SEED: "goal";
    readonly DISCRIMINATOR_LENGTH: 8;
    readonly PUBKEY_LENGTH: 32;
    readonly STRING_PREFIX_LENGTH: 4;
    readonly U64_LENGTH: 8;
    readonly I64_LENGTH: 8;
    readonly U32_LENGTH: 4;
    readonly U8_LENGTH: 1;
    readonly BOOL_LENGTH: 1;
};
export declare const ACCOUNT_SIZES: {
    readonly PORTFOLIO: number;
    readonly CRYPTO_ASSET: number;
    readonly TRANSACTION_RECORD: number;
    readonly FINANCIAL_GOAL: number;
};
//# sourceMappingURL=solana.d.ts.map