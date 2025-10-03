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
} from '@heroui/react';
import { Icon } from '@iconify/react';

interface MfaVerifyProps {
  onVerify: (token: string) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

const mfaSchema = z.object({
  token: z.string().min(6, 'Token must be 6 digits').max(6, 'Token must be 6 digits'),
});

type MfaFormData = z.infer<typeof mfaSchema>;

export const MfaVerify: React.FC<MfaVerifyProps> = ({
  onVerify,
  onCancel,
  isLoading = false,
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<MfaFormData>({
    resolver: zodResolver(mfaSchema),
    defaultValues: {
      token: '',
    },
  });
  
  const onSubmit = async (data: MfaFormData) => {
    try {
      await onVerify(data.token);
    } catch (error) {
      console.error('Error verifying token:', error);
    }
  };
  
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="flex flex-col items-center gap-3 pb-0">
        <h1 className="text-xl font-bold">Two-Factor Authentication</h1>
        <p className="text-default-500 text-center">
          Enter the verification code from your authenticator app.
        </p>
      </CardHeader>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardBody className="gap-4">
          <Controller
            name="token"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                label="Verification Code"
                placeholder="Enter 6-digit code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                startContent={<Icon icon="lucide:key" className="text-default-400" />}
                isInvalid={!!errors.token}
                errorMessage={errors.token?.message}
                isDisabled={isLoading}
                autoFocus
              />
            )}
          />
        </CardBody>
        
        <CardFooter className="flex justify-between">
          {onCancel && (
            <Button
              variant="flat"
              color="default"
              onPress={onCancel}
              isDisabled={isLoading}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            color="primary"
            isLoading={isLoading}
            className={onCancel ? '' : 'w-full'}
          >
            Verify
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};
