'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

import { authenticateUser } from '@/app/_actions/auth-actions';
import { Input } from '@/components/ui/input-field';
import useAuthStore from '@/context/auth-store';
import { LoginPayload } from '@/types/account';

import StatusMessage from '../base/status-message';
import { Button } from '../ui/button';
import { addToast, Card, CardHeader } from '@heroui/react';
import { useRouter } from 'next/navigation';

function LoginForm() {
  const {
    loginDetails,
    updateLoginDetails,
    updateErrorStatus,
    setIsLoading,
    error,
    setError,
    isLoading,

    resetAuthData,
  } = useAuthStore();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const emailusername = formData.get('emailusername') as string;
    const password = formData.get('password') as string;
    const loginDetails: LoginPayload = { emailusername, password };

    if (!emailusername || !password) {
      updateErrorStatus({
        onFields: true,
        status: true,
        message: 'Provide login credentials',
      });

      return;
    }

    setIsLoading(true);
    const response = await authenticateUser(loginDetails);

    if (response?.success) {
      addToast({
        color: 'success',
        title: 'Login Success',
        description: 'Redirecting to workspaces...',
        timeout: 2000,
        shouldShowTimeoutProgress: true,
      });
      router.push('/workspaces');
    } else {
      addToast({
        title: 'Error',
        color: 'danger',
        description: 'Oops! Something went wrong.',
      });

      updateErrorStatus({
        status: !response?.success,
        message: response?.message,
      });
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // Clean out any errors if the user makes any changes to the form
    setError({});

    // RESET ALL AUTH DATA
    return () => {
      setError({});
      resetAuthData();
    };
  }, [loginDetails]);

  return (
    <Card className="mx-auto w-full max-w-sm p-5 shadow-none border border-divider">
      <CardHeader className="flex-col px-0 mb-2 items-start">
        <div className="flex flex-col items-start ">
          <h2 className={'w-full text-2xl font-semibold text-foreground'}>
            Welcome Back!
          </h2>
          <p className="text-xs sm:text-sm text-foreground/60">
            Enter your email and password to sign in
          </p>
        </div>
      </CardHeader>
      <form className="flex flex-col gap-2" role="form" onSubmit={handleLogin}>
        <Input
          aria-describedby="email-addon"
          aria-label="Email"
          isInvalid={error?.onFields}
          label="Email or Username"
          name={'emailusername'}
          placeholder="Enter your email or username"
          onChange={(e) => {
            updateLoginDetails({ emailusername: e.target.value });
          }}
        />

        <div className="relative">
          <Input
            aria-describedby="password-addon"
            aria-label="Password"
            isInvalid={error?.onFields}
            label="Password"
            name="password"
            placeholder="Enter Password"
            type={showPassword ? 'text' : 'password'}
            onChange={(e) => {
              updateLoginDetails({ password: e.target.value });
            }}
            classNames={{
              input: 'pr-12',
            }}
          />
          {loginDetails?.password?.length > 0 && (
            <button
              type="button"
              className="absolute right-3 bottom-0 h-12 flex items-center justify-center text-foreground/60 hover:text-foreground transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
        <p className="-mt-1 ml-1 text-xs font-medium text-foreground/60 xl:text-sm">
          Forgot password?{' '}
          <Link
            className="text-primary hover:text-primary/80"
            href={'/support'}
          >
            Contact Support
          </Link>
        </p>
        <Button
          className={'mt-4 w-full'}
          isLoading={isLoading}
          loadingText={'Signing In...'}
          type="submit"
        >
          Sign in
        </Button>
      </form>
      {error && error?.status && (
        <div className="mx-auto mt-2 flex w-full flex-col items-center justify-center gap-4">
          <StatusMessage error={error.status} message={error.message} />
        </div>
      )}
    </Card>
  );
}

export default LoginForm;
