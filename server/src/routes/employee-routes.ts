// Add missing employee-routes.ts file
import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth-middleware.js';
import { Employee } from '../models/employee-model.js';
import { User } from '../models/user-model.js';
import { ApiError } from '../utils/api-error.js';

const router = express.Router();

// Get all employees
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    
    const query: any = {};
    
    // Search
    if (req.query.q) {
      query.$text = { $search: req.query.q as string };
    }
    
    // Department filter
    if (req.query.department) {
      query.department = req.query.department;
    }
    
    const sort: any = {};
    if (req.query.sort) {
      const sortField = req.query.sort as string;
      const sortOrder = req.query.order === 'desc' ? -1 : 1;
      sort[sortField] = sortOrder;
    } else {
      sort.name = 1;
    }
    
    const [employees, totalCount] = await Promise.all([
      Employee.find(query)
        .populate('user', 'name email role')
        .populate('manager', 'name')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Employee.countDocuments(query),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    res.json({
      data: employees,
      page,
      limit,
      totalCount,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

// Get employee by ID
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('user', 'name email role')
      .populate('manager', 'name');
    
    if (!employee) {
      return next(new ApiError('Employee not found', 404));
    }
    
    res.json(employee);
  } catch (error) {
    next(error);
  }
});

// Create employee (Admin, HR only)
router.post('/', requireAuth, requireRole(['Admin', 'HR']), async (req, res, next) => {
  try {
    const { employeeId, name, email, department, title, managerId, hireDate, salary, phone, address, userId } = req.body;
    
    // Check if employee ID already exists
    const existingEmployee = await Employee.findOne({ employeeId });
    if (existingEmployee) {
      return next(new ApiError('Employee with this ID already exists', 400));
    }
    
    // Create employee
    const employee = await Employee.create({
      employeeId,
      name,
      email,
      department,
      title,
      manager: managerId || null,
      hireDate,
      salary,
      phone,
      address,
      user: userId || null,
    });
    
    res.status(201).json(employee);
  } catch (error) {
    next(error);
  }
});

// Update employee (Admin, HR only)
router.patch('/:id', requireAuth, requireRole(['Admin', 'HR']), async (req, res, next) => {
  try {
    const { employeeId, name, email, department, title, managerId, hireDate, salary, phone, address, userId } = req.body;
    
    const employee = await Employee.findById(req.params.id);
    
    if (!employee) {
      return next(new ApiError('Employee not found', 404));
    }
    
    // Check if employee ID already exists (if changing)
    if (employeeId && employeeId !== employee.employeeId) {
      const existingEmployee = await Employee.findOne({ employeeId });
      if (existingEmployee) {
        return next(new ApiError('Employee with this ID already exists', 400));
      }
    }
    
    // Update fields
    if (employeeId) employee.employeeId = employeeId;
    if (name) employee.name = name;
    if (email) employee.email = email;
    if (department) employee.department = department;
    if (title) employee.title = title;
    if (managerId !== undefined) employee.manager = managerId || null;
    if (hireDate) employee.hireDate = new Date(hireDate);
    if (salary !== undefined) employee.salary = salary;
    if (phone !== undefined) employee.phone = phone;
    if (address !== undefined) employee.address = address;
    if (userId !== undefined) employee.user = userId || null;
    
    await employee.save();
    
    const updatedEmployee = await Employee.findById(req.params.id)
      .populate('user', 'name email role')
      .populate('manager', 'name');
    
    res.json(updatedEmployee);
  } catch (error) {
    next(error);
  }
});

// Delete employee (Admin, HR only)
router.delete('/:id', requireAuth, requireRole(['Admin', 'HR']), async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    
    if (!employee) {
      return next(new ApiError('Employee not found', 404));
    }
    
    await Employee.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
