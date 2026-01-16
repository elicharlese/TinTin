"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.alertRoutes = void 0;
const express_1 = require("express");
const auth_1 = require("../../middleware/auth");
const supabase_1 = require("../../utils/supabase");
const logger_1 = require("../../utils/logger");
const router = (0, express_1.Router)();
exports.alertRoutes = router;
// Validation helper
const validateAlert = (data) => {
    const errors = [];
    if (data.type && !['budget_exceeded', 'goal_milestone', 'unusual_spending', 'low_balance', 'bill_reminder', 'custom'].includes(data.type)) {
        errors.push('Type must be one of: budget_exceeded, goal_milestone, unusual_spending, low_balance, bill_reminder, custom');
    }
    if (data.priority && !['low', 'medium', 'high', 'urgent'].includes(data.priority)) {
        errors.push('Priority must be one of: low, medium, high, urgent');
    }
    return errors;
};
// Get all alerts for authenticated user
router.get('/', auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { unread_only, limit = 50, offset = 0 } = req.query;
        let query = supabase_1.supabase
            .from('alerts')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });
        if (unread_only === 'true') {
            query = query.eq('is_read', false);
        }
        const limitNum = parseInt(limit) || 50;
        const offsetNum = parseInt(offset) || 0;
        query = query.range(offsetNum, offsetNum + limitNum - 1);
        const { data: alerts, error } = await query;
        if (error) {
            logger_1.logger.error('Error fetching alerts:', error);
            return res.status(500).json({ error: 'Failed to fetch alerts' });
        }
        res.json({ alerts });
    }
    catch (error) {
        logger_1.logger.error('Alerts fetch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Get alert statistics
router.get('/stats', auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        // Get counts by status and priority
        const { data: stats, error } = await supabase_1.supabase
            .from('alerts')
            .select('is_read, priority')
            .eq('user_id', userId);
        if (error) {
            logger_1.logger.error('Error fetching alert stats:', error);
            return res.status(500).json({ error: 'Failed to fetch alert statistics' });
        }
        const unreadCount = stats.filter(alert => !alert.is_read).length;
        const totalCount = stats.length;
        const priorityBreakdown = {
            urgent: stats.filter(alert => alert.priority === 'urgent').length,
            high: stats.filter(alert => alert.priority === 'high').length,
            medium: stats.filter(alert => alert.priority === 'medium').length,
            low: stats.filter(alert => alert.priority === 'low').length
        };
        res.json({
            total: totalCount,
            unread: unreadCount,
            read: totalCount - unreadCount,
            priority_breakdown: priorityBreakdown
        });
    }
    catch (error) {
        logger_1.logger.error('Alert stats error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Get alert by ID
router.get('/:id', auth_1.authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        // Basic UUID validation
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return res.status(400).json({ error: 'Invalid alert ID format' });
        }
        const { data: alert, error } = await supabase_1.supabase
            .from('alerts')
            .select('*')
            .eq('id', id)
            .eq('user_id', userId)
            .single();
        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: 'Alert not found' });
            }
            logger_1.logger.error('Error fetching alert:', error);
            return res.status(500).json({ error: 'Failed to fetch alert' });
        }
        res.json({ alert });
    }
    catch (error) {
        logger_1.logger.error('Alert fetch error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Create new alert
router.post('/', auth_1.authMiddleware, async (req, res) => {
    try {
        const { type, title, message, priority, metadata } = req.body;
        const userId = req.user?.id;
        // Validate input
        const validationErrors = validateAlert({ type, priority });
        if (!type) {
            validationErrors.push('Type is required');
        }
        if (!title || title.trim().length === 0) {
            validationErrors.push('Title is required');
        }
        if (!message || message.trim().length === 0) {
            validationErrors.push('Message is required');
        }
        if (validationErrors.length > 0) {
            return res.status(400).json({ error: 'Validation failed', details: validationErrors });
        }
        const { data: alert, error } = await supabase_1.supabase
            .from('alerts')
            .insert({
            user_id: userId,
            type,
            title: title.trim(),
            message: message.trim(),
            priority: priority || 'medium',
            metadata: metadata || null
        })
            .select()
            .single();
        if (error) {
            logger_1.logger.error('Error creating alert:', error);
            return res.status(500).json({ error: 'Failed to create alert' });
        }
        logger_1.logger.info(`Alert created: ${alert.id} by user ${userId}`);
        res.status(201).json({ alert });
    }
    catch (error) {
        logger_1.logger.error('Alert creation error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Mark alert as read
router.patch('/:id/read', auth_1.authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        // Basic UUID validation
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return res.status(400).json({ error: 'Invalid alert ID format' });
        }
        const { data: alert, error } = await supabase_1.supabase
            .from('alerts')
            .update({
            is_read: true,
            read_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        })
            .eq('id', id)
            .eq('user_id', userId)
            .select()
            .single();
        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: 'Alert not found' });
            }
            logger_1.logger.error('Error marking alert as read:', error);
            return res.status(500).json({ error: 'Failed to mark alert as read' });
        }
        logger_1.logger.info(`Alert marked as read: ${id} by user ${userId}`);
        res.json({ alert });
    }
    catch (error) {
        logger_1.logger.error('Alert read error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Mark alert as unread
router.patch('/:id/unread', auth_1.authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        // Basic UUID validation
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return res.status(400).json({ error: 'Invalid alert ID format' });
        }
        const { data: alert, error } = await supabase_1.supabase
            .from('alerts')
            .update({
            is_read: false,
            read_at: null,
            updated_at: new Date().toISOString()
        })
            .eq('id', id)
            .eq('user_id', userId)
            .select()
            .single();
        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: 'Alert not found' });
            }
            logger_1.logger.error('Error marking alert as unread:', error);
            return res.status(500).json({ error: 'Failed to mark alert as unread' });
        }
        logger_1.logger.info(`Alert marked as unread: ${id} by user ${userId}`);
        res.json({ alert });
    }
    catch (error) {
        logger_1.logger.error('Alert unread error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Mark all alerts as read
router.patch('/read-all', auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { data: alerts, error } = await supabase_1.supabase
            .from('alerts')
            .update({
            is_read: true,
            read_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        })
            .eq('user_id', userId)
            .eq('is_read', false)
            .select();
        if (error) {
            logger_1.logger.error('Error marking all alerts as read:', error);
            return res.status(500).json({ error: 'Failed to mark all alerts as read' });
        }
        logger_1.logger.info(`All alerts marked as read by user ${userId}`);
        res.json({
            message: 'All alerts marked as read',
            updated_count: alerts.length
        });
    }
    catch (error) {
        logger_1.logger.error('Alert read all error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Delete alert
router.delete('/:id', auth_1.authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        // Basic UUID validation
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return res.status(400).json({ error: 'Invalid alert ID format' });
        }
        const { error } = await supabase_1.supabase
            .from('alerts')
            .delete()
            .eq('id', id)
            .eq('user_id', userId);
        if (error) {
            logger_1.logger.error('Error deleting alert:', error);
            return res.status(500).json({ error: 'Failed to delete alert' });
        }
        logger_1.logger.info(`Alert deleted: ${id} by user ${userId}`);
        res.status(204).send();
    }
    catch (error) {
        logger_1.logger.error('Alert deletion error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// Delete all read alerts
router.delete('/read-alerts', auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        const { error } = await supabase_1.supabase
            .from('alerts')
            .delete()
            .eq('user_id', userId)
            .eq('is_read', true);
        if (error) {
            logger_1.logger.error('Error deleting read alerts:', error);
            return res.status(500).json({ error: 'Failed to delete read alerts' });
        }
        logger_1.logger.info(`All read alerts deleted by user ${userId}`);
        res.json({ message: 'All read alerts deleted' });
    }
    catch (error) {
        logger_1.logger.error('Alert delete all read error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
//# sourceMappingURL=alerts.js.map