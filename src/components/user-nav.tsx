'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/context/auth-context';
import { CreditCard, LogOut, Settings, User } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from './ui/skeleton';

export function UserNav() {
  const { user, isLoggedIn, logout, isPremium, isAuthLoading } = useAuth();
  
  if (isAuthLoading) {
    return <Skeleton className="h-9 w-9 rounded-full" />;
  }

  if (!isLoggedIn) {
    return (
      <Button asChild>
        <Link href="/register">Start Your Journey</Link>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage
              src={user?.avatarUrl}
              alt={user?.name || 'User avatar'}
              data-ai-hint={user?.imageHint}
            />
            <AvatarFallback>{user?.name?.slice(0,2).toUpperCase() || 'TS'}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user?.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user?.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <Link href="/profile">
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
          </Link>
          {!isPremium && (
            <Link href="/subscribe">
              <DropdownMenuItem>
                <CreditCard className="mr-2 h-4 w-4" />
                <span>Upgrade</span>
              </DropdownMenuItem>
            </Link>
          )}
          <Link href="/settings">
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
          </Link>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
