'use client';

import StaffView from '@/components/counter-alert/staff-view';
import { ThemeToggle } from '@/components/theme-toggle';
import Image from 'next/image';
import Link from 'next/link';

export default function StaffPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/30">
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between gap-4 border-b border-border/50 bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="https://static.wixstatic.com/media/168c57_a4e7bdbeeac2415b87f9acb365a6038b~mv2.png/v1/fill/w_81,h_57,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/168c57_a4e7bdbeeac2415b87f9acb365a6038b~mv2.png"
              alt="SOHO Fitness Logo"
              width={40}
              height={28}
              className="invert"
            />
            <h1 className="text-xl font-bold uppercase tracking-tight text-foreground">
              SOHO Fitness
            </h1>
          </Link>
          <span className="text-xl font-medium text-muted-foreground">
            Staff Panel
          </span>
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
