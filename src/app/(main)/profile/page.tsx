'use client';
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ProtectedRoute from "@/components/protected-route";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useData } from "@/context/data-context";
import React, { useRef, useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const profileSchema = z.object({
    firstName: z.string().min(1, "Ism kiritilishi shart"),
    lastName: z.string().min(1, "Familiya kiritilishi shart"),
    address: z.string().min(1, "Manzil kiritilishi shart"),
    email: z.string().email(),
    gender: z.enum(["male", "female"], {
        required_error: "Jinsingizni tanlashingiz kerak.",
    }),
    purpose: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

function ProfilePageSkeleton() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-12">
                    <Skeleton className="h-10 w-64 mx-auto" />
                    <Skeleton className="h-5 w-80 mx-auto mt-3" />
                </div>
                <Card>
                    <CardHeader className="items-center">
                        <Skeleton className="h-24 w-24 rounded-full mb-4" />
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-16" />
                                    <Skeleton className="h-10 w-full" />
                                </div>
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-16" />
                                    <Skeleton className="h-10 w-full" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                             <div className="space-y-2">
                                <Skeleton className="h-4 w-12" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                            <div className="flex justify-between items-center pt-4">
                                <Skeleton className="h-10 w-44" />
                                <Skeleton className="h-10 w-24" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
      </div>
    )
}

export default function ProfilePage() {
  const { logout } = useAuth();
  const { users, updateUser, isClient } = useData();
  const { toast } = useToast();

  const currentUser = users?.[0];
  
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const fileToDataUri = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
        firstName: "",
        lastName: "",
        address: "123 Example St, City",
        email: "",
        gender: undefined,
        purpose: "",
    }
  });

  useEffect(() => {
    if (currentUser) {
      form.reset({
        firstName: currentUser.name.split(' ')[0] || "",
        lastName: currentUser.name.split(' ').slice(1).join(' ') || "",
        address: "123 Example St, City",
        email: currentUser.email,
        gender: undefined,
        purpose: "",
      });
    }
  }, [currentUser, form, isClient]);


  const handleSaveChanges = async (data: ProfileFormData) => {
    if (!currentUser) return;

    let avatarUrl = currentUser.avatarUrl;
    const file = avatarInputRef.current?.files?.[0];

    if (file) {
      avatarUrl = await fileToDataUri(file);
    }
    
    const updatedUser = {
      ...currentUser,
      name: `${data.firstName} ${data.lastName}`,
      email: data.email,
      avatarUrl: avatarUrl,
      imageHint: file ? 'user avatar' : currentUser.imageHint,
    };

    updateUser(updatedUser);
    
    toast({
        title: "Profil saqlandi",
        description: "O'zgarishlar saqlandi.",
    });
  }

  if (!isClient || !currentUser) {
    return <ProtectedRoute><ProfilePageSkeleton /></ProtectedRoute>
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-12 px-4">
        <div className="max-w-2xl mx-auto">
             <div className="text-center mb-12">
                <h1 className="text-5xl font-bold font-headline">Sizning profilingiz</h1>
                <p className="text-lg text-muted-foreground mt-2">Shaxsiy ma'lumotlaringizni boshqaring.</p>
            </div>
            <Card>
                <CardHeader className="items-center">
                    <Avatar className="h-24 w-24 mb-4">
                        <AvatarImage src={avatarPreview || currentUser.avatarUrl} alt="User avatar" data-ai-hint={currentUser.imageHint} />
                        <AvatarFallback>{currentUser.name.slice(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleSaveChanges)} className="space-y-6">
                             <FormItem>
                                <FormLabel>Avatar</FormLabel>
                                <FormControl>
                                    <Input type="file" accept="image/*" ref={avatarInputRef} onChange={async (e) => {
                                        if (e.target.files?.[0]) {
                                            const file = e.target.files[0];
                                            setAvatarPreview(await fileToDataUri(file));
                                        }
                                    }}/>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="firstName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Ism</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ismingiz" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="lastName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Familiya</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Familiyangiz" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                             <FormField
                                control={form.control}
                                name="address"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Yashash manzili</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Yashash manzilingiz" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input type="email" {...field} disabled />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="gender"
                                render={({ field }) => (
                                    <FormItem className="space-y-3">
                                    <FormLabel>Jinsingiz</FormLabel>
                                    <FormControl>
                                        <RadioGroup
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                            className="flex items-center space-x-4"
                                        >
                                            <FormItem className="flex items-center space-x-2 space-y-0">
                                                <FormControl>
                                                <RadioGroupItem value="male" />
                                                </FormControl>
                                                <FormLabel className="font-normal">
                                                Erkak
                                                </FormLabel>
                                            </FormItem>
                                            <FormItem className="flex items-center space-x-2 space-y-0">
                                                <FormControl>
                                                <RadioGroupItem value="female" />
                                                </FormControl>
                                                <FormLabel className="font-normal">
                                                Ayol
                                                </FormLabel>
                                            </FormItem>
                                        </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="purpose"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Bu platformadan foydalanish maqsadingiz?</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Bu yerda platformadan qanday maqsadlarda foydalanmoqchi ekanligingiz haqida qisqacha yozing..."
                                                className="resize-none"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                           <div className="flex justify-between items-center pt-4">
                                <Button type="submit">O'zgarishlarni saqlash</Button>
                                <Button onClick={logout} variant="destructive">
                                    Chiqish
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
