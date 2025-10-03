import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Button,
  Input,
  Select,
  SelectItem,
  Chip,
  addToast,
  useDisclosure,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { DataTable } from '@/components/data-table/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { ModalForm } from '../components/modal-form';
import {
  useGetEmployeesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
} from '../store/api';

const employeeSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  department: z.string().min(1, 'Department is required'),
  title: z.string().min(1, 'Job title is required'),
  salary: z.coerce.number().min(0, 'Salary must be a positive number'),
  phone: z.string().optional(),
  address: z.string().optional(),
  hireDate: z.string().min(1, 'Hire date is required'),
  managerId: z.string().optional(),
});

type EmployeeFormData = z.infer<typeof employeeSchema>;

export const EmployeesPage: React.FC = () => {
  const [page, setPage] = React.useState(1);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [sortKey, setSortKey] = React.useState('name');
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc'>('asc');
  const [selectedEmployee, setSelectedEmployee] = React.useState<any>(null);
  
  const { isOpen, onOpen, onClose } = useDisclosure();
  
  const { data, isLoading, refetch } = useGetEmployeesQuery({
    page,
    limit: 10,
    q: searchQuery,
    sort: sortKey,
    order: sortDirection,
  });
  
  const [createEmployee, { isLoading: isCreating }] = useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [deleteEmployee, { isLoading: isDeleting }] = useDeleteEmployeeMutation();
  
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      employeeId: '',
      name: '',
      email: '',
      department: '',
      title: '',
      salary: 0,
      phone: '',
      address: '',
      hireDate: new Date().toISOString().split('T')[0],
      managerId: '',
    },
  });

  const handleSort = (key: string, direction: 'asc' | 'desc') => {
    setSortKey(key);
    setSortDirection(direction);
  };

  const handleAddEmployee = () => {
    setSelectedEmployee(null);
    reset({
      employeeId: '',
      name: '',
      email: '',
      department: '',
      title: '',
      salary: 0,
      phone: '',
      address: '',
      hireDate: new Date().toISOString().split('T')[0],
      managerId: '',
    });
    onOpen();
  };

  const handleEditEmployee = (employee: any) => {
    setSelectedEmployee(employee);
    reset({
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      title: employee.title,
      salary: employee.salary,
      phone: employee.phone || '',
      address: employee.address || '',
      hireDate: new Date(employee.hireDate).toISOString().split('T')[0],
      managerId: employee.manager?.id || '',
    });
    onOpen();
  };

  const handleDeleteEmployee = async (id: string) => {
    if (confirm('Are you sure you want to delete this employee?')) {
      try {
        await deleteEmployee(id).unwrap();
        addToast({
          title: 'Success',
          description: 'Employee deleted successfully',
          severity: 'success',
        });
        refetch();
      } catch (error: any) {
        addToast({
          title: 'Error',
          description: error.data?.message || 'Failed to delete employee',
          severity: 'danger',
        });
      }
    }
  };

  const onSubmit = async (data: EmployeeFormData) => {
    try {
      if (selectedEmployee) {
        await updateEmployee({
          id: selectedEmployee.id,
          ...data,
        }).unwrap();
        addToast({
          title: 'Success',
          description: 'Employee updated successfully',
          severity: 'success',
        });
      } else {
        await createEmployee(data).unwrap();
        addToast({
          title: 'Success',
          description: 'Employee created successfully',
          severity: 'success',
        });
      }
      onClose();
      refetch();
    } catch (error: any) {
      addToast({
        title: 'Error',
        description: error.data?.message || 'Failed to save employee',
        severity: 'danger',
      });
    }
  };

  // Define columns for TanStack Table
  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "employeeId",
      header: "ID",
    },
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "department",
      header: "Department",
      cell: ({ row }) => (
        <Chip color="primary" variant="flat" size="sm">
          {row.original.department}
        </Chip>
      ),
    },
    {
      accessorKey: "title",
      header: "Title",
    },
    {
      accessorKey: "salary",
      header: "Salary",
      cell: ({ row }) => `$${row.original.salary.toLocaleString()}`,
    },
    {
      accessorKey: "hireDate",
      header: "Hire Date",
      cell: ({ row }) => new Date(row.original.hireDate).toLocaleDateString(),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button
            isIconOnly
            size="sm"
            variant="light"
            onPress={() => handleEditEmployee(row.original)}
          >
            <Icon icon="lucide:edit" className="text-default-500" />
          </Button>
          <Button
            isIconOnly
            size="sm"
            variant="light"
            color="danger"
            isLoading={isDeleting}
            onPress={() => handleDeleteEmployee(row.original.id)}
          >
            <Icon icon="lucide:trash" className="text-danger" />
          </Button>
        </div>
      ),
    },
  ];

  const departments = ['HR', 'Engineering', 'Sales', 'Marketing', 'Finance', 'Operations', 'IT'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Employees</h1>
        <Button
          color="primary"
          startContent={<Icon icon="lucide:plus" />}
          onPress={handleAddEmployee}
        >
          Add Employee
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        onRowClick={handleEditEmployee}
        serverPagination={{
          pageCount: data?.totalPages || 1,
          pageIndex: page - 1,
          pageSize: 10,
        }}
        onPaginationChange={(pageIndex) => setPage(pageIndex + 1)}
        onFilterChange={(columnId, value) => {
          if (columnId === 'global') {
            setSearchQuery(value);
          }
        }}
        onSortingChange={(sorting) => {
          if (sorting.length > 0) {
            setSortKey(sorting[0].id);
            setSortDirection(sorting[0].desc ? 'desc' : 'asc');
          }
        }}
        searchable={true}
      />

      <ModalForm
        isOpen={isOpen}
        onClose={onClose}
        title={selectedEmployee ? 'Edit Employee' : 'Add Employee'}
        onSubmit={handleSubmit(onSubmit)}
        isSubmitting={isCreating || isUpdating}
        size="lg"
      >
        <form className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="employeeId"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Employee ID"
                  placeholder="EMP001"
                  isInvalid={!!errors.employeeId}
                  errorMessage={errors.employeeId?.message}
                />
              )}
            />
            
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Full Name"
                  placeholder="John Doe"
                  isInvalid={!!errors.name}
                  errorMessage={errors.name?.message}
                />
              )}
            />
            
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Email"
                  placeholder="john.doe@example.com"
                  isInvalid={!!errors.email}
                  errorMessage={errors.email?.message}
                />
              )}
            />
            
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Phone"
                  placeholder="(123) 456-7890"
                  isInvalid={!!errors.phone}
                  errorMessage={errors.phone?.message}
                />
              )}
            />
            
            <Controller
              name="department"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label="Department"
                  placeholder="Select department"
                  isInvalid={!!errors.department}
                  errorMessage={errors.department?.message}
                >
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </Select>
              )}
            />
            
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Job Title"
                  placeholder="Software Engineer"
                  isInvalid={!!errors.title}
                  errorMessage={errors.title?.message}
                />
              )}
            />
            
            <Controller
              name="salary"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  type="number"
                  label="Salary"
                  placeholder="50000"
                  startContent={<div className="pointer-events-none">$</div>}
                  isInvalid={!!errors.salary}
                  errorMessage={errors.salary?.message}
                />
              )}
            />
            
            <Controller
              name="hireDate"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  type="date"
                  label="Hire Date"
                  isInvalid={!!errors.hireDate}
                  errorMessage={errors.hireDate?.message}
                />
              )}
            />
          </div>
          
          <Controller
            name="address"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Address"
                placeholder="123 Main St, City, State, ZIP"
                isInvalid={!!errors.address}
                errorMessage={errors.address?.message}
              />
            )}
          />
        </form>
      </ModalForm>
    </div>
  );
};
