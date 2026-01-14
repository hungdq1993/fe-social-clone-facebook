import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header with Logo */}
        <div className="flex justify-center mb-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center shadow-lg">
              <span className="text-primary-foreground font-bold text-3xl">f</span>
            </div>
            <span className="text-3xl font-bold text-primary hidden sm:inline">
              Facebook
            </span>
          </Link>
        </div>

        {/* Main Content */}
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
          <div className="w-full max-w-md">
            {/* Title and Subtitle */}
            {(title || subtitle) && (
              <div className="text-center mb-6">
                {title && (
                  <h1 className="text-3xl font-bold text-foreground mb-2">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-muted-foreground text-lg">{subtitle}</p>
                )}
              </div>
            )}

            {/* Auth Form Card */}
            <div className="bg-card rounded-lg shadow-xl border p-6 sm:p-8">
              {children}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <div className="flex flex-wrap justify-center gap-4 mb-4">
            <Link to="#" className="hover:underline">
              About
            </Link>
            <Link to="#" className="hover:underline">
              Help
            </Link>
            <Link to="#" className="hover:underline">
              Terms
            </Link>
            <Link to="#" className="hover:underline">
              Privacy
            </Link>
            <Link to="#" className="hover:underline">
              Cookies
            </Link>
          </div>
          <p className="text-xs">
            Facebook Clone © {new Date().getFullYear()}
          </p>
        </footer>
      </div>
    </div>
  );
}

export default AuthLayout;
