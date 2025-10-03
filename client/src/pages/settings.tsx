import React from 'react';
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
  Tabs,
  Tab,
  Spinner,
  addToast,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { useGetMeQuery, useUpdateMeMutation } from '../store/api';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(6, 'Current password is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Confirm password is required'),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export const SettingsPage: React.FC = () => {
  const { data: user, isLoading } = useGetMeQuery({});
  const [updateMe, { isLoading: isUpdating }] = useUpdateMeMutation();
  
  const {
    control: profileControl,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
    },
    values: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });
  
  const {
    control: passwordControl,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });
  
  const onProfileSubmit = async (data: ProfileFormData) => {
    try {
      await updateMe(data).unwrap();
      addToast({
        title: 'Success',
        description: 'Profile updated successfully',
        severity: 'success',
      });
    } catch (error: any) {
      addToast({
        title: 'Error',
        description: error.data?.message || 'Failed to update profile',
        severity: 'danger',
      });
    }
  };
  
  const onPasswordSubmit = async (data: PasswordFormData) => {
    try {
      await updateMe({
        currentPassword: data.currentPassword,
        password: data.newPassword,
      }).unwrap();
      resetPassword();
      addToast({
        title: 'Success',
        description: 'Password updated successfully',
        severity: 'success',
      });
    } catch (error: any) {
      addToast({
        title: 'Error',
        description: error.data?.message || 'Failed to update password',
        severity: 'danger',
      });
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Spinner size="lg" />
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      
      <Tabs aria-label="Settings">
        <Tab key="profile" title="Profile">
          <Card className="mt-4">
            <CardHeader>
              <h3 className="text-lg font-semibold">Profile Information</h3>
              <p className="text-default-500 text-sm">Update your account's profile information.</p>
            </CardHeader>
            <form onSubmit={handleProfileSubmit(onProfileSubmit)}>
              <CardBody className="space-y-4">
                <Controller
                  name="name"
                  control={profileControl}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Name"
                      placeholder="Your name"
                      isInvalid={!!profileErrors.name}
                      errorMessage={profileErrors.name?.message}
                    />
                  )}
                />
                
                <Controller
                  name="email"
                  control={profileControl}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Email"
                      placeholder="Your email"
                      isInvalid={!!profileErrors.email}
                      errorMessage={profileErrors.email?.message}
                    />
                  )}
                />
              </CardBody>
              <CardFooter>
                <Button
                  color="primary"
                  type="submit"
                  isLoading={isUpdating}
                >
                  Save Changes
                </Button>
              </CardFooter>
            </form>
          </Card>
        </Tab>
        
        <Tab key="password" title="Password">
          <Card className="mt-4">
            <CardHeader>
              <h3 className="text-lg font-semibold">Update Password</h3>
              <p className="text-default-500 text-sm">Ensure your account is using a secure password.</p>
            </CardHeader>
            <form onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
              <CardBody className="space-y-4">
                <Controller
                  name="currentPassword"
                  control={passwordControl}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Current Password"
                      type="password"
                      placeholder="Current password"
                      isInvalid={!!passwordErrors.currentPassword}
                      errorMessage={passwordErrors.currentPassword?.message}
                    />
                  )}
                />
                
                <Controller
                  name="newPassword"
                  control={passwordControl}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="New Password"
                      type="password"
                      placeholder="New password"
                      isInvalid={!!passwordErrors.newPassword}
                      errorMessage={passwordErrors.newPassword?.message}
                    />
                  )}
                />
                
                <Controller
                  name="confirmPassword"
                  control={passwordControl}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Confirm Password"
                      type="password"
                      placeholder="Confirm new password"
                      isInvalid={!!passwordErrors.confirmPassword}
                      errorMessage={passwordErrors.confirmPassword?.message}
                    />
                  )}
                />
              </CardBody>
              <CardFooter>
                <Button
                  color="primary"
                  type="submit"
                  isLoading={isUpdating}
                >
                  Update Password
                </Button>
              </CardFooter>
            </form>
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
};
