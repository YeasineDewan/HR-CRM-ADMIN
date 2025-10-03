// Add missing deal-routes.ts file
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth-middleware.js';
import { Deal } from '../models/deal-model.js';
import { ApiError } from '../utils/api-error.js';

const router = express.Router();

// Get all deals (Admin, Sales only)
router.get('/', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    
    const query: any = {};
    
    // Filter by owner
    if (req.query.owner === 'me') {
      query.owner = req.user._id;
    } else if (req.query.owner) {
      query.owner = req.query.owner;
    }
    
    // Stage filter
    if (req.query.stage) {
      query.stage = req.query.stage;
    }
    
    const sort: any = {};
    if (req.query.sort) {
      const sortField = req.query.sort as string;
      const sortOrder = req.query.order === 'desc' ? -1 : 1;
      sort[sortField] = sortOrder;
    } else {
      sort.createdAt = -1;
    }
    
    const [deals, totalCount] = await Promise.all([
      Deal.find(query)
        .populate('contact', 'name email company')
        .populate('lead', 'stage value')
        .populate('owner', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Deal.countDocuments(query),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    res.json({
      data: deals,
      page,
      limit,
      totalCount,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

// Get deal by ID
router.get('/:id', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id)
      .populate('contact', 'name email company')
      .populate('lead', 'stage value')
      .populate('owner', 'name');
    
    if (!deal) {
      return next(new ApiError('Deal not found', 404));
    }
    
    // Check if user has access to this deal
    if (req.user.role !== 'Admin' && deal.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to access this deal', 403));
    }
    
    res.json(deal);
  } catch (error) {
    next(error);
  }
});

// Create deal
router.post('/', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const { title, contactId, leadId, stage, amount, closeDate } = req.body;
    
    const deal = await Deal.create({
      title,
      contact: contactId || null,
      lead: leadId || null,
      stage: stage || 'Prospect',
      amount: amount || 0,
      closeDate,
      owner: req.user._id,
    });
    
    const populatedDeal = await Deal.findById(deal._id)
      .populate('contact', 'name email company')
      .populate('lead', 'stage value')
      .populate('owner', 'name');
    
    res.status(201).json(populatedDeal);
  } catch (error) {
    next(error);
  }
});

// Update deal
router.patch('/:id', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const { title, contactId, leadId, stage, amount, closeDate } = req.body;
    
    const deal = await Deal.findById(req.params.id);
    
    if (!deal) {
      return next(new ApiError('Deal not found', 404));
    }
    
    // Check if user has access to update this deal
    if (req.user.role !== 'Admin' && deal.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to update this deal', 403));
    }
    
    // Update fields
    if (title) deal.title = title;
    if (contactId !== undefined) deal.contact = contactId || null;
    if (leadId !== undefined) deal.lead = leadId || null;
    if (stage) deal.stage = stage;
    if (amount !== undefined) deal.amount = amount;
    if (closeDate) deal.closeDate = new Date(closeDate);
    
    await deal.save();
    
    const updatedDeal = await Deal.findById(req.params.id)
      .populate('contact', 'name email company')
      .populate('lead', 'stage value')
      .populate('owner', 'name');
    
    res.json(updatedDeal);
  } catch (error) {
    next(error);
  }
});

// Delete deal
router.delete('/:id', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);
    
    if (!deal) {
      return next(new ApiError('Deal not found', 404));
    }
    
    // Check if user has access to delete this deal
    if (req.user.role !== 'Admin' && deal.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to delete this deal', 403));
    }
    
    await Deal.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Deal deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
