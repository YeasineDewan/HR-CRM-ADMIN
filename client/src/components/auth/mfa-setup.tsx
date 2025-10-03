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
  Spinner,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import QRCode from 'qrcode';

interface MfaSetupProps {
  secret: string;
  email: string;
  onVerify: (token: string) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const mfaSchema = z.object({
  token: z.string().min(6, 'Token must be 6 digits').max(6, 'Token must be 6 digits'),
});

type MfaFormData = z.infer<typeof mfaSchema>;

export const MfaSetup: React.FC<MfaSetupProps> = ({
  secret,
  email,
  onVerify,
  onCancel,
  isLoading = false,
}) => {
  const [qrCode, setQrCode] = React.useState<string>('');
  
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
  
  React.useEffect(() => {
    const generateQRCode = async () => {
      try {
        const otpAuthUrl = `otpauth://totp/HRCRM:${email}?secret=${secret}&issuer=HRCRM`;
        const qrCodeDataUrl = await QRCode.toDataURL(otpAuthUrl);
        setQrCode(qrCodeDataUrl);
      } catch (error) {
        console.error('Error generating QR code:', error);
      }
    };
    
    generateQRCode();
  }, [secret, email]);
  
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
        <h1 className="text-xl font-bold">Set Up Two-Factor Authentication</h1>
        <p className="text-default-500 text-center">
          Scan the QR code with your authenticator app and enter the verification code below.
        </p>
      </CardHeader>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardBody className="gap-4">
          <div className="flex justify-center mb-4">
            {qrCode ? (
              <img src={qrCode} alt="QR Code" className="w-48 h-48" />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center bg-default-100 rounded-lg">
                <Spinner />
              </div>
            )}
          </div>
          
          <div className="text-center mb-4">
            <p className="text-sm text-default-500 mb-2">Or enter this code manually:</p>
            <p className="font-mono bg-default-100 p-2 rounded text-center select-all">
              {secret}
            </p>
          </div>
          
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
              />
            )}
          />
        </CardBody>
        
        <CardFooter className="flex justify-between">
          <Button
            variant="flat"
            color="default"
            onPress={onCancel}
            isDisabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            color="primary"
            isLoading={isLoading}
          >
            Verify
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};
