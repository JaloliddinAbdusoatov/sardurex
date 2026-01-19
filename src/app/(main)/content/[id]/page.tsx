'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useData } from '@/context/data-context';
import { useAuth } from '@/context/auth-context';
import type { Content } from '@/lib/types';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Lock, BookOpen, Mic, Video as VideoIcon, Star } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { StarRatingInput } from '@/components/star-rating-input';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { doc } from 'firebase/firestore';
import { useFirebase, updateDocumentNonBlocking } from '@/firebase';

function ContentDetailSkeleton() {
    return (
        <div className="container mx-auto py-12 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                    <Skeleton className="h-10 w-3/4 mx-auto" />
                    <Skeleton className="h-6 w-1/2 mx-auto mt-4" />
                </div>
                <Card>
                    <CardContent className="p-6">
                        <Skeleton className="aspect-video w-full" />
                        <div className="mt-8 space-y-4">
                            <Skeleton className="h-6 w-32" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default function ContentDetailPage() {
    const params = useParams();
    const { getContentById, getAuthorById, isLoading } = useData();
    const { isPremium, isAuthLoading } = useAuth();
    const { firestore } = useFirebase();
    const { toast } = useToast();
    
    const [content, setContent] = useState<Content | null | undefined>(undefined);
    const [userRating, setUserRating] = useState(0);

    const id = typeof params.id === 'string' ? params.id : '';

    useEffect(() => {
        if (!isLoading && id) {
            const foundContent = getContentById(id);
            setContent(foundContent);
        }
    }, [id, isLoading, getContentById]);

    if (isAuthLoading || isLoading || content === undefined) {
        return <ContentDetailSkeleton />;
    }

    if (content === null) {
        return (
            <div className="container mx-auto py-24 px-4 text-center">
                <h1 className="text-3xl font-bold font-headline">Content not found</h1>
                <p className="text-muted-foreground mt-2">The content you are looking for does not exist.</p>
                <Button asChild className="mt-6">
                    <Link href="/">Go to Home</Link>
                </Button>
            </div>
        );
    }
    
    const author = getAuthorById(content.authorId);
    const isLocked = content.isPremium && !isPremium;

    const handleRatingChange = (newRating: number) => {
        if (!firestore) return;
        setUserRating(newRating);
        const currentRating = content.rating || 0;
        const currentRatingCount = content.ratingCount || 0;

        const totalRating = currentRating * currentRatingCount;
        const newAverageRating = (totalRating + newRating) / (currentRatingCount + 1);

        const contentRef = doc(firestore, `${content.type}s`, content.id);
        updateDocumentNonBlocking(contentRef, {
            rating: newAverageRating,
            ratingCount: currentRatingCount + 1,
        });


        toast({
            title: "Thank you for your feedback!",
            description: `You rated "${content.title}" ${newRating} stars.`,
        });
    };
    
    const renderContent = () => {
        if (isLocked) {
             return (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-8 rounded-lg">
                    <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit mb-4">
                        <Lock className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-2xl font-headline font-bold mb-2">Unlock This Content</h3>
                    <p className="text-muted-foreground mb-6 max-w-md">
                        This content is for premium members only. Upgrade your plan to get instant access.
                    </p>
                    <Button asChild size="lg">
                        <Link href="/subscribe">Upgrade to Premium</Link>
                    </Button>
                </div>
            );
        }

        switch(content.type) {
            case 'book':
                if (content.pdfUrl) {
                    return (
                        <div className="text-center p-4 bg-muted/50 rounded-lg">
                            <p className="text-muted-foreground">
                                Click the book cover to open the PDF in a new tab.
                            </p>
                        </div>
                    );
                }
                return <p className="text-muted-foreground">Book content is not available for preview.</p>;
            case 'video':
                 if (content.videoUrl) {
                    return <video src={content.videoUrl} controls className="w-full rounded-lg" />;
                }
                return <p className="text-muted-foreground">Video is not available.</p>;
            case 'audio':
                 if (content.audioUrl) {
                    return <audio src={content.audioUrl} controls className="w-full" />;
                }
                return <p className="text-muted-foreground">Audio is not available.</p>;
            case 'article':
                return <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap">{content.content}</div>;
            default:
                return <p className="text-muted-foreground">Content type not supported for display.</p>;
        }
    }
    
    const TypeIcon = ({ type }: { type: Content['type'] }) => {
        const iconProps = { className: "w-5 h-5 text-muted-foreground" };
        switch (type) {
            case 'book': return <BookOpen {...iconProps} />;
            case 'video': return <VideoIcon {...iconProps} />;
            case 'audio': return <Mic {...iconProps} />;
            case 'article': return <BookOpen {...iconProps} />;
            default: return null;
        }
    }

    return (
        <div className="container mx-auto py-12 px-4">
            <div className="max-w-4xl mx-auto">
                <header className="mb-8">
                     <div className="flex items-center gap-4 mb-4">
                        <TypeIcon type={content.type} />
                        <span className="text-sm uppercase tracking-wider text-muted-foreground font-semibold">{content.type}</span>
                    </div>
                    <h1 className="text-5xl font-bold font-headline mb-2">{content.title}</h1>
                    <p className="text-lg text-muted-foreground">by {author?.name || 'Unknown'}</p>
                     <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                        <Badge variant={content.isPremium ? 'default' : 'secondary'} className={content.isPremium ? "bg-primary/10 text-primary border-primary/20" : ""}>
                            {content.isPremium ? 'Premium' : 'Free'}
                        </Badge>
                        {content.rating && (
                             <div className="flex items-center gap-1.5">
                                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                                <span className="text-md font-bold">{(content.rating || 0).toFixed(1)}</span>
                                <span className="text-sm text-muted-foreground">({content.ratingCount || 0} ratings)</span>
                            </div>
                        )}
                    </div>
                </header>
                
                <Card className="mb-8">
                    <CardContent className="p-4 md:p-6 relative">
                         {content.type === 'book' && content.pdfUrl && !isLocked ? (
                            <Link href={content.pdfUrl} target="_blank" rel="noopener noreferrer" className="block mb-6 max-w-xs mx-auto">
                                <div className="relative aspect-[2/3] rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity">
                                    <Image
                                        src={content.imageUrl}
                                        alt={content.title}
                                        fill
                                        className="object-cover"
                                        data-ai-hint={content.imageHint}
                                        priority
                                    />
                                </div>
                            </Link>
                         ) : (
                            <div className={cn(
                                "relative mb-6 rounded-lg overflow-hidden",
                                content.type === 'book' ? 'aspect-[2/3] max-w-xs mx-auto' : 'aspect-video'
                            )}>
                                <Image
                                    src={content.imageUrl}
                                    alt={content.title}
                                    fill
                                    className="object-cover"
                                    data-ai-hint={content.imageHint}
                                    priority
                                />
                            </div>
                         )}

                        {renderContent()}
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle>Rate this content</CardTitle>
                        <CardDescription>Let us know what you think!</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <StarRatingInput rating={userRating} onRatingChange={handleRatingChange} disabled={userRating > 0 || isLocked} />
                        {userRating > 0 && <p className="text-sm text-muted-foreground mt-3">Thanks for your rating!</p>}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
