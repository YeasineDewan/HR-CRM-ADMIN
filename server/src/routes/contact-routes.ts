// Add missing contact-routes.ts file
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth-middleware.js';
import { Contact } from '../models/contact-model.js';
import { ApiError } from '../utils/api-error.js';

const router = express.Router();

// Get all contacts (Admin, Sales only)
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
    
    // Search
    if (req.query.q) {
      query.$text = { $search: req.query.q as string };
    }
    
    // Tag filter
    if (req.query.tag) {
      query.tags = req.query.tag;
    }
    
    const sort: any = {};
    if (req.query.sort) {
      const sortField = req.query.sort as string;
      const sortOrder = req.query.order === 'desc' ? -1 : 1;
      sort[sortField] = sortOrder;
    } else {
      sort.createdAt = -1;
    }
    
    const [contacts, totalCount] = await Promise.all([
      Contact.find(query)
        .populate('owner', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Contact.countDocuments(query),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    res.json({
      data: contacts,
      page,
      limit,
      totalCount,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

// Get contact by ID
router.get('/:id', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const contact = await Contact.findById(req.params.id).populate('owner', 'name');
    
    if (!contact) {
      return next(new ApiError('Contact not found', 404));
    }
    
    // Check if user has access to this contact
    if (req.user.role !== 'Admin' && contact.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to access this contact', 403));
    }
    
    res.json(contact);
  } catch (error) {
    next(error);
  }
});

// Create contact
router.post('/', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const { name, email, phone, company, tags } = req.body;
    
    const contact = await Contact.create({
      name,
      email,
      phone,
      company,
      tags: tags || [],
      owner: req.user._id,
    });
    
    res.status(201).json(contact);
  } catch (error) {
    next(error);
  }
});

// Update contact
router.patch('/:id', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const { name, email, phone, company, tags } = req.body;
    
    const contact = await Contact.findById(req.params.id);
    
    if (!contact) {
      return next(new ApiError('Contact not found', 404));
    }
    
    // Check if user has access to update this contact
    if (req.user.role !== 'Admin' && contact.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to update this contact', 403));
    }
    
    // Update fields
    if (name) contact.name = name;
    if (email) contact.email = email;
    if (phone !== undefined) contact.phone = phone;
    if (company !== undefined) contact.company = company;
    if (tags) contact.tags = tags;
    
    await contact.save();
    
    res.json(contact);
  } catch (error) {
    next(error);
  }
});

// Delete contact
router.delete('/:id', requireAuth, requireRole(['Admin', 'Sales']), async (req, res, next) => {
  try {
    const contact = await Contact.findById(req.params.id);
    
    if (!contact) {
      return next(new ApiError('Contact not found', 404));
    }
    
    // Check if user has access to delete this contact
    if (req.user.role !== 'Admin' && contact.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to delete this contact', 403));
    }
    
    await Contact.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
