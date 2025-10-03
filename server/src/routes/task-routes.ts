// Add missing task-routes.ts file
import express from 'express';
import { requireAuth } from '../middleware/auth-middleware.js';
import { Task } from '../models/task-model.js';
import { ApiError } from '../utils/api-error.js';

const router = express.Router();

// Get all tasks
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
    
    // Status filter
    if (req.query.status) {
      query.status = req.query.status;
    }
    
    // Priority filter
    if (req.query.priority) {
      query.priority = req.query.priority;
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
      sort.dueDate = 1;
    }
    
    const [tasks, totalCount] = await Promise.all([
      Task.find(query)
        .populate('owner', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Task.countDocuments(query),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    res.json({
      data: tasks,
      page,
      limit,
      totalCount,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

// Get task by ID
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('owner', 'name');
    
    if (!task) {
      return next(new ApiError('Task not found', 404));
    }
    
    // Check if user has access to this task
    if (req.user.role !== 'Admin' && task.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to access this task', 403));
    }
    
    res.json(task);
  } catch (error) {
    next(error);
  }
});

// Create task
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { title, dueDate, status, priority, entityType, entityId } = req.body;
    
    const taskData: any = {
      title,
      dueDate,
      status: status || 'open',
      priority: priority || 'medium',
      owner: req.user._id,
    };
    
    if (entityType && entityId) {
      taskData.entity = {
        type: entityType,
        id: entityId,
      };
    }
    
    const task = await Task.create(taskData);
    
    const populatedTask = await Task.findById(task._id).populate('owner', 'name');
    
    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
});

// Update task
router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const { title, dueDate, status, priority, entityType, entityId } = req.body;
    
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return next(new ApiError('Task not found', 404));
    }
    
    // Check if user has access to update this task
    if (req.user.role !== 'Admin' && task.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to update this task', 403));
    }
    
    // Update fields
    if (title) task.title = title;
    if (dueDate) task.dueDate = new Date(dueDate);
    if (status) task.status = status;
    if (priority) task.priority = priority;
    
    if (entityType && entityId) {
      task.entity = {
        type: entityType,
        id: entityId,
      };
    } else if (entityType === null && entityId === null) {
      task.entity = undefined;
    }
    
    await task.save();
    
    const updatedTask = await Task.findById(req.params.id).populate('owner', 'name');
    
    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
});

// Delete task
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return next(new ApiError('Task not found', 404));
    }
    
    // Check if user has access to delete this task
    if (req.user.role !== 'Admin' && task.owner.toString() !== req.user._id.toString()) {
      return next(new ApiError('Not authorized to delete this task', 403));
    }
    
    await Task.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
