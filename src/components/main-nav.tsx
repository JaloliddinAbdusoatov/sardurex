'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Icons } from '@/components/icons';
import { UserNav } from '@/components/user-nav';
import { useAuth } from '@/context/auth-context';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { Button } from './ui/button';
import { Menu, Home, Book, Newspaper, Video, Mic, CreditCard, Wand2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

export function MainNav() {
  const pathname = usePathname();
  const { isPremium, isAuthLoading } = useAuth();

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/books', label: 'Books', icon: Book },
    { href: '/articles', label: 'Articles', icon: Newspaper },
    { href: '/videos', label: 'Videos', icon: Video },
    { href: '/audios', label: 'Audios', icon: Mic },
    { href: '/subscribe', label: 'Subscribe', icon: CreditCard },
  ];

  if (!isAuthLoading && isPremium) {
    navItems.push({ href: '/ai-assistant', label: 'AI Assistant', icon: Wand2 });
  }

  const renderNavLinks = (isMobile = false) =>
    navItems.map((item) => (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          'flex items-center gap-2 transition-colors hover:text-primary',
          pathname === item.href
            ? 'text-foreground font-semibold'
            : 'text-foreground/60',
          isMobile ? 'text-lg' : 'text-sm'
        )}
      >
        <item.icon className={cn("h-4 w-4", isMobile && "h-5 w-5")} />
        <span>{item.label}</span>
      </Link>
    ));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <Link href="/" className="flex items-center space-x-2">
          <Icons.logo className="h-6 w-6 text-primary" />
          <span className="font-bold font-headline text-lg tracking-wide">
            Taraqqiyot Sari
          </span>
        </Link>
        <div className="flex flex-1 items-center justify-end gap-6">
            <nav className="hidden md:flex items-center gap-6 text-sm">
                {isAuthLoading ? <Skeleton className='h-5 w-96' /> : renderNavLinks()}
            </nav>
            <div className="hidden md:flex">
                <UserNav />
            </div>
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden">
                        <Menu />
                        <span className="sr-only">Open Menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="right">
                    <div className="flex flex-col gap-6 pt-10">
                        {isAuthLoading ? (
                           <div className="space-y-6">
                                {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-6 w-32" />)}
                           </div>
                        ) : renderNavLinks(true)}
                    </div>
                </SheetContent>
            </Sheet>
        </div>
      </div>
    </header>
  );
}
