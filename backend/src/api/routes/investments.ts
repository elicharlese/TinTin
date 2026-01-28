import { Router, Request, Response } from 'express'
import { InvestmentService } from '../../services/investment.service'
import { validateWithZod } from '../../middleware/validation'
import {
  createInvestmentSchema,
  updateInvestmentSchema,
  investmentTransactionSchema,
  paginationSchema,
  idSchema
} from '../../lib/schemas'
import { logger } from '../../utils/logger'

const router = Router()

/**
 * GET /api/investments
 * Get all investments for the authenticated user
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      })
    }

    const investments = await InvestmentService.getInvestments(userId)

    res.json({
      success: true,
      data: investments,
      count: investments.length
    })
  } catch (error) {
    logger.error('Error getting investments:', error)
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to retrieve investments'
    })
  }
})

/**
 * POST /api/investments
 * Create a new investment
 */
router.post('/', validateWithZod(createInvestmentSchema), async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      })
    }

    const investmentData = {
      ...req.body,
      account_id: req.body.account_id // Ensure account belongs to user (checked in service)
    }

    const investment = await InvestmentService.createInvestment(investmentData)

    res.status(201).json({
      success: true,
      data: investment,
      message: 'Investment created successfully'
    })
  } catch (error) {
    logger.error('Error creating investment:', error)
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to create investment'
    })
  }
})

/**
 * GET /api/investments/:id
 * Get investment by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      })
    }

    const investmentId = req.params.id
    const investment = await InvestmentService.getInvestmentById(investmentId, userId)

    if (!investment) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Investment not found'
      })
    }

    res.json({
      success: true,
      data: investment
    })
  } catch (error) {
    logger.error('Error getting investment by ID:', error)
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to retrieve investment'
    })
  }
})

/**
 * PUT /api/investments/:id
 * Update investment
 */
router.put('/:id', validateWithZod(updateInvestmentSchema), async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      })
    }

    const investmentId = req.params.id
    const investment = await InvestmentService.updateInvestment(investmentId, userId, req.body)

    if (!investment) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Investment not found'
      })
    }

    res.json({
      success: true,
      data: investment,
      message: 'Investment updated successfully'
    })
  } catch (error) {
    logger.error('Error updating investment:', error)
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to update investment'
    })
  }
})

/**
 * DELETE /api/investments/:id
 * Delete investment
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      })
    }

    const investmentId = req.params.id
    const deleted = await InvestmentService.deleteInvestment(investmentId, userId)

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'Investment not found'
      })
    }

    res.json({
      success: true,
      message: 'Investment deleted successfully'
    })
  } catch (error) {
    logger.error('Error deleting investment:', error)
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to delete investment'
    })
  }
})

/**
 * GET /api/investments/:id/transactions
 * Get investment transactions
 */
router.get('/:id/transactions', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      })
    }

    const investmentId = req.params.id
    const transactions = await InvestmentService.getInvestmentTransactions(investmentId, userId)

    res.json({
      success: true,
      data: transactions,
      count: transactions.length
    })
  } catch (error) {
    logger.error('Error getting investment transactions:', error)
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to retrieve investment transactions'
    })
  }
})

/**
 * POST /api/investments/:id/transactions
 * Add investment transaction
 */
router.post('/:id/transactions', validateWithZod(investmentTransactionSchema), async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      })
    }

    const investmentId = req.params.id
    const transactionData = {
      ...req.body,
      investment_id: investmentId
    }

    const transaction = await InvestmentService.addInvestmentTransaction(transactionData)

    res.status(201).json({
      success: true,
      data: transaction,
      message: 'Investment transaction added successfully'
    })
  } catch (error) {
    logger.error('Error adding investment transaction:', error)
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to add investment transaction'
    })
  }
})

/**
 * GET /api/investments/portfolio/summary
 * Get portfolio summary
 */
router.get('/portfolio/summary', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'User not authenticated'
      })
    }

    const summary = await InvestmentService.getPortfolioSummary(userId)

    res.json({
      success: true,
      data: summary
    })
  } catch (error) {
    logger.error('Error getting portfolio summary:', error)
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to retrieve portfolio summary'
    })
  }
})

/**
 * GET /api/investments/market/:symbol
 * Get market data for a symbol
 */
router.get('/market/:symbol', async (req: Request, res: Response) => {
  try {
    const symbol = req.params.symbol.toUpperCase()
    const marketData = await InvestmentService.getMarketData(symbol)

    res.json({
      success: true,
      data: marketData
    })
  } catch (error) {
    logger.error('Error getting market data:', error)
    res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'Failed to retrieve market data'
    })
  }
})

export { router as investmentRoutes }