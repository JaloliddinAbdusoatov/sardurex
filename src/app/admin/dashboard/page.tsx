'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Book, Users, Video, Mic, Newspaper, DollarSign, Crown } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useData } from '@/context/data-context';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboardPage() {
    const { 
        authors, 
        allContent,
        users,
        subscriptionTiers,
        appConfig,
        updateAppConfig,
        isLoading,
    } = useData();

    const [selectedAuthors, setSelectedAuthors] = useState<string[]>([]);
    const [selectedContent, setSelectedContent] = useState<string[]>([]);
    
    useEffect(() => {
        if (appConfig) {
            setSelectedAuthors(appConfig.heroAuthorIds || []);
            setSelectedContent(appConfig.featuredContentIds || []);
        }
    }, [appConfig]);


    const handleAuthorToggle = (authorId: string) => {
        setSelectedAuthors(prev =>
            prev.includes(authorId)
                ? prev.filter(id => id !== authorId)
                : [...prev, authorId]
        );
    };

    const handleContentToggle = (contentId: string) => {
        setSelectedContent(prev =>
            prev.includes(contentId)
                ? prev.filter(id => id !== contentId)
                : [...prev, contentId]
        );
    };

    const handleSaveChanges = () => {
        updateAppConfig({
            heroAuthorIds: selectedAuthors,
            featuredContentIds: selectedContent,
        });
    };
    
    if (isLoading) {
        return (
            <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <Skeleton className="h-9 w-64" />
                    <Skeleton className="h-10 w-48" />
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[...Array(8)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-4 w-4" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-16" />
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-96" />
                    </CardHeader>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Hero Carousel Authors</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-4 w-1/2" />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                             {[...Array(3)].map((_,i) => <Skeleton key={i} className="h-12 w-full" />)}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Featured Content</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-4 w-1/2" />
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             {[...Array(4)].map((_,i) => <Skeleton key={i} className="h-20 w-full" />)}
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    const booksCount = allContent.filter(c => c.type === 'book').length;
    const videosCount = allContent.filter(c => c.type === 'video').length;
    const audiosCount = allContent.filter(c => c.type === 'audio').length;
    const articlesCount = allContent.filter(c => c.type === 'article').length;

    const totalUsers = users.length;
    const premiumUsersCount = users.filter(u => u.subscription === 'premium').length;
    const monthlyTier = subscriptionTiers.find(t => t.id === 'tier-premium');
    const monthlyPrice = monthlyTier ? parseFloat(monthlyTier.price.replace('$', '')) : 9.99;
    const estimatedMonthlyRevenue = premiumUsersCount * monthlyPrice;

    const stats = [
        { title: "Total Users", value: totalUsers, icon: Users },
        { title: "Premium Users", value: premiumUsersCount, icon: Crown },
        { title: "Est. Monthly Revenue", value: `$${estimatedMonthlyRevenue.toFixed(2)}`, icon: DollarSign },
        { title: "Authors", value: authors.length, icon: Users },
        { title: "Books", value: booksCount, icon: Book },
        { title: "Videos", value: videosCount, icon: Video },
        { title: "Audios", value: audiosCount, icon: Mic },
        { title: "Articles", value: articlesCount, icon: Newspaper },
    ];


    return (
        <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
                <Button onClick={handleSaveChanges}>Save Home Page Settings</Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map(stat => (
                    <Card key={stat.title}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                            <stat.icon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Home Page Management</CardTitle>
                    <CardDescription>Control the content displayed on the main home page.</CardDescription>
                </CardHeader>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Hero Carousel Authors</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-muted-foreground">Select the authors to display in the home page hero carousel.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {authors.map(author => (
                            <div key={author.id} className="flex items-center space-x-2 p-2 border rounded-md">
                                <Checkbox
                                    id={`author-${author.id}`}
                                    checked={selectedAuthors.includes(author.id)}
                                    onCheckedChange={() => handleAuthorToggle(author.id)}
                                />
                                <Label htmlFor={`author-${author.id}`} className="flex items-center gap-2 cursor-pointer">
                                    <Image src={author.imageUrl} alt={author.name} width={40} height={40} className="rounded-full" data-ai-hint={author.imageHint} />
                                    <span>{author.name}</span>
                                </Label>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Featured Content</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-muted-foreground">Select up to 4 items to feature on the home page.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {allContent.filter(c => c && c.id && c.title && c.imageUrl && c.type).map(content => (
                            <div key={content.id} className="flex items-center space-x-2 p-2 border rounded-md">
                                 <Checkbox
                                    id={`content-${content.id}`}
                                    checked={selectedContent.includes(content.id)}
                                    onCheckedChange={() => handleContentToggle(content.id)}
                                    disabled={!selectedContent.includes(content.id) && selectedContent.length >= 4}
                                />
                                <Label htmlFor={`content-${content.id}`} className="flex items-center gap-3 cursor-pointer w-full">
                                    <Image src={content.imageUrl} alt={content.title} width={80} height={45} className="rounded-md object-cover aspect-video" data-ai-hint={content.imageHint} />
                                    <div className="flex-1">
                                        <p className="font-semibold">{content.title}</p>
                                        <p className="text-xs text-muted-foreground capitalize">{content.type}</p>
                                    </div>
                                </Label>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

        </div>
    );
}
