import StaffView from '@/components/counter-alert/staff-view';
import { ThemeToggle } from '@/components/theme-toggle';
import { ConciergeBell } from 'lucide-react';
import Link from 'next/link';

export default function StaffPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/30">
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <ConciergeBell className="h-6 w-6 text-primary" />
          </Link>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            CounterAlert{' '}
            <span className="font-medium text-muted-foreground">
              Staff Panel
            </span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <nav className="hidden items-center gap-4 text-sm md:flex">
            <Link
              href="/"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Tablet View
            </Link>
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <StaffView />
      </main>
    </div>
  );
}
