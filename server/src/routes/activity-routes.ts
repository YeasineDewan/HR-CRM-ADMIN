// Add missing activity-routes.ts file
import express from 'express';
import { requireAuth } from '../middleware/auth-middleware.js';
import { Activity } from '../models/activity-model.js';

const router = express.Router();

// Get all activities
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    
    const query: any = {};
    
    // Filter by actor
    if (req.query.actor) {
      query.actor = req.query.actor;
    }
    
    // Entity filter
    if (req.query.entityType && req.query.entityId) {
      query['entity.type'] = req.query.entityType;
      query['entity.id'] = req.query.entityId;
    }
    
    // Date range filter
    if (req.query.startDate) {
      query.at = { $gte: new Date(req.query.startDate as string) };
    }
    if (req.query.endDate) {
      if (query.at) {
        query.at.$lte = new Date(req.query.endDate as string);
      } else {
        query.at = { $lte: new Date(req.query.endDate as string) };
      }
    }
    
    const sort: any = { at: -1 };
    
    const [activities, totalCount] = await Promise.all([
      Activity.find(query)
        .populate('actor', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Activity.countDocuments(query),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    res.json({
      data: activities,
      page,
      limit,
      totalCount,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
