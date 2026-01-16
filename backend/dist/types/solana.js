"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ACCOUNT_SIZES = exports.PROGRAM_CONSTANTS = exports.SolanaServiceError = exports.SolanaErrorCodes = void 0;
// Error Types
var SolanaErrorCodes;
(function (SolanaErrorCodes) {
    SolanaErrorCodes[SolanaErrorCodes["UNAUTHORIZED"] = 6000] = "UNAUTHORIZED";
    SolanaErrorCodes[SolanaErrorCodes["INVALID_AMOUNT"] = 6001] = "INVALID_AMOUNT";
    SolanaErrorCodes[SolanaErrorCodes["ASSET_NOT_FOUND"] = 6002] = "ASSET_NOT_FOUND";
    SolanaErrorCodes[SolanaErrorCodes["GOAL_ALREADY_COMPLETED"] = 6003] = "GOAL_ALREADY_COMPLETED";
})(SolanaErrorCodes || (exports.SolanaErrorCodes = SolanaErrorCodes = {}));
class SolanaServiceError extends Error {
    constructor(message, code, programErrorCode) {
        super(message);
        this.code = code;
        this.programErrorCode = programErrorCode;
        this.name = 'SolanaServiceError';
    }
}
exports.SolanaServiceError = SolanaServiceError;
// Program Constants
exports.PROGRAM_CONSTANTS = {
    PORTFOLIO_SEED: 'portfolio',
    ASSET_SEED: 'asset',
    TRANSACTION_SEED: 'transaction',
    GOAL_SEED: 'goal',
    DISCRIMINATOR_LENGTH: 8,
    PUBKEY_LENGTH: 32,
    STRING_PREFIX_LENGTH: 4,
    U64_LENGTH: 8,
    I64_LENGTH: 8,
    U32_LENGTH: 4,
    U8_LENGTH: 1,
    BOOL_LENGTH: 1,
};
// Account Size Calculations
exports.ACCOUNT_SIZES = {
    PORTFOLIO: exports.PROGRAM_CONSTANTS.DISCRIMINATOR_LENGTH +
        exports.PROGRAM_CONSTANTS.PUBKEY_LENGTH +
        exports.PROGRAM_CONSTANTS.U8_LENGTH +
        exports.PROGRAM_CONSTANTS.U32_LENGTH +
        exports.PROGRAM_CONSTANTS.U64_LENGTH +
        exports.PROGRAM_CONSTANTS.I64_LENGTH +
        exports.PROGRAM_CONSTANTS.I64_LENGTH,
    CRYPTO_ASSET: exports.PROGRAM_CONSTANTS.DISCRIMINATOR_LENGTH +
        exports.PROGRAM_CONSTANTS.PUBKEY_LENGTH +
        exports.PROGRAM_CONSTANTS.STRING_PREFIX_LENGTH + 32 + // symbol
        exports.PROGRAM_CONSTANTS.U64_LENGTH +
        exports.PROGRAM_CONSTANTS.U64_LENGTH +
        exports.PROGRAM_CONSTANTS.STRING_PREFIX_LENGTH + 32 + // network
        exports.PROGRAM_CONSTANTS.I64_LENGTH,
    TRANSACTION_RECORD: exports.PROGRAM_CONSTANTS.DISCRIMINATOR_LENGTH +
        exports.PROGRAM_CONSTANTS.PUBKEY_LENGTH +
        exports.PROGRAM_CONSTANTS.STRING_PREFIX_LENGTH + 64 + // transaction_id
        exports.PROGRAM_CONSTANTS.I64_LENGTH +
        exports.PROGRAM_CONSTANTS.STRING_PREFIX_LENGTH + 32 + // transaction_type
        exports.PROGRAM_CONSTANTS.STRING_PREFIX_LENGTH + 32 + // category
        exports.PROGRAM_CONSTANTS.STRING_PREFIX_LENGTH + 128 + // description
        exports.PROGRAM_CONSTANTS.I64_LENGTH,
    FINANCIAL_GOAL: exports.PROGRAM_CONSTANTS.DISCRIMINATOR_LENGTH +
        exports.PROGRAM_CONSTANTS.PUBKEY_LENGTH +
        exports.PROGRAM_CONSTANTS.STRING_PREFIX_LENGTH + 64 + // name
        exports.PROGRAM_CONSTANTS.U64_LENGTH +
        exports.PROGRAM_CONSTANTS.U64_LENGTH +
        exports.PROGRAM_CONSTANTS.I64_LENGTH +
        exports.PROGRAM_CONSTANTS.STRING_PREFIX_LENGTH + 32 + // category
        exports.PROGRAM_CONSTANTS.BOOL_LENGTH +
        exports.PROGRAM_CONSTANTS.I64_LENGTH +
        exports.PROGRAM_CONSTANTS.I64_LENGTH,
};
//# sourceMappingURL=solana.js.map