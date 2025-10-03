import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Input,
  Button,
  Checkbox,
  Divider,
  Link,
  addToast,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { useLoginMutation } from '../../store/api';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data).unwrap();
      navigate('/dashboard');
      addToast({
        title: 'Login successful',
        description: 'Welcome back!',
        severity: 'success',
      });
    } catch (error: any) {
      addToast({
        title: 'Login failed',
        description: error.data?.message || 'Invalid credentials',
        severity: 'danger',
      });
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-col items-center gap-3 pb-0">
        <h1 className="text-2xl font-bold">HR+CRM System</h1>
        <p className="text-default-500">Sign in to your account</p>
      </CardHeader>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardBody className="gap-4">
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Email"
                placeholder="Enter your email"
                type="email"
                startContent={<Icon icon="lucide:mail" className="text-default-400" />}
                isInvalid={!!errors.email}
                errorMessage={errors.email?.message}
                isDisabled={isLoading}
              />
            )}
          />
          
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Password"
                placeholder="Enter your password"
                type="password"
                startContent={<Icon icon="lucide:lock" className="text-default-400" />}
                isInvalid={!!errors.password}
                errorMessage={errors.password?.message}
                isDisabled={isLoading}
              />
            )}
          />
          
          <div className="flex justify-between items-center">
            <Controller
              name="rememberMe"
              control={control}
              render={({ field }) => (
                <Checkbox
                  isSelected={field.value}
                  onValueChange={field.onChange}
                  isDisabled={isLoading}
                >
                  Remember me
                </Checkbox>
              )}
            />
            
            <Link href="#" size="sm">Forgot password?</Link>
          </div>
        </CardBody>
        
        <CardFooter className="flex flex-col gap-3">
          <Button
            type="submit"
            color="primary"
            className="w-full"
            isLoading={isLoading}
          >
            Sign In
          </Button>
          
          <div className="flex items-center w-full">
            <Divider className="flex-1" />
            <span className="px-3 text-default-500 text-sm">Demo Credentials</span>
            <Divider className="flex-1" />
          </div>
          
          <div className="grid grid-cols-2 gap-2 w-full">
            <Button
              variant="flat"
              color="default"
              startContent={<Icon icon="lucide:user-cog" />}
              onPress={() => {
                control._reset({
                  email: 'admin@local',
                  password: 'Admin123!',
                  rememberMe: false,
                });
              }}
            >
              Admin
            </Button>
            <Button
              variant="flat"
              color="default"
              startContent={<Icon icon="lucide:user" />}
              onPress={() => {
                control._reset({
                  email: 'employee@local',
                  password: 'Employee123!',
                  rememberMe: false,
                });
              }}
            >
              Employee
            </Button>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
};
