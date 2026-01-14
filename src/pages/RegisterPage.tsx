import { AuthLayout } from '@/components/layout';
import { Link } from 'react-router-dom';

export function RegisterPage() {
  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join Facebook to connect with friends and the world"
    >
      <div className="space-y-4">
        <p className="text-muted-foreground text-center">
          Registration form will be implemented in task 7.2
        </p>
        <div className="text-center text-sm">
          <span className="text-muted-foreground">Already have an account? </span>
          <Link to="/login" className="text-primary hover:underline font-medium">
            Log in
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export default RegisterPage;
