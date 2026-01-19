'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Icons } from "@/components/icons";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useEffect, useState } from "react";

const formSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});


export default function AdminLoginPage() {
    const { login, isLoggedIn, isAdmin } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: { email: "", password: "" },
    });

    useEffect(() => {
      if (isLoggedIn && isAdmin) {
        router.push('/admin/dashboard');
      }
    }, [isLoggedIn, isAdmin, router]);

    const handleLogin = async (values: z.infer<typeof formSchema>) => {
        setIsLoading(true);
        try {
            await login(values.email, values.password);
            // Redirect is now handled by the useEffect hook
        } catch (error) {
            // Error is handled by toast in auth context
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center p-4 bg-gray-100 dark:bg-gray-900">
        <Card className="w-full max-w-sm">
            <CardHeader className="text-center">
                <Link href="/" className="mb-4 flex items-center justify-center space-x-2">
                    <Icons.logo className="h-8 w-8 text-primary" />
                    <span className="font-bold font-headline text-2xl tracking-wide">
                        Admin Panel
                    </span>
                </Link>
            <CardTitle className="text-2xl font-headline">Administrator Login</CardTitle>
            <CardDescription>Enter your credentials to access the dashboard.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleLogin)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                            <FormItem>
                                <Label>Email</Label>
                                <FormControl>
                                <Input type="email" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                            <FormItem>
                                <Label>Password</Label>
                                <FormControl>
                                <Input type="password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? 'Logging in...' : 'Log In'}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
        </div>
    );
}
