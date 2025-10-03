// Add missing lead-routes.ts file
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth-middleware.js';
import { Lead } from '../models/lead-model.js';
import { ApiError } from '../utils/api-error.js';

const router = express.Router();

// Get all leads (Admin, Sales only)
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
    
    const [leads, totalCount] = await Promise.all([
      Lead.find(query)
        .populate('contact', 'name email company')
        .populate('owner', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Lead.countDocuments(query),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    res.json({
      data: leads,
      page,
      limit,
      totalCount,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

// Get lead by ID
router.get('/:id', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('contact', 'name email company')
      .populate('owner', 'name');
    
    if (!lead) {
      return next(new ApiError('Lead not found', 404));
    }
    
    // Check if user has access to this lead
    if (req.user.role !== 'Admin' && lead.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to access this lead', 403));
    }
    
    res.json(lead);
  } catch (error) {
    next(error);
  }
});

// Create lead
router.post('/', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const { contactId, source, stage, value, probability } = req.body;
    
    const lead = await Lead.create({
      contact: contactId,
      source,
      stage: stage || 'New',
      value: value || 0,
      probability: probability || 0,
      owner: req.user._id,
    });
    
    const populatedLead = await Lead.findById(lead._id)
      .populate('contact', 'name email company')
      .populate('owner', 'name');
    
    res.status(201).json(populatedLead);
  } catch (error) {
    next(error);
  }
});

// Update lead
router.patch('/:id', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const { contactId, source, stage, value, probability } = req.body;
    
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return next(new ApiError('Lead not found', 404));
    }
    
    // Check if user has access to update this lead
    if (req.user.role !== 'Admin' && lead.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to update this lead', 403));
    }
    
    // Update fields
    if (contactId) lead.contact = contactId;
    if (source !== undefined) lead.source = source;
    if (stage) lead.stage = stage;
    if (value !== undefined) lead.value = value;
    if (probability !== undefined) lead.probability = probability;
    
    await lead.save();
    
    const updatedLead = await Lead.findById(req.params.id)
      .populate('contact', 'name email company')
      .populate('owner', 'name');
    
    res.json(updatedLead);
  } catch (error) {
    next(error);
  }
});

// Delete lead
router.delete('/:id', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) {
      return next(new ApiError('Lead not found', 404));
    }
    
    // Check if user has access to delete this lead
    if (req.user.role !== 'Admin' && lead.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to delete this lead', 403));
    }
    
    await Lead.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
