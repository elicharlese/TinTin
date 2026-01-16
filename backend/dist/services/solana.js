"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.solanaService = exports.SolanaService = void 0;
const web3_js_1 = require("@solana/web3.js");
const anchor_1 = require("@coral-xyz/anchor");
const config_1 = require("@/config");
const logger_1 = require("@/utils/logger");
/**
 * Solana service for interacting with the TinTin Finance program
 */
class SolanaService {
    constructor() {
        this.program = null;
        this.wallet = null;
        this.connection = new web3_js_1.Connection(config_1.config.solana.rpcUrl, 'confirmed');
        this.programId = new web3_js_1.PublicKey(config_1.config.solana.programId || 'Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS');
        if (config_1.config.solana.privateKey) {
            const keypair = web3_js_1.Keypair.fromSecretKey(Buffer.from(config_1.config.solana.privateKey, 'base64'));
            this.wallet = new anchor_1.Wallet(keypair);
        }
    }
    /**
     * Initialize the Anchor program
     */
    async initializeProgram() {
        if (!this.wallet) {
            throw new Error('Wallet not configured');
        }
        const provider = new anchor_1.AnchorProvider(this.connection, this.wallet, {
            commitment: 'confirmed',
        });
        // Load the IDL (Interface Definition Language) for the program
        // In a real implementation, you would load this from a file or URL
        const idl = await this.loadProgramIdl();
        this.program = new anchor_1.Program(idl, this.programId, provider);
    }
    /**
     * Load the program IDL
     * This is a placeholder - in production, load from the actual compiled IDL
     */
    async loadProgramIdl() {
        // This would typically be loaded from the compiled program
        return {
            version: '0.1.0',
            name: 'tintin_finance',
            instructions: [
                {
                    name: 'initializePortfolio',
                    accounts: [
                        { name: 'portfolio', isMut: true, isSigner: false },
                        { name: 'user', isMut: true, isSigner: true },
                        { name: 'systemProgram', isMut: false, isSigner: false },
                    ],
                    args: [{ name: 'portfolioBump', type: 'u8' }],
                },
                {
                    name: 'addAsset',
                    accounts: [
                        { name: 'portfolio', isMut: true, isSigner: false },
                        { name: 'asset', isMut: true, isSigner: false },
                        { name: 'user', isMut: true, isSigner: true },
                        { name: 'systemProgram', isMut: false, isSigner: false },
                    ],
                    args: [
                        { name: 'symbol', type: 'string' },
                        { name: 'amount', type: 'u64' },
                        { name: 'priceUsd', type: 'u64' },
                        { name: 'network', type: 'string' },
                    ],
                },
            ],
            accounts: [
                {
                    name: 'Portfolio',
                    type: {
                        kind: 'struct',
                        fields: [
                            { name: 'owner', type: 'publicKey' },
                            { name: 'bump', type: 'u8' },
                            { name: 'totalAssets', type: 'u32' },
                            { name: 'totalValueUsd', type: 'u64' },
                            { name: 'createdAt', type: 'i64' },
                            { name: 'updatedAt', type: 'i64' },
                        ],
                    },
                },
            ],
        };
    }
    /**
     * Initialize a user portfolio on-chain
     */
    async initializePortfolio(userPublicKey) {
        try {
            if (!this.program) {
                await this.initializeProgram();
            }
            const userPubkey = new web3_js_1.PublicKey(userPublicKey);
            // Derive portfolio PDA (Program Derived Address)
            const [portfolioPda, portfolioBump] = await web3_js_1.PublicKey.findProgramAddress([Buffer.from('portfolio'), userPubkey.toBuffer()], this.programId);
            const tx = await this.program.methods
                .initializePortfolio(portfolioBump)
                .accounts({
                portfolio: portfolioPda,
                user: userPubkey,
                systemProgram: web3_js_1.SystemProgram.programId,
            })
                .rpc();
            logger_1.logger.info('Portfolio initialized on Solana', {
                userPublicKey,
                portfolioPda: portfolioPda.toString(),
                transaction: tx,
            });
            return tx;
        }
        catch (error) {
            logger_1.logger.error('Failed to initialize portfolio on Solana', {
                error: error instanceof Error ? error.message : String(error),
                userPublicKey,
            });
            throw error;
        }
    }
    /**
     * Add a crypto asset to the on-chain portfolio
     */
    async addAsset(userPublicKey, symbol, amount, priceUsd, network) {
        try {
            if (!this.program) {
                await this.initializeProgram();
            }
            const userPubkey = new web3_js_1.PublicKey(userPublicKey);
            // Derive portfolio PDA
            const [portfolioPda] = await web3_js_1.PublicKey.findProgramAddress([Buffer.from('portfolio'), userPubkey.toBuffer()], this.programId);
            // Generate a new keypair for the asset account
            const assetKeypair = web3_js_1.Keypair.generate();
            const tx = await this.program.methods
                .addAsset(symbol, new anchor_1.BN(amount * 1000000), // Convert to 6 decimal precision
            new anchor_1.BN(priceUsd * 1000000), network)
                .accounts({
                portfolio: portfolioPda,
                asset: assetKeypair.publicKey,
                user: userPubkey,
                systemProgram: web3_js_1.SystemProgram.programId,
            })
                .signers([assetKeypair])
                .rpc();
            logger_1.logger.info('Asset added to Solana portfolio', {
                userPublicKey,
                symbol,
                amount,
                priceUsd,
                network,
                assetAccount: assetKeypair.publicKey.toString(),
                transaction: tx,
            });
            return tx;
        }
        catch (error) {
            logger_1.logger.error('Failed to add asset to Solana portfolio', {
                error: error instanceof Error ? error.message : String(error),
                userPublicKey,
                symbol,
            });
            throw error;
        }
    }
    /**
     * Record a transaction on-chain for audit trail
     */
    async recordTransaction(userPublicKey, transactionId, amount, transactionType, category, description) {
        try {
            if (!this.program) {
                await this.initializeProgram();
            }
            const userPubkey = new web3_js_1.PublicKey(userPublicKey);
            // Derive portfolio PDA
            const [portfolioPda] = await web3_js_1.PublicKey.findProgramAddress([Buffer.from('portfolio'), userPubkey.toBuffer()], this.programId);
            // Generate a new keypair for the transaction record
            const transactionKeypair = web3_js_1.Keypair.generate();
            const tx = await this.program.methods
                .recordTransaction(transactionId, new anchor_1.BN(amount * 100), // Convert to cents
            transactionType, category, description)
                .accounts({
                portfolio: portfolioPda,
                transaction: transactionKeypair.publicKey,
                user: userPubkey,
                systemProgram: web3_js_1.SystemProgram.programId,
            })
                .signers([transactionKeypair])
                .rpc();
            logger_1.logger.info('Transaction recorded on Solana', {
                userPublicKey,
                transactionId,
                amount,
                transactionType,
                category,
                onChainTransaction: tx,
            });
            return tx;
        }
        catch (error) {
            logger_1.logger.error('Failed to record transaction on Solana', {
                error: error instanceof Error ? error.message : String(error),
                userPublicKey,
                transactionId,
            });
            throw error;
        }
    }
    /**
     * Get portfolio data from Solana
     */
    async getPortfolio(userPublicKey) {
        try {
            if (!this.program) {
                await this.initializeProgram();
            }
            const userPubkey = new web3_js_1.PublicKey(userPublicKey);
            // Derive portfolio PDA
            const [portfolioPda] = await web3_js_1.PublicKey.findProgramAddress([Buffer.from('portfolio'), userPubkey.toBuffer()], this.programId);
            const portfolio = await this.program.account.portfolio.fetch(portfolioPda);
            return {
                address: portfolioPda.toString(),
                owner: portfolio.owner.toString(),
                totalAssets: portfolio.totalAssets,
                totalValueUsd: portfolio.totalValueUsd.toNumber() / 1000000,
                createdAt: new Date(portfolio.createdAt.toNumber() * 1000),
                updatedAt: new Date(portfolio.updatedAt.toNumber() * 1000),
            };
        }
        catch (error) {
            logger_1.logger.error('Failed to get portfolio from Solana', {
                error: error instanceof Error ? error.message : String(error),
                userPublicKey,
            });
            return null;
        }
    }
    /**
     * Check Solana connection status
     */
    async checkConnection() {
        try {
            await this.connection.getLatestBlockhash();
            return true;
        }
        catch (error) {
            logger_1.logger.error('Solana connection failed', {
                error: error instanceof Error ? error.message : String(error),
            });
            return false;
        }
    }
    /**
     * Get SOL balance for a public key
     */
    async getBalance(publicKey) {
        try {
            const pubkey = new web3_js_1.PublicKey(publicKey);
            const balance = await this.connection.getBalance(pubkey);
            return balance / web3_js_1.LAMPORTS_PER_SOL;
        }
        catch (error) {
            logger_1.logger.error('Failed to get SOL balance', {
                error: error instanceof Error ? error.message : String(error),
                publicKey,
            });
            return 0;
        }
    }
}
exports.SolanaService = SolanaService;
// Export singleton instance
exports.solanaService = new SolanaService();
//# sourceMappingURL=solana.js.map