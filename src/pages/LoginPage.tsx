import { AuthLayout } from '@/components/layout';

export function LoginPage() {
  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Log in to connect with friends and the world around you"
    >
      <div className="space-y-4">
        <p className="text-muted-foreground text-center">
          Login form will be implemented in task 7.1
        </p>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;
