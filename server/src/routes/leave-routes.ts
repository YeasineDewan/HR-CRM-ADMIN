// Add missing leave-routes.ts file
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth-middleware.js';
import { LeaveRequest } from '../models/leave-request-model.js';
import { Employee } from '../models/employee-model.js';
import { ApiError } from '../utils/api-error.js';

const router = express.Router();

// Get all leave requests
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    
    const query: any = {};
    
    // Filter by employee
    if (req.query.employee) {
      query.employee = req.query.employee;
    } else if (req.user.role === 'Employee') {
      // If user is an employee, only show their own leave requests
      const employee = await Employee.findOne({ user: req.user._id });
      if (!employee) {
        return res.json({
          data: [],
          page,
          limit,
          totalCount: 0,
          totalPages: 0,
        });
      }
      query.employee = employee._id;
    }
    
    // Status filter
    if (req.query.status) {
      query.status = req.query.status;
    }
    
    // Type filter
    if (req.query.type) {
      query.type = req.query.type;
    }
    
    // Date range filter
    if (req.query.startDate) {
      query.startDate = { $gte: new Date(req.query.startDate as string) };
    }
    if (req.query.endDate) {
      query.endDate = { $lte: new Date(req.query.endDate as string) };
    }
    
    const sort: any = {};
    if (req.query.sort) {
      const sortField = req.query.sort as string;
      const sortOrder = req.query.order === 'desc' ? -1 : 1;
      sort[sortField] = sortOrder;
    } else {
      sort.createdAt = -1;
    }
    
    const [leaveRequests, totalCount] = await Promise.all([
      LeaveRequest.find(query)
        .populate('employee', 'name employeeId')
        .populate('approver', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      LeaveRequest.countDocuments(query),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    res.json({
      data: leaveRequests,
      page,
      limit,
      totalCount,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

// Get leave request by ID
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const leaveRequest = await LeaveRequest.findById(req.params.id)
      .populate('employee', 'name employeeId')
      .populate('approver', 'name');
    
    if (!leaveRequest) {
      return next(new ApiError('Leave request not found', 404));
    }
    
    // Check if user has access to this leave request
    if (req.user.role === 'Employee') {
      const employee = await Employee.findOne({ user: req.user._id });
      if (!employee || leaveRequest.employee.toString() !== employee._id.toString()) {
        return next(new ApiError('Not authorized to access this leave request', 403));
      }
    }
    
    res.json(leaveRequest);
  } catch (error) {
    next(error);
  }
});

// Create leave request
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { employeeId, type, startDate, endDate, reason } = req.body;
    
    let employee;
    
    if (req.user.role === 'Employee') {
      // If user is an employee, use their own employee record
      employee = await Employee.findOne({ user: req.user._id });
      if (!employee) {
        return next(new ApiError('Employee record not found', 404));
      }
    } else {
      // If user is Admin or HR, they can create leave requests for any employee
      if (!employeeId) {
        return next(new ApiError('Employee ID is required', 400));
      }
      employee = await Employee.findById(employeeId);
      if (!employee) {
        return next(new ApiError('Employee not found', 404));
      }
    }
    
    const leaveRequest = await LeaveRequest.create({
      employee: employee._id,
      type,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      status: 'pending',
      reason,
    });
    
    const populatedLeaveRequest = await LeaveRequest.findById(leaveRequest._id)
      .populate('employee', 'name employeeId')
      .populate('approver', 'name');
    
    res.status(201).json(populatedLeaveRequest);
  } catch (error) {
    next(error);
  }
});

// Approve leave request (Admin, HR only)
router.patch('/:id/approve', requireAuth, requireRole(['Admin', 'HR']), async (req, res, next) => {
  try {
    const leaveRequest = await LeaveRequest.findById(req.params.id);
    
    if (!leaveRequest) {
      return next(new ApiError('Leave request not found', 404));
    }
    
    if (leaveRequest.status !== 'pending') {
      return next(new ApiError('Leave request is not pending', 400));
    }
    
    leaveRequest.status = 'approved';
    leaveRequest.approver = req.user._id;
    
    await leaveRequest.save();
    
    const updatedLeaveRequest = await LeaveRequest.findById(req.params.id)
      .populate('employee', 'name employeeId')
      .populate('approver', 'name');
    
    res.json(updatedLeaveRequest);
  } catch (error) {
    next(error);
  }
});

// Reject leave request (Admin, HR only)
router.patch('/:id/reject', requireAuth, requireRole(['Admin', 'HR']), async (req, res, next) => {
  try {
    const leaveRequest = await LeaveRequest.findById(req.params.id);
    
    if (!leaveRequest) {
      return next(new ApiError('Leave request not found', 404));
    }
    
    if (leaveRequest.status !== 'pending') {
      return next(new ApiError('Leave request is not pending', 400));
    }
    
    leaveRequest.status = 'rejected';
    leaveRequest.approver = req.user._id;
    
    await leaveRequest.save();
    
    const updatedLeaveRequest = await LeaveRequest.findById(req.params.id)
      .populate('employee', 'name employeeId')
      .populate('approver', 'name');
    
    res.json(updatedLeaveRequest);
  } catch (error) {
    next(error);
  }
});

// Delete leave request
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const leaveRequest = await LeaveRequest.findById(req.params.id);
    
    if (!leaveRequest) {
      return next(new ApiError('Leave request not found', 404));
    }
    
    // Only Admin, HR, or the employee who created the request can delete it
    if (req.user.role === 'Employee') {
      const employee = await Employee.findOne({ user: req.user._id });
      if (!employee || leaveRequest.employee.toString() !== employee._id.toString()) {
        return next(new ApiError('Not authorized to delete this leave request', 403));
      }
    }
    
    // Cannot delete approved or rejected leave requests
    if (leaveRequest.status !== 'pending' && req.user.role === 'Employee') {
      return next(new ApiError('Cannot delete approved or rejected leave requests', 400));
    }
    
    await LeaveRequest.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Leave request deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
