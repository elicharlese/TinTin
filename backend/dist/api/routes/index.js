"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.webhookRoutes = exports.cryptoRoutes = exports.tagRoutes = exports.reportRoutes = exports.alertRoutes = exports.goalRoutes = exports.budgetRoutes = exports.categoryRoutes = exports.healthRoutes = exports.solanaRoutes = exports.accountRoutes = exports.transactionRoutes = exports.authRoutes = void 0;
// Main route exports for the API
var auth_1 = require("./auth");
Object.defineProperty(exports, "authRoutes", { enumerable: true, get: function () { return auth_1.authRoutes; } });
var transactions_1 = require("./transactions");
Object.defineProperty(exports, "transactionRoutes", { enumerable: true, get: function () { return transactions_1.transactionRoutes; } });
var accounts_1 = require("./accounts");
Object.defineProperty(exports, "accountRoutes", { enumerable: true, get: function () { return accounts_1.accountRoutes; } });
var solana_1 = require("./solana");
Object.defineProperty(exports, "solanaRoutes", { enumerable: true, get: function () { return solana_1.solanaRoutes; } });
var health_1 = require("./health");
Object.defineProperty(exports, "healthRoutes", { enumerable: true, get: function () { return health_1.healthRoutes; } });
var categories_1 = require("./categories");
Object.defineProperty(exports, "categoryRoutes", { enumerable: true, get: function () { return categories_1.categoryRoutes; } });
var budgets_1 = require("./budgets");
Object.defineProperty(exports, "budgetRoutes", { enumerable: true, get: function () { return budgets_1.budgetRoutes; } });
var goals_1 = require("./goals");
Object.defineProperty(exports, "goalRoutes", { enumerable: true, get: function () { return goals_1.goalRoutes; } });
var alerts_1 = require("./alerts");
Object.defineProperty(exports, "alertRoutes", { enumerable: true, get: function () { return alerts_1.alertRoutes; } });
var reports_1 = require("./reports");
Object.defineProperty(exports, "reportRoutes", { enumerable: true, get: function () { return reports_1.reportRoutes; } });
// Placeholder exports for routes to be implemented later
exports.tagRoutes = null;
exports.cryptoRoutes = null;
exports.webhookRoutes = null;
//# sourceMappingURL=index.js.map