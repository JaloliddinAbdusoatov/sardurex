'use client';
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import React from "react";
import { Skeleton } from "./ui/skeleton";

export default function ProtectedRoute({ children, admin = false }: { children: React.ReactNode, admin?: boolean }) {
    const { isLoggedIn, isAuthLoading, isAdmin } = useAuth();
    
    if (isAuthLoading) {
        return (
            <div className="container mx-auto py-24 px-4 flex justify-center items-center">
                <Card className="max-w-md text-center w-full">
                    <CardHeader>
                        <CardTitle className="text-2xl font-headline">Loading...</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                       <Skeleton className="h-12 w-full" />
                       <Skeleton className="h-12 w-full" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!isLoggedIn) {
        return <AuthGate isAdminRoute={admin} />;
    }

    if (admin && !isAdmin) {
        return <AuthGate isAdminRoute={admin} isLoggedInButNotAdmin={true} />;
    }

    return <>{children}</>;
}


function AuthGate({ isAdminRoute, isLoggedInButNotAdmin = false }: { isAdminRoute: boolean, isLoggedInButNotAdmin?: boolean }) {
    if (isLoggedInButNotAdmin) {
        return (
            <div className="container mx-auto py-24 px-4 flex justify-center items-center">
                <Card className="max-w-md text-center">
                    <CardHeader>
                        <div className="mx-auto bg-destructive/10 rounded-full p-3 w-fit mb-4">
                            <Lock className="w-8 h-8 text-destructive" />
                        </div>
                        <CardTitle className="text-2xl font-headline">Access Denied</CardTitle>
                        <CardDescription>
                            You do not have permission to access this page. This area is for administrators only.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex gap-4 justify-center">
                        <Button asChild>
                            <Link href="/">Go to Home</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (isAdminRoute) {
        return (
            <div className="container mx-auto py-24 px-4 flex justify-center items-center">
                <Card className="max-w-md text-center">
                    <CardHeader>
                        <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit mb-4">
                            <Lock className="w-8 h-8 text-primary" />
                        </div>
                        <CardTitle className="text-2xl font-headline">Admin Access Required</CardTitle>
                        <CardDescription>
                            You must be logged in as an administrator to access this page.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex gap-4 justify-center">
                        <Button asChild>
                            <Link href="/admin/login">Admin Log In</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto py-24 px-4 flex justify-center items-center">
            <Card className="max-w-md text-center">
                <CardHeader>
                    <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit mb-4">
                        <Lock className="w-8 h-8 text-primary" />
                    </div>
                    <CardTitle className="text-2xl font-headline">Please Log In</CardTitle>
                    <CardDescription>
                        You need to be logged in to access this page. Please log in or register to continue.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex gap-4 justify-center">
                    <Button asChild>
                        <Link href="/login">Log In</Link>
                    </Button>
                    <Button asChild variant="outline">
                        <Link href="/register">Register</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
