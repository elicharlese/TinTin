"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
exports.startServer = startServer;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const config_1 = require("@/config");
const logger_1 = require("@/utils/logger");
const errorHandler_1 = require("@/middleware/errorHandler");
const rateLimiter_1 = require("@/middleware/rateLimiter");
const auth_1 = require("@/middleware/auth");
const processor_1 = require("./jobs/processor");
// Import route handlers - using placeholders for now
const routes_1 = require("@/api/routes");
/**
 * Initialize and configure Express application
 */
function createApp() {
    const app = (0, express_1.default)();
    // Security middleware
    app.use((0, helmet_1.default)({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                scriptSrc: ["'self'"],
                imgSrc: ["'self'", "data:", "https:"],
            },
        },
        crossOriginEmbedderPolicy: false,
    }));
    // CORS configuration
    app.use((0, cors_1.default)({
        origin: config_1.config.security.corsOrigin,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    }));
    // Compression middleware
    app.use((0, compression_1.default)());
    // Body parsing middleware
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
    // Rate limiting
    app.use(rateLimiter_1.rateLimiter);
    // Health check endpoint
    app.get('/health', (req, res) => {
        res.json({
            status: 'OK',
            timestamp: new Date().toISOString(),
            environment: config_1.config.NODE_ENV,
            version: process.env.npm_package_version || '1.0.0',
        });
    });
    // API documentation endpoint
    app.get('/api/docs', (req, res) => {
        res.json({
            message: 'TinTin API Documentation',
            version: 'v1',
            endpoints: {
                auth: '/api/auth',
                transactions: '/api/transactions',
                accounts: '/api/accounts',
                categories: '/api/categories',
                tags: '/api/tags',
                budgets: '/api/budgets',
                goals: '/api/goals',
                alerts: '/api/alerts',
                crypto: '/api/crypto',
                reports: '/api/reports',
                webhooks: '/api/webhooks',
            },
        });
    });
    // Public routes (no authentication required)
    if (routes_1.authRoutes)
        app.use('/api/auth', routes_1.authRoutes);
    if (routes_1.webhookRoutes)
        app.use('/api/webhooks', routes_1.webhookRoutes); // Webhooks often need to bypass auth
    // Protected API routes (require authentication)
    app.use('/api', auth_1.authMiddleware);
    if (routes_1.transactionRoutes)
        app.use('/api/transactions', routes_1.transactionRoutes);
    if (routes_1.accountRoutes)
        app.use('/api/accounts', routes_1.accountRoutes);
    if (routes_1.categoryRoutes)
        app.use('/api/categories', routes_1.categoryRoutes);
    if (routes_1.tagRoutes)
        app.use('/api/tags', routes_1.tagRoutes);
    if (routes_1.budgetRoutes)
        app.use('/api/budgets', routes_1.budgetRoutes);
    if (routes_1.goalRoutes)
        app.use('/api/goals', routes_1.goalRoutes);
    if (routes_1.alertRoutes)
        app.use('/api/alerts', routes_1.alertRoutes);
    if (routes_1.cryptoRoutes)
        app.use('/api/crypto', routes_1.cryptoRoutes);
    if (routes_1.reportRoutes)
        app.use('/api/reports', routes_1.reportRoutes);
    // 404 handler for unknown routes
    app.use('*', (req, res) => {
        res.status(404).json({
            success: false,
            error: 'Not Found',
            message: `Route ${req.originalUrl} not found`,
        });
    });
    // Global error handler (must be last)
    app.use(errorHandler_1.errorHandler);
    return app;
}
/**
 * Start the server
 */
async function startServer() {
    try {
        // Validate configuration
        (0, config_1.validateConfig)();
        logger_1.logger.info('Configuration validated successfully');
        // Create Express app
        const app = createApp();
        await processor_1.jobProcessor.initialize();
        // Start server
        const server = app.listen(config_1.config.PORT, () => {
            logger_1.logger.info(`🚀 Server started successfully`);
            logger_1.logger.info(`📡 Environment: ${config_1.config.NODE_ENV}`);
            logger_1.logger.info(`🔗 Server URL: http://localhost:${config_1.config.PORT}`);
            logger_1.logger.info(`📚 API Docs: http://localhost:${config_1.config.PORT}/api/docs`);
            logger_1.logger.info(`❤️  Health Check: http://localhost:${config_1.config.PORT}/health`);
        });
        // Graceful shutdown
        const shutdown = (signal) => {
            logger_1.logger.info(`Received ${signal}. Shutting down gracefully...`);
            server.close(() => {
                logger_1.logger.info('Server closed successfully');
                process.exit(0);
            });
            // Force shutdown after 10 seconds
            setTimeout(() => {
                logger_1.logger.error('Forced shutdown after timeout');
                process.exit(1);
            }, 10000);
        };
        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    }
    catch (error) {
        logger_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
}
// Start server if this file is run directly
if (require.main === module) {
    startServer();
}
//# sourceMappingURL=index.js.map