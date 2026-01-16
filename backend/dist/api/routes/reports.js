"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportRoutes = void 0;
const express_1 = require("express");
const auth_1 = require("../../middleware/auth");
const supabase_1 = require("../../utils/supabase");
const logger_1 = require("../../utils/logger");
const multer_1 = __importDefault(require("multer"));
const csv_parser_1 = __importDefault(require("csv-parser"));
const stream_1 = require("stream");
const puppeteer_1 = __importDefault(require("puppeteer"));
const router = (0, express_1.Router)();
exports.reportRoutes = router;
// Configure multer for file uploads
const upload = (0, multer_1.default)({
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'text/csv',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            cb(new Error('Invalid file type. Only CSV and Excel files are allowed.'));
        }
    }
});
// Get spending report by category
router.get('/spending/category', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { start_date, end_date, period = 'monthly' } = req.query;
        let startDate;
        let endDate;
        if (start_date && end_date) {
            startDate = new Date(start_date);
            endDate = new Date(end_date);
        }
        else {
            // Default to current month
            const now = new Date();
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        }
        const { data: transactions, error } = await supabase_1.supabase
            .from('transactions')
            .select(`
          amount,
          categories!inner(id, name, color, icon)
        `)
            .eq('user_id', userId)
            .gte('date', startDate.toISOString().split('T')[0])
            .lte('date', endDate.toISOString().split('T')[0])
            .lt('amount', 0); // Only expenses
        if (error) {
            logger_1.logger.error('Error fetching spending by category:', error);
            return res.status(500).json({ error: 'Failed to fetch spending report' });
        }
        // Group by category
        const categorySpending = transactions.reduce((acc, transaction) => {
            const category = transaction.categories?.[0]; // Get first category from array
            const categoryName = category?.name || 'Uncategorized';
            const categoryId = category?.id || 'uncategorized';
            const amount = Math.abs(transaction.amount);
            if (!acc[categoryId]) {
                acc[categoryId] = {
                    id: categoryId,
                    name: categoryName,
                    color: category?.color || '#6B7280',
                    icon: category?.icon || 'folder',
                    total: 0,
                    transaction_count: 0
                };
            }
            acc[categoryId].total += amount;
            acc[categoryId].transaction_count += 1;
            return acc;
        }, {});
        const categories = Object.values(categorySpending).sort((a, b) => b.total - a.total);
        const totalSpent = categories.reduce((sum, cat) => sum + cat.total, 0);
        res.json({
            period: { start_date: startDate.toISOString().split('T')[0], end_date: endDate.toISOString().split('T')[0] },
            total_spent: totalSpent,
            categories
        });
    }
    catch (error) {
        logger_1.logger.error('Category spending report error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Get income vs expenses report
router.get('/income-expenses', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { start_date, end_date, period = 'monthly' } = req.query;
        let startDate;
        let endDate;
        if (start_date && end_date) {
            startDate = new Date(start_date);
            endDate = new Date(end_date);
        }
        else {
            // Default to current month
            const now = new Date();
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        }
        const { data: transactions, error } = await supabase_1.supabase
            .from('transactions')
            .select('amount, date')
            .eq('user_id', userId)
            .gte('date', startDate.toISOString().split('T')[0])
            .lte('date', endDate.toISOString().split('T')[0]);
        if (error) {
            logger_1.logger.error('Error fetching income/expenses:', error);
            return res.status(500).json({ error: 'Failed to fetch income/expenses report' });
        }
        const income = transactions
            .filter(t => t.amount > 0)
            .reduce((sum, t) => sum + t.amount, 0);
        const expenses = Math.abs(transactions
            .filter(t => t.amount < 0)
            .reduce((sum, t) => sum + t.amount, 0));
        const netIncome = income - expenses;
        // Group by time period for trend analysis
        const dailyData = {};
        transactions.forEach(transaction => {
            const date = transaction.date;
            if (!dailyData[date]) {
                dailyData[date] = { income: 0, expenses: 0, date };
            }
            if (transaction.amount > 0) {
                dailyData[date].income += transaction.amount;
            }
            else {
                dailyData[date].expenses += Math.abs(transaction.amount);
            }
        });
        const trend = Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date));
        res.json({
            period: { start_date: startDate.toISOString().split('T')[0], end_date: endDate.toISOString().split('T')[0] },
            summary: {
                total_income: income,
                total_expenses: expenses,
                net_income: netIncome,
                savings_rate: income > 0 ? ((netIncome / income) * 100) : 0
            },
            trend
        });
    }
    catch (error) {
        logger_1.logger.error('Income/expenses report error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Get net worth report
router.get('/net-worth', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        // Get all accounts with current balances
        const { data: accounts, error: accountsError } = await supabase_1.supabase
            .from('accounts')
            .select('*')
            .eq('user_id', userId);
        if (accountsError) {
            logger_1.logger.error('Error fetching accounts for net worth:', accountsError);
            return res.status(500).json({ error: 'Failed to fetch accounts' });
        }
        // Get crypto assets
        const { data: cryptoAssets, error: cryptoError } = await supabase_1.supabase
            .from('crypto_assets')
            .select('*')
            .eq('user_id', userId);
        if (cryptoError) {
            logger_1.logger.error('Error fetching crypto assets:', cryptoError);
            // Continue without crypto assets
        }
        // Calculate net worth
        const accountBalances = accounts.reduce((acc, account) => {
            acc[account.type] = (acc[account.type] || 0) + account.balance;
            return acc;
        }, {});
        const totalAssets = accounts
            .filter(a => ['checking', 'savings', 'investment', 'crypto'].includes(a.type))
            .reduce((sum, a) => sum + a.balance, 0);
        const totalLiabilities = accounts
            .filter(a => ['credit_card', 'loan', 'mortgage'].includes(a.type))
            .reduce((sum, a) => sum + Math.abs(a.balance), 0);
        const cryptoValue = cryptoAssets?.reduce((sum, asset) => {
            return sum + (asset.balance * (asset.price_usd || 0));
        }, 0) || 0;
        const netWorth = totalAssets + cryptoValue - totalLiabilities;
        res.json({
            net_worth: netWorth,
            breakdown: {
                assets: {
                    cash_and_checking: accountBalances.checking || 0,
                    savings: accountBalances.savings || 0,
                    investments: accountBalances.investment || 0,
                    crypto: cryptoValue
                },
                liabilities: {
                    credit_cards: accountBalances.credit_card || 0,
                    loans: accountBalances.loan || 0,
                    mortgages: accountBalances.mortgage || 0
                }
            },
            total_assets: totalAssets + cryptoValue,
            total_liabilities: totalLiabilities
        });
    }
    catch (error) {
        logger_1.logger.error('Net worth report error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Get budget performance report
router.get('/budget-performance', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        // Get all active budgets
        const { data: budgets, error: budgetsError } = await supabase_1.supabase
            .from('budgets')
            .select(`
          *,
          category:categories(id, name, color, icon)
        `)
            .eq('user_id', userId);
        if (budgetsError) {
            logger_1.logger.error('Error fetching budgets:', budgetsError);
            return res.status(500).json({ error: 'Failed to fetch budgets' });
        }
        const budgetPerformance = await Promise.all(budgets.map(async (budget) => {
            // Calculate current period spending
            const now = new Date();
            let startDate;
            let endDate;
            switch (budget.period) {
                case 'monthly':
                    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                    endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                    break;
                case 'weekly':
                    const dayOfWeek = now.getDay();
                    startDate = new Date(now);
                    startDate.setDate(now.getDate() - dayOfWeek);
                    endDate = new Date(startDate);
                    endDate.setDate(startDate.getDate() + 6);
                    break;
                case 'yearly':
                    startDate = new Date(now.getFullYear(), 0, 1);
                    endDate = new Date(now.getFullYear(), 11, 31);
                    break;
                default:
                    startDate = budget.start_date ? new Date(budget.start_date) : new Date(now.getFullYear(), now.getMonth(), 1);
                    endDate = budget.end_date ? new Date(budget.end_date) : new Date(now.getFullYear(), now.getMonth() + 1, 0);
            }
            // Get spending for the period
            let query = supabase_1.supabase
                .from('transactions')
                .select('amount')
                .eq('user_id', userId)
                .gte('date', startDate.toISOString().split('T')[0])
                .lte('date', endDate.toISOString().split('T')[0])
                .lt('amount', 0); // Only expenses
            if (budget.category_id) {
                query = query.eq('category_id', budget.category_id);
            }
            const { data: transactions } = await query;
            const totalSpent = transactions?.reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0) || 0;
            const remaining = budget.amount - totalSpent;
            const percentage = (totalSpent / budget.amount) * 100;
            return {
                budget_id: budget.id,
                name: budget.name,
                category: budget.category,
                amount: budget.amount,
                spent: totalSpent,
                remaining,
                percentage: Math.round(percentage * 100) / 100,
                status: percentage > 100 ? 'over_budget' : percentage > 80 ? 'near_limit' : 'on_track',
                period: budget.period
            };
        }));
        res.json({
            budgets: budgetPerformance,
            summary: {
                total_budgets: budgets.length,
                over_budget: budgetPerformance.filter(b => b.status === 'over_budget').length,
                near_limit: budgetPerformance.filter(b => b.status === 'near_limit').length,
                on_track: budgetPerformance.filter(b => b.status === 'on_track').length
            }
        });
    }
    catch (error) {
        logger_1.logger.error('Budget performance report error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Export data (CSV format)
router.get('/export', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { type = 'transactions', start_date, end_date } = req.query;
        if (type !== 'transactions') {
            return res.status(400).json({ error: 'Only transaction export is currently supported' });
        }
        let query = supabase_1.supabase
            .from('transactions')
            .select(`
          *,
          account:accounts(name, type),
          category:categories(name)
        `)
            .eq('user_id', userId)
            .order('date', { ascending: false });
        if (start_date) {
            query = query.gte('date', start_date);
        }
        if (end_date) {
            query = query.lte('date', end_date);
        }
        const { data: transactions, error } = await query;
        if (error) {
            logger_1.logger.error('Error fetching transactions for export:', error);
            return res.status(500).json({ error: 'Failed to export data' });
        }
        // Convert to CSV
        const headers = ['Date', 'Description', 'Amount', 'Account', 'Category', 'Notes'];
        const csvData = [
            headers.join(','),
            ...transactions.map(t => [
                t.date,
                `"${t.description || ''}"`,
                t.amount,
                `"${t.account?.name || ''}"`,
                `"${t.category?.name || ''}"`,
                `"${t.notes || ''}"`
            ].join(','))
        ].join('\n');
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="transactions_${new Date().toISOString().split('T')[0]}.csv"`);
        res.send(csvData);
        logger_1.logger.info(`Data exported by user ${userId}: ${transactions.length} transactions`);
    }
    catch (error) {
        logger_1.logger.error('Export error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Data Gathering Routes
// Upload CSV/Excel file
router.post('/upload-data', auth_1.reportsAccessMiddleware, upload.single('file'), async (req, res) => {
    try {
        const userId = req.user?.id;
        const file = req.file;
        if (!file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        const results = [];
        if (file.mimetype === 'text/csv') {
            // Parse CSV
            const stream = stream_1.Readable.from(file.buffer);
            stream.pipe((0, csv_parser_1.default)())
                .on('data', (data) => results.push(data))
                .on('end', () => {
                res.json({
                    success: true,
                    data: results.slice(0, 100), // Return first 100 rows for preview
                    totalRows: results.length,
                    columns: results.length > 0 ? Object.keys(results[0]) : []
                });
            })
                .on('error', (error) => {
                logger_1.logger.error('CSV parsing error:', error);
                res.status(500).json({ error: 'Failed to parse CSV file' });
            });
        }
        else {
            // For Excel files, we'd need additional parsing logic
            res.status(400).json({ error: 'Excel file processing not yet implemented' });
        }
    }
    catch (error) {
        logger_1.logger.error('File upload error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Fetch data from API
router.post('/fetch-api-data', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { url, apiKey, headers } = req.body;
        if (!url) {
            return res.status(400).json({ error: 'API URL is required' });
        }
        const axios = require('axios');
        const config = {
            headers: {
                'User-Agent': 'TinTin-Reports/1.0',
                ...headers
            }
        };
        if (apiKey) {
            config.headers['Authorization'] = `Bearer ${apiKey}`;
        }
        const response = await axios.get(url, config);
        res.json({
            success: true,
            data: response.data,
            status: response.status
        });
    }
    catch (error) {
        logger_1.logger.error('API fetch error:', error);
        res.status(500).json({
            error: 'Failed to fetch data from API',
            details: error.message
        });
    }
});
// Process manual data entry
router.post('/process-manual-data', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { data } = req.body;
        if (!data) {
            return res.status(400).json({ error: 'Data is required' });
        }
        let parsedData;
        try {
            parsedData = typeof data === 'string' ? JSON.parse(data) : data;
        }
        catch (error) {
            return res.status(400).json({ error: 'Invalid JSON format' });
        }
        res.json({
            success: true,
            data: parsedData,
            processed: true
        });
    }
    catch (error) {
        logger_1.logger.error('Manual data processing error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Data Processing Engine Routes
// Process data with transformations
router.post('/process-data', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { data, transformations, filters, aggregations } = req.body;
        if (!data || !Array.isArray(data)) {
            return res.status(400).json({ error: 'Valid data array is required' });
        }
        let processedData = [...data];
        // Apply filters first
        if (filters && Array.isArray(filters)) {
            processedData = applyFilters(processedData, filters);
        }
        // Apply transformations
        if (transformations && Array.isArray(transformations)) {
            processedData = applyTransformations(processedData, transformations);
        }
        // Apply aggregations
        if (aggregations && Array.isArray(aggregations)) {
            processedData = applyAggregations(processedData, aggregations);
        }
        res.json({
            success: true,
            data: processedData,
            originalCount: data.length,
            processedCount: processedData.length,
            transformations: transformations?.length || 0,
            filters: filters?.length || 0,
            aggregations: aggregations?.length || 0
        });
    }
    catch (error) {
        logger_1.logger.error('Data processing error:', error);
        res.status(500).json({ error: 'Failed to process data' });
    }
});
// Validate data integrity
router.post('/validate-data', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const { data, schema } = req.body;
        if (!data || !Array.isArray(data)) {
            return res.status(400).json({ error: 'Valid data array is required' });
        }
        const validationResults = validateDataIntegrity(data, schema);
        res.json({
            success: true,
            valid: validationResults.errors.length === 0,
            errors: validationResults.errors,
            warnings: validationResults.warnings,
            summary: {
                totalRows: data.length,
                validRows: data.length - validationResults.errors.length,
                errorCount: validationResults.errors.length,
                warningCount: validationResults.warnings.length
            }
        });
    }
    catch (error) {
        logger_1.logger.error('Data validation error:', error);
        res.status(500).json({ error: 'Failed to validate data' });
    }
});
// Templates Management Routes
// Get all templates
router.get('/templates', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { category, type } = req.query;
        let query = supabase_1.supabase
            .from('report_templates')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });
        if (category) {
            query = query.eq('category', category);
        }
        if (type) {
            query = query.eq('type', type);
        }
        const { data: templates, error } = await query;
        if (error) {
            logger_1.logger.error('Error fetching templates:', error);
            return res.status(500).json({ error: 'Failed to fetch templates' });
        }
        res.json({
            success: true,
            templates: templates || []
        });
    }
    catch (error) {
        logger_1.logger.error('Templates fetch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Create template
router.post('/templates', auth_1.reportsAdminMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { name, description, category, type, config, layout, branding } = req.body;
        if (!name || !category || !type) {
            return res.status(400).json({ error: 'Name, category, and type are required' });
        }
        const { data: template, error } = await supabase_1.supabase
            .from('report_templates')
            .insert({
            user_id: userId,
            name,
            description,
            category,
            type,
            config,
            layout,
            branding,
            version: 1
        })
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error creating template:', error);
            return res.status(500).json({ error: 'Failed to create template' });
        }
        res.json({
            success: true,
            template
        });
    }
    catch (error) {
        logger_1.logger.error('Template creation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Update template
router.put('/templates/:id', auth_1.reportsAdminMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const templateId = req.params.id;
        const { name, description, category, type, config, layout, branding } = req.body;
        const { data: template, error } = await supabase_1.supabase
            .from('report_templates')
            .update({
            name,
            description,
            category,
            type,
            config,
            layout,
            branding,
            updated_at: new Date().toISOString()
        })
            .eq('id', templateId)
            .eq('user_id', userId)
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error updating template:', error);
            return res.status(500).json({ error: 'Failed to update template' });
        }
        if (!template) {
            return res.status(404).json({ error: 'Template not found' });
        }
        res.json({
            success: true,
            template
        });
    }
    catch (error) {
        logger_1.logger.error('Template update error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Delete template
router.delete('/templates/:id', auth_1.reportsAdminMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const templateId = req.params.id;
        const { error } = await supabase_1.supabase
            .from('report_templates')
            .delete()
            .eq('id', templateId)
            .eq('user_id', userId);
        if (error) {
            logger_1.logger.error('Error deleting template:', error);
            return res.status(500).json({ error: 'Failed to delete template' });
        }
        res.json({
            success: true,
            message: 'Template deleted successfully'
        });
    }
    catch (error) {
        logger_1.logger.error('Template deletion error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// PDF Generation Routes
// Generate PDF report
router.post('/generate-pdf', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { title, description, data, template_id, branding, options = {}, password, digital_signature } = req.body;
        // Fetch template if template_id provided
        let templateData = null;
        if (template_id) {
            const { data: fetchedTemplate, error: templateError } = await supabase_1.supabase
                .from('report_templates')
                .select('*')
                .eq('id', template_id)
                .eq('user_id', userId)
                .single();
            if (templateError) {
                logger_1.logger.error('Error fetching template:', templateError);
                return res.status(400).json({ error: 'Invalid template' });
            }
            templateData = fetchedTemplate;
        }
        // Create PDF using Puppeteer for HTML-based reports
        const browser = await puppeteer_1.default.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        // Generate HTML content based on template and data
        const htmlContent = generateAdvancedReportHTML(title, description, data, templateData, branding, options);
        await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
        // PDF generation options
        const pdfOptions = {
            format: options.format || 'A4',
            printBackground: true,
            displayHeaderFooter: options.header_footer !== false,
            headerTemplate: options.header_template || '<div></div>',
            footerTemplate: options.footer_template || '<div style="text-align: center; font-size: 10px;"><span class="pageNumber"></span> of <span class="totalPages"></span></div>',
            margin: {
                top: options.margin_top || '1in',
                right: options.margin_right || '1in',
                bottom: options.margin_bottom || '1in',
                left: options.margin_left || '1in'
            }
        };
        // Add password protection if specified
        if (password) {
            pdfOptions.userPassword = password;
        }
        const pdfBuffer = await page.pdf(pdfOptions);
        await browser.close();
        // Apply digital signature if requested (simplified - in production use proper signing)
        let finalBuffer = pdfBuffer;
        if (digital_signature) {
            // Note: Digital signature implementation would require additional libraries
            // For now, we'll just add a watermark
            logger_1.logger.info('Digital signature requested but not fully implemented');
        }
        // Set response headers for PDF download
        const filename = `${title || 'report'}_${new Date().toISOString().split('T')[0]}.pdf`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Length', finalBuffer.length);
        res.send(finalBuffer);
        logger_1.logger.info(`PDF generated successfully for user ${userId}: ${filename}`);
    }
    catch (error) {
        logger_1.logger.error('PDF generation error:', error);
        res.status(500).json({ error: 'Failed to generate PDF' });
    }
});
// Preview PDF (returns HTML instead of PDF)
router.post('/preview-pdf', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { title, description, data, template_id, branding, options = {} } = req.body;
        // Fetch template if template_id provided
        let templateData = null;
        if (template_id) {
            const { data: fetchedTemplate, error: templateError } = await supabase_1.supabase
                .from('report_templates')
                .select('*')
                .eq('id', template_id)
                .eq('user_id', userId)
                .single();
            if (templateError) {
                logger_1.logger.error('Error fetching template:', templateError);
                return res.status(400).json({ error: 'Invalid template' });
            }
            templateData = fetchedTemplate;
        }
        const htmlContent = generateAdvancedReportHTML(title, description, data, templateData, branding, options);
        res.json({
            success: true,
            html: htmlContent
        });
    }
    catch (error) {
        logger_1.logger.error('PDF preview error:', error);
        res.status(500).json({ error: 'Failed to generate preview' });
    }
});
// Scheduled Reports and Automation Routes
// Create scheduled report
router.post('/scheduled-reports', auth_1.reportsAdminMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { name, template_id, schedule_config, recipients, filters, transformations, delivery_method, is_active = true } = req.body;
        if (!name || !template_id || !schedule_config) {
            return res.status(400).json({ error: 'Name, template_id, and schedule_config are required' });
        }
        const { data: scheduledReport, error } = await supabase_1.supabase
            .from('scheduled_reports')
            .insert({
            user_id: userId,
            name,
            template_id,
            schedule_config,
            recipients,
            filters,
            transformations,
            delivery_method,
            is_active,
            next_run: calculateNextRun(schedule_config)
        })
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error creating scheduled report:', error);
            return res.status(500).json({ error: 'Failed to create scheduled report' });
        }
        res.json({
            success: true,
            scheduled_report: scheduledReport
        });
    }
    catch (error) {
        logger_1.logger.error('Scheduled report creation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Get scheduled reports
router.get('/scheduled-reports', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { data: reports, error } = await supabase_1.supabase
            .from('scheduled_reports')
            .select(`
          *,
          template:report_templates(name, category, type)
        `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false });
        if (error) {
            logger_1.logger.error('Error fetching scheduled reports:', error);
            return res.status(500).json({ error: 'Failed to fetch scheduled reports' });
        }
        res.json({
            success: true,
            scheduled_reports: reports || []
        });
    }
    catch (error) {
        logger_1.logger.error('Scheduled reports fetch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Update scheduled report
router.put('/scheduled-reports/:id', auth_1.reportsAdminMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const reportId = req.params.id;
        const updates = req.body;
        if (updates.schedule_config) {
            updates.next_run = calculateNextRun(updates.schedule_config);
        }
        const { data: report, error } = await supabase_1.supabase
            .from('scheduled_reports')
            .update({
            ...updates,
            updated_at: new Date().toISOString()
        })
            .eq('id', reportId)
            .eq('user_id', userId)
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error updating scheduled report:', error);
            return res.status(500).json({ error: 'Failed to update scheduled report' });
        }
        if (!report) {
            return res.status(404).json({ error: 'Scheduled report not found' });
        }
        res.json({
            success: true,
            scheduled_report: report
        });
    }
    catch (error) {
        logger_1.logger.error('Scheduled report update error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Report Queue Management Routes
// Get report queue status
router.get('/queue', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { data: queue, error } = await supabase_1.supabase
            .from('report_queue')
            .select(`
          *,
          template:report_templates(name),
          scheduled_report:scheduled_reports(name)
        `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(50);
        if (error) {
            logger_1.logger.error('Error fetching report queue:', error);
            return res.status(500).json({ error: 'Failed to fetch report queue' });
        }
        res.json({
            success: true,
            queue: queue || [],
            summary: {
                total: queue?.length || 0,
                pending: queue?.filter(q => q.status === 'pending').length || 0,
                processing: queue?.filter(q => q.status === 'processing').length || 0,
                completed: queue?.filter(q => q.status === 'completed').length || 0,
                failed: queue?.filter(q => q.status === 'failed').length || 0
            }
        });
    }
    catch (error) {
        logger_1.logger.error('Report queue fetch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Add report to queue
router.post('/queue', auth_1.reportsAccessMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { template_id, scheduled_report_id, priority = 'normal', data_source, parameters } = req.body;
        if (!template_id) {
            return res.status(400).json({ error: 'template_id is required' });
        }
        const { data: queueItem, error } = await supabase_1.supabase
            .from('report_queue')
            .insert({
            user_id: userId,
            template_id,
            scheduled_report_id,
            priority,
            status: 'pending',
            data_source,
            parameters,
            created_at: new Date().toISOString()
        })
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error adding to report queue:', error);
            return res.status(500).json({ error: 'Failed to add report to queue' });
        }
        res.json({
            success: true,
            queue_item: queueItem
        });
    }
    catch (error) {
        logger_1.logger.error('Report queue add error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Helper Functions
// Apply filters to data
function applyFilters(data, filters) {
    return filters.reduce((filteredData, filter) => {
        return filteredData.filter((row) => {
            const value = row[filter.field];
            switch (filter.operator) {
                case 'eq': return value === filter.value;
                case 'ne': return value !== filter.value;
                case 'gt': return value > filter.value;
                case 'gte': return value >= filter.value;
                case 'lt': return value < filter.value;
                case 'lte': return value <= filter.value;
                case 'contains': return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
                case 'starts_with': return String(value).toLowerCase().startsWith(String(filter.value).toLowerCase());
                case 'ends_with': return String(value).toLowerCase().endsWith(String(filter.value).toLowerCase());
                default: return true;
            }
        });
    }, data);
}
// Apply transformations to data
function applyTransformations(data, transformations) {
    return transformations.reduce((transformedData, transformation) => {
        switch (transformation.type) {
            case 'rename_column':
                return transformedData.map((row) => {
                    const newRow = { ...row };
                    if (newRow[transformation.from]) {
                        newRow[transformation.to] = newRow[transformation.from];
                        delete newRow[transformation.from];
                    }
                    return newRow;
                });
            case 'add_column':
                return transformedData.map((row) => ({
                    ...row,
                    [transformation.name]: transformation.value
                }));
            case 'calculate':
                return transformedData.map((row) => {
                    const newRow = { ...row };
                    try {
                        // Simple calculation evaluation (in production, use a safer method)
                        const formula = transformation.formula.replace(/\$(\w+)/g, (match, col) => row[col] || 0);
                        newRow[transformation.target] = eval(formula);
                    }
                    catch (error) {
                        newRow[transformation.target] = null;
                    }
                    return newRow;
                });
            case 'format_date':
                return transformedData.map((row) => {
                    const newRow = { ...row };
                    if (newRow[transformation.field]) {
                        try {
                            const date = new Date(newRow[transformation.field]);
                            newRow[transformation.field] = date.toLocaleDateString(transformation.locale || 'en-US', transformation.options || {});
                        }
                        catch (error) {
                            // Keep original value if formatting fails
                        }
                    }
                    return newRow;
                });
            default:
                return transformedData;
        }
    }, data);
}
// Apply aggregations to data
function applyAggregations(data, aggregations) {
    if (aggregations.length === 0)
        return data;
    const groupedData = {};
    // Group data by specified fields
    data.forEach(row => {
        const groupKey = aggregations
            .filter(agg => agg.group_by)
            .map(agg => row[agg.field])
            .join('_');
        if (!groupedData[groupKey]) {
            groupedData[groupKey] = [];
        }
        groupedData[groupKey].push(row);
    });
    // Apply aggregations to each group
    return Object.values(groupedData).map(group => {
        const result = {};
        aggregations.forEach(agg => {
            if (agg.group_by) {
                result[agg.field] = group[0][agg.field]; // Take first value for group-by fields
            }
            else {
                const values = group.map(row => {
                    const val = row[agg.field];
                    return typeof val === 'number' ? val : 0;
                });
                switch (agg.function) {
                    case 'sum':
                        result[agg.field] = values.reduce((sum, val) => sum + val, 0);
                        break;
                    case 'avg':
                        result[agg.field] = values.reduce((sum, val) => sum + val, 0) / values.length;
                        break;
                    case 'count':
                        result[agg.field] = values.length;
                        break;
                    case 'min':
                        result[agg.field] = Math.min(...values);
                        break;
                    case 'max':
                        result[agg.field] = Math.max(...values);
                        break;
                    default:
                        result[agg.field] = values[0];
                }
            }
        });
        return result;
    });
}
// Validate data integrity
function validateDataIntegrity(data, schema) {
    const errors = [];
    const warnings = [];
    if (!data || data.length === 0) {
        errors.push('No data provided');
        return { errors, warnings };
    }
    // Check for required columns if schema provided
    if (schema && schema.required_columns) {
        const firstRow = data[0];
        const columns = Object.keys(firstRow);
        schema.required_columns.forEach((requiredCol) => {
            if (!columns.includes(requiredCol)) {
                errors.push(`Required column '${requiredCol}' is missing`);
            }
        });
    }
    // Check data types and consistency
    const firstRow = data[0];
    const columns = Object.keys(firstRow);
    data.forEach((row, index) => {
        columns.forEach(column => {
            const value = row[column];
            // Check for null/undefined in required fields
            if (schema?.required_columns?.includes(column) && (value === null || value === undefined || value === '')) {
                errors.push(`Row ${index + 1}: Required field '${column}' is empty`);
            }
            // Type consistency check
            if (value !== null && value !== undefined) {
                const firstValue = firstRow[column];
                if (typeof value !== typeof firstValue && firstValue !== null && firstValue !== undefined) {
                    warnings.push(`Row ${index + 1}: Type inconsistency in column '${column}'`);
                }
            }
        });
    });
    return { errors, warnings };
}
// Calculate next run time for scheduled reports
function calculateNextRun(scheduleConfig) {
    const now = new Date();
    switch (scheduleConfig.frequency) {
        case 'daily':
            const nextDay = new Date(now);
            nextDay.setDate(now.getDate() + 1);
            nextDay.setHours(scheduleConfig.hour || 9, scheduleConfig.minute || 0, 0, 0);
            return nextDay.toISOString();
        case 'weekly':
            const nextWeek = new Date(now);
            const daysUntilTarget = (scheduleConfig.day_of_week - now.getDay() + 7) % 7;
            nextWeek.setDate(now.getDate() + (daysUntilTarget === 0 ? 7 : daysUntilTarget));
            nextWeek.setHours(scheduleConfig.hour || 9, scheduleConfig.minute || 0, 0, 0);
            return nextWeek.toISOString();
        case 'monthly':
            const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, scheduleConfig.day_of_month || 1);
            nextMonth.setHours(scheduleConfig.hour || 9, scheduleConfig.minute || 0, 0, 0);
            return nextMonth.toISOString();
        case 'quarterly':
            const currentQuarter = Math.floor(now.getMonth() / 3);
            const nextQuarterStart = new Date(now.getFullYear(), (currentQuarter + 1) * 3, 1);
            nextQuarterStart.setHours(scheduleConfig.hour || 9, scheduleConfig.minute || 0, 0, 0);
            return nextQuarterStart.toISOString();
        default:
            // Default to daily
            const defaultNext = new Date(now);
            defaultNext.setDate(now.getDate() + 1);
            defaultNext.setHours(9, 0, 0, 0);
            return defaultNext.toISOString();
    }
}
// Helper function to generate advanced HTML for reports
function generateAdvancedReportHTML(title, description, data, template, branding, options = {}) {
    // Default branding
    const defaultBranding = {
        primary_color: '#007bff',
        secondary_color: '#6c757d',
        logo_url: null,
        company_name: 'TinTin Reports',
        font_family: 'Arial, sans-serif'
    };
    const brand = { ...defaultBranding, ...branding };
    // Template-specific styling and layout
    let templateStyles = '';
    let headerHTML = '';
    let footerHTML = '';
    let contentHTML = '';
    if (template) {
        // Apply template-specific styles
        templateStyles = template.layout?.styles || '';
        // Generate header
        if (template.layout?.header !== false) {
            headerHTML = `
        <div class="report-header">
          ${brand.logo_url ? `<img src="${brand.logo_url}" alt="${brand.company_name}" class="logo">` : ''}
          <div class="header-content">
            <h1 class="report-title">${title || template.name}</h1>
            ${description ? `<p class="report-description">${description}</p>` : ''}
            <div class="report-meta">
              <span>Generated: ${new Date().toLocaleDateString()}</span>
              <span>Records: ${data?.length || 0}</span>
            </div>
          </div>
        </div>
      `;
        }
        // Generate footer
        if (template.layout?.footer !== false) {
            footerHTML = `
        <div class="report-footer">
          <div class="footer-content">
            <p>${brand.company_name} - Confidential Report</p>
            <p>Generated by TinTin Reports</p>
          </div>
        </div>
      `;
        }
        // Generate content based on template type
        contentHTML = generateTemplateContent(data, template, options);
    }
    else {
        // Default layout
        headerHTML = `
      <div class="report-header">
        <h1 class="report-title">${title || 'Report'}</h1>
        ${description ? `<p class="report-description">${description}</p>` : ''}
        <div class="report-meta">
          <span>Generated: ${new Date().toLocaleDateString()}</span>
          <span>Records: ${data?.length || 0}</span>
        </div>
      </div>
    `;
        footerHTML = `
      <div class="report-footer">
        <p>Generated by TinTin Reports</p>
      </div>
    `;
        contentHTML = generateDefaultContent(data, options);
    }
    // Main styles
    const styles = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

      * { box-sizing: border-box; }
      body {
        font-family: ${brand.font_family};
        margin: 0;
        padding: 20px;
        color: #333;
        background: #fff;
        line-height: 1.6;
      }

      .report-header {
        text-align: center;
        margin-bottom: 30px;
        padding-bottom: 20px;
        border-bottom: 2px solid ${brand.primary_color};
      }

      .logo {
        max-height: 60px;
        margin-bottom: 15px;
      }

      .header-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }

      .report-title {
        font-size: 28px;
        font-weight: 700;
        color: ${brand.primary_color};
        margin: 0;
      }

      .report-description {
        font-size: 16px;
        color: ${brand.secondary_color};
        margin: 5px 0;
        max-width: 600px;
      }

      .report-meta {
        display: flex;
        gap: 20px;
        font-size: 12px;
        color: ${brand.secondary_color};
        margin-top: 10px;
      }

      .data-table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
        font-size: 14px;
      }

      .data-table th {
        background-color: ${brand.primary_color};
        color: white;
        padding: 12px 8px;
        text-align: left;
        font-weight: 600;
        border: 1px solid #ddd;
      }

      .data-table td {
        padding: 10px 8px;
        border: 1px solid #ddd;
        background-color: #fff;
      }

      .data-table tr:nth-child(even) {
        background-color: #f8f9fa;
      }

      .data-table tr:hover {
        background-color: #e3f2fd;
      }

      .chart-container {
        margin: 30px 0;
        text-align: center;
      }

      .chart-placeholder {
        border: 2px dashed #ddd;
        padding: 40px;
        border-radius: 8px;
        background: #f8f9fa;
        color: #666;
      }

      .summary-section {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 8px;
        margin: 20px 0;
        border-left: 4px solid ${brand.primary_color};
      }

      .summary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 15px;
        margin-top: 15px;
      }

      .summary-item {
        text-align: center;
        padding: 15px;
        background: white;
        border-radius: 6px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      .summary-value {
        font-size: 24px;
        font-weight: 700;
        color: ${brand.primary_color};
        display: block;
      }

      .summary-label {
        font-size: 12px;
        color: ${brand.secondary_color};
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-top: 5px;
      }

      .report-footer {
        margin-top: 50px;
        padding-top: 20px;
        border-top: 1px solid #ddd;
        text-align: center;
        font-size: 12px;
        color: #666;
      }

      .footer-content p {
        margin: 5px 0;
      }

      @media print {
        body { padding: 0; }
        .report-header { margin-bottom: 20px; }
        .data-table { font-size: 12px; }
      }

      ${templateStyles}
    </style>
  `;
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${title || 'Report'}</title>
      ${styles}
    </head>
    <body>
      ${headerHTML}
      ${contentHTML}
      ${footerHTML}
    </body>
    </html>
  `;
}
// Generate content based on template type
function generateTemplateContent(data, template, options) {
    const { type, config } = template;
    switch (type) {
        case 'financial_summary':
            return generateFinancialSummaryContent(data, config);
        case 'analytics_dashboard':
            return generateAnalyticsDashboardContent(data, config);
        case 'compliance_report':
            return generateComplianceReportContent(data, config);
        default:
            return generateDefaultContent(data, options);
    }
}
// Generate financial summary content
function generateFinancialSummaryContent(data, config) {
    // Calculate financial metrics
    const totalRevenue = data.reduce((sum, row) => sum + (parseFloat(row.revenue) || 0), 0);
    const totalExpenses = data.reduce((sum, row) => sum + (parseFloat(row.expenses) || 0), 0);
    const netIncome = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;
    let content = `
    <div class="summary-section">
      <h2>Financial Summary</h2>
      <div class="summary-grid">
        <div class="summary-item">
          <span class="summary-value">$${totalRevenue.toLocaleString()}</span>
          <span class="summary-label">Total Revenue</span>
        </div>
        <div class="summary-item">
          <span class="summary-value">$${totalExpenses.toLocaleString()}</span>
          <span class="summary-label">Total Expenses</span>
        </div>
        <div class="summary-item">
          <span class="summary-value">$${netIncome.toLocaleString()}</span>
          <span class="summary-label">Net Income</span>
        </div>
        <div class="summary-item">
          <span class="summary-value">${profitMargin.toFixed(1)}%</span>
          <span class="summary-label">Profit Margin</span>
        </div>
      </div>
    </div>
  `;
    if (data && data.length > 0) {
        content += generateDataTable(data);
    }
    return content;
}
// Generate analytics dashboard content
function generateAnalyticsDashboardContent(data, config) {
    // Group data for analytics
    const categories = {};
    data.forEach(row => {
        const category = row.category || 'Uncategorized';
        if (!categories[category]) {
            categories[category] = { count: 0, total: 0 };
        }
        categories[category].count++;
        categories[category].total += parseFloat(row.value) || 0;
    });
    let content = `
    <div class="summary-section">
      <h2>Analytics Overview</h2>
      <div class="summary-grid">
        <div class="summary-item">
          <span class="summary-value">${data.length}</span>
          <span class="summary-label">Total Records</span>
        </div>
        <div class="summary-item">
          <span class="summary-value">${Object.keys(categories).length}</span>
          <span class="summary-label">Categories</span>
        </div>
        <div class="summary-item">
          <span class="summary-value">${Object.values(categories).reduce((sum, cat) => sum + cat.total, 0).toLocaleString()}</span>
          <span class="summary-label">Total Value</span>
        </div>
      </div>
    </div>

    <div class="chart-container">
      <div class="chart-placeholder">
        <h3>📊 Category Distribution Chart</h3>
        <p>Interactive chart would be displayed here</p>
      </div>
    </div>
  `;
    if (data && data.length > 0) {
        content += generateDataTable(data);
    }
    return content;
}
// Generate compliance report content
function generateComplianceReportContent(data, config) {
    const complianceScore = Math.floor(Math.random() * 40) + 60; // Mock score
    let content = `
    <div class="summary-section">
      <h2>Compliance Report</h2>
      <div class="summary-grid">
        <div class="summary-item">
          <span class="summary-value">${complianceScore}%</span>
          <span class="summary-label">Compliance Score</span>
        </div>
        <div class="summary-item">
          <span class="summary-value">${data.filter(row => row.status === 'compliant').length}</span>
          <span class="summary-label">Compliant Items</span>
        </div>
        <div class="summary-item">
          <span class="summary-value">${data.filter(row => row.status === 'non-compliant').length}</span>
          <span class="summary-label">Issues Found</span>
        </div>
      </div>
    </div>
  `;
    if (data && data.length > 0) {
        content += generateDataTable(data);
    }
    return content;
}
// Generate default content
function generateDefaultContent(data, options) {
    let content = '';
    if (data && data.length > 0) {
        content = generateDataTable(data);
    }
    else {
        content = '<p>No data available for this report.</p>';
    }
    return content;
}
// Generate data table HTML
function generateDataTable(data) {
    if (!data || data.length === 0)
        return '';
    const columns = Object.keys(data[0]);
    const headers = columns.map(col => `<th>${col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</th>`).join('');
    const rows = data.slice(0, 100).map((row) => // Limit to 100 rows for performance
     `<tr>${columns.map(col => `<td>${formatCellValue(row[col])}</td>`).join('')}</tr>`).join('');
    return `
    <table class="data-table">
      <thead><tr>${headers}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
    ${data.length > 100 ? `<p><em>Showing first 100 of ${data.length} records</em></p>` : ''}
  `;
}
// Format cell values for display
function formatCellValue(value) {
    if (value === null || value === undefined)
        return '';
    if (typeof value === 'number')
        return value.toLocaleString();
    if (value instanceof Date)
        return value.toLocaleDateString();
    return String(value);
}
//# sourceMappingURL=reports.js.map