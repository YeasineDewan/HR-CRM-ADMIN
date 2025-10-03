import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { User } from '../models/user-model.js';
import { Employee } from '../models/employee-model.js';
import { Contact } from '../models/contact-model.js';
import { Lead } from '../models/lead-model.js';
import { Deal } from '../models/deal-model.js';
import { Task } from '../models/task-model.js';
import { logger } from '../utils/logger.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hrcrm')
  .then(() => {
    logger.info('Connected to MongoDB');
    seedDatabase();
  })
  .catch((err) => {
    logger.error('MongoDB connection error:', err);
    process.exit(1);
  });

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Employee.deleteMany({});
    await Contact.deleteMany({});
    await Lead.deleteMany({});
    await Deal.deleteMany({});
    await Task.deleteMany({});
    
    logger.info('Cleared existing data');
    
    // Create users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const hrPassword = await bcrypt.hash('hr123', 10);
    const salesPassword = await bcrypt.hash('sales123', 10);
    const employeePassword = await bcrypt.hash('employee123', 10);

    const admin = await User.create({
      email: 'admin@admin.com',
      passwordHash: adminPassword,
      name: 'Admin User',
      role: 'Admin',
      active: true,
    });

    const hr = await User.create({
      email: 'hr@hr.com',
      passwordHash: hrPassword,
      name: 'HR Manager',
      role: 'HR',
      active: true,
    });

    const sales = await User.create({
      email: 'sales@sales.com',
      passwordHash: salesPassword,
      name: 'Sales Manager',
      role: 'Sales',
      active: true,
    });

    const employee = await User.create({
      email: 'employee@employee.com',
      passwordHash: employeePassword,
      name: 'John Employee',
      role: 'Employee',
      active: true,
    });
    
    logger.info('Created users');
    
    // Create employees
    const hrEmployee = await Employee.create({
      user: hr._id,
      employeeId: 'EMP001',
      name: 'HR Manager',
      email: 'hr@local',
      department: 'HR',
      title: 'HR Manager',
      hireDate: new Date('2020-01-15'),
      salary: 75000,
      phone: '555-123-4567',
      address: '123 Main St, Anytown, USA',
    });
    
    const salesEmployee = await Employee.create({
      user: sales._id,
      employeeId: 'EMP002',
      name: 'Sales Manager',
      email: 'sales@local',
      department: 'Sales',
      title: 'Sales Manager',
      hireDate: new Date('2020-02-20'),
      salary: 80000,
      phone: '555-234-5678',
      address: '456 Oak St, Anytown, USA',
    });
    
    const regularEmployee = await Employee.create({
      user: employee._id,
      employeeId: 'EMP003',
      name: 'John Employee',
      email: 'employee@local',
      department: 'Engineering',
      title: 'Software Engineer',
      manager: hrEmployee._id,
      hireDate: new Date('2021-03-10'),
      salary: 65000,
      phone: '555-345-6789',
      address: '789 Pine St, Anytown, USA',
    });
    
    logger.info('Created employees');
    
    // Create contacts
    const contact1 = await Contact.create({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      phone: '555-111-2222',
      company: 'ABC Corp',
      owner: sales._id,
      tags: ['client', 'tech'],
    });
    
    const contact2 = await Contact.create({
      name: 'Bob Smith',
      email: 'bob@example.com',
      phone: '555-222-3333',
      company: 'XYZ Inc',
      owner: sales._id,
      tags: ['prospect', 'finance'],
    });
    
    logger.info('Created contacts');
    
    // Create leads
    const lead1 = await Lead.create({
      contact: contact1._id,
      source: 'Website',
      stage: 'Qualified',
      value: 15000,
      probability: 60,
      owner: sales._id,
    });
    
    const lead2 = await Lead.create({
      contact: contact2._id,
      source: 'Referral',
      stage: 'New',
      value: 25000,
      probability: 30,
      owner: sales._id,
    });
    
    logger.info('Created leads');
    
    // Create deals
    const deal1 = await Deal.create({
      title: 'Software License Deal',
      contact: contact1._id,
      lead: lead1._id,
      stage: 'Negotiation',
      amount: 15000,
      closeDate: new Date('2023-12-31'),
      owner: sales._id,
    });
    
    const deal2 = await Deal.create({
      title: 'Consulting Services',
      contact: contact2._id,
      stage: 'Prospect',
      amount: 25000,
      closeDate: new Date('2024-03-15'),
      owner: sales._id,
    });
    
    logger.info('Created deals');
    
    // Create tasks
    await Task.create({
      title: 'Follow up with Alice',
      dueDate: new Date('2023-11-15'),
      status: 'open',
      priority: 'high',
      owner: sales._id,
      entity: {
        type: 'contact',
        id: contact1._id,
      },
    });
    
    await Task.create({
      title: 'Prepare proposal for XYZ Inc',
      dueDate: new Date('2023-11-20'),
      status: 'open',
      priority: 'medium',
      owner: sales._id,
      entity: {
        type: 'deal',
        id: deal2._id,
      },
    });
    
    await Task.create({
      title: 'Review employee performance',
      dueDate: new Date('2023-11-30'),
      status: 'open',
      priority: 'medium',
      owner: hr._id,
      entity: {
        type: 'employee',
        id: regularEmployee._id,
      },
    });
    
    logger.info('Created tasks');
    
    logger.info('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database:', error);
    process.exit(1);
  }
};
