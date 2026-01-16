/**
 * Application configuration object
 * Contains all environment variables and their default values
 */
export declare const config: {
    NODE_ENV: string;
    PORT: number;
    supabase: {
        url: string;
        anonKey: string;
        serviceRoleKey: string;
        storageBucket: string;
    };
    database: {
        url: string;
    };
    auth: {
        jwtSecret: string;
        nextAuthSecret: string;
        nextAuthUrl: string;
        encryptionKey: string;
    };
    solana: {
        rpcUrl: string;
        network: string;
        cluster: string;
        privateKey: string | undefined;
        programId: string | undefined;
    };
    apis: {
        coingecko: {
            apiKey: string | undefined;
            baseUrl: string;
        };
        alchemy: {
            apiKey: string | undefined;
        };
        plaid: {
            clientId: string | undefined;
            secret: string | undefined;
            env: string;
            webhookUrl: string | undefined;
        };
    };
    email: {
        smtp: {
            host: string | undefined;
            port: number;
            user: string | undefined;
            pass: string | undefined;
        };
    };
    monitoring: {
        sentryDsn: string | undefined;
        vercelAnalyticsId: string | undefined;
        logLevel: string;
    };
    redis: {
        url: string | undefined;
        upstashUrl: string | undefined;
        upstashToken: string | undefined;
    };
    security: {
        corsOrigin: string[];
        webhookSecret: string | undefined;
        maxFileSize: number;
    };
    features: {
        enableBlockchainFeatures: boolean;
        enablePlaidIntegration: boolean;
        enableNotifications: boolean;
        enableRealTimeUpdates: boolean;
    };
    rateLimiting: {
        windowMs: number;
        maxRequests: number;
    };
};
/**
 * Validates that all required environment variables are set
 */
export declare function validateConfig(): void;
export { supabase } from './supabase';
export default config;
//# sourceMappingURL=index.d.ts.map