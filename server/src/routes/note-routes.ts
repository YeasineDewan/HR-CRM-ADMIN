// Add missing note-routes.ts file
import express from 'express';
import { requireAuth } from '../middleware/auth-middleware.js';
import { Note } from '../models/note-model.js';
import { ApiError } from '../utils/api-error.js';

const router = express.Router();

// Get all notes
router.get('/', requireAuth, async (req, res, next) => {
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
    
    // Entity filter
    if (req.query.entityType && req.query.entityId) {
      query['entity.type'] = req.query.entityType;
      query['entity.id'] = req.query.entityId;
    }
    
    // Search
    if (req.query.q) {
      query.$text = { $search: req.query.q as string };
    }
    
    const sort: any = {};
    if (req.query.sort) {
      const sortField = req.query.sort as string;
      const sortOrder = req.query.order === 'desc' ? -1 : 1;
      sort[sortField] = sortOrder;
    } else {
      sort.createdAt = -1;
    }
    
    const [notes, totalCount] = await Promise.all([
      Note.find(query)
        .populate('owner', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Note.countDocuments(query),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    res.json({
      data: notes,
      page,
      limit,
      totalCount,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

// Get note by ID
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id).populate('owner', 'name');
    
    if (!note) {
      return next(new ApiError('Note not found', 404));
    }
    
    res.json(note);
  } catch (error) {
    next(error);
  }
});

// Create note
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { body, entityType, entityId } = req.body;
    
    if (!entityType || !entityId) {
      return next(new ApiError('Entity type and ID are required', 400));
    }
    
    const note = await Note.create({
      body,
      owner: req.user._id,
      entity: {
        type: entityType,
        id: entityId,
      },
    });
    
    const populatedNote = await Note.findById(note._id).populate('owner', 'name');
    
    res.status(201).json(populatedNote);
  } catch (error) {
    next(error);
  }
});

// Update note
router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const { body } = req.body;
    
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      return next(new ApiError('Note not found', 404));
    }
    
    // Check if user has access to update this note
    if (req.user.role !== 'Admin' && note.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to update this note', 403));
    }
    
    // Update fields
    if (body) note.body = body;
    
    await note.save();
    
    const updatedNote = await Note.findById(req.params.id).populate('owner', 'name');
    
    res.json(updatedNote);
  } catch (error) {
    next(error);
  }
});

// Delete note
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      return next(new ApiError('Note not found', 404));
    }
    
    // Check if user has access to delete this note
    if (req.user.role !== 'Admin' && note.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to delete this note', 403));
    }
    
    await Note.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
