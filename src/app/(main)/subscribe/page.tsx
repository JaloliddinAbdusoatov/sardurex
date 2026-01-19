'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/auth-context';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useData } from '@/context/data-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function SubscribePage() {
    const { isPremium, subscribe, isLoggedIn } = useAuth();
    const { subscriptionTiers, isClient } = useData();
    const router = useRouter();

    const handleSubscribe = () => {
        if (!isLoggedIn) {
            router.push('/login');
        } else {
            subscribe();
        }
    }

    return (
        <div className="container mx-auto py-16 px-4">
            <div className="text-center mb-12">
                <h1 className="text-5xl font-bold font-headline">Unlock Your Full Potential</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    Choose the plan that's right for you and start your journey of growth today.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                {!isClient ? (
                    [...Array(5)].map((_, i) => (
                        <Card key={i} className="flex flex-col">
                            <CardHeader className="text-center">
                                <Skeleton className="h-6 w-24 mx-auto" />
                                <Skeleton className="h-8 w-40 mx-auto mt-2" />
                            </CardHeader>
                            <CardContent className="flex-1">
                                <div className="space-y-4">
                                    {[...Array(4)].map((_, j) => <Skeleton key={j} className="h-5 w-full" />)}
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Skeleton className="h-12 w-full" />
                            </CardFooter>
                        </Card>
                    ))
                ) : (
                    subscriptionTiers.map(tier => (
                        <Card key={tier.id} className={cn("flex flex-col", tier.isPopular && "border-primary shadow-lg")}>
                            <CardHeader className='text-center'>
                                {tier.isPopular && <p className="text-primary font-semibold">Most Popular</p>}
                                <CardTitle className='text-3xl font-headline'>{tier.name}</CardTitle>
                                <CardDescription className='text-4xl font-bold'>{tier.price}<span className='text-sm font-normal text-muted-foreground'>{tier.priceSuffix}</span></CardDescription>
                            </CardHeader>
                            <CardContent className='flex-1'>
                                <ul className="space-y-4">
                                    {tier.features.map(feature => (
                                        <li key={feature} className='flex items-start'>
                                            <Check className="w-5 h-5 text-accent mr-3 flex-shrink-0 mt-1" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                            <CardFooter>
                                {tier.name !== 'Free' ? (
                                    <Button className='w-full' size='lg' onClick={handleSubscribe} disabled={isPremium}>
                                        {isPremium ? "You are Subscribed" : "Subscribe"}
                                    </Button>
                                ) : (
                                    <Button className='w-full' size='lg' variant="outline" disabled>
                                        Your Current Plan
                                    </Button>
                                )}
                            </CardFooter>
                        </Card>
                    ))
                )}
            </div>
        </div>
    )
}
