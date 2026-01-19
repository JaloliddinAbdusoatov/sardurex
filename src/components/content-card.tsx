'use client'

import Image from "next/image";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Audio, Article, Book, Content, Video } from "@/lib/types";
import { Star, Lock, BookOpen, Mic, Video as VideoIcon } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";
import { useData } from "@/context/data-context";
import { Skeleton } from "./ui/skeleton";
import Link from "next/link";

interface ContentCardProps {
    content: Content;
}

const StarRating = ({ rating }: { rating: number }) => (
    <div className="flex items-center gap-1">
        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
        <span className="text-sm font-bold">{rating.toFixed(1)}</span>
    </div>
);

const TypeIcon = ({ type }: { type: Content['type'] }) => {
    const iconProps = { className: "w-4 h-4 text-muted-foreground" };
    switch (type) {
        case 'book': return <BookOpen {...iconProps} />;
        case 'video': return <VideoIcon {...iconProps} />;
        case 'audio': return <Mic {...iconProps} />;
        case 'article': return <BookOpen {...iconProps} />;
        default: return null;
    }
}

const CardMeta = ({ content }: { content: Content }) => {
    const detail = (content: Content) => {
        switch (content.type) {
            case 'book': return `${(content as Book).pages} pages`;
            case 'video':
            case 'audio': return (content as Video | Audio).duration;
            case 'article': return `${(content as Article).readTime} min read`;
        }
    }
    return (
        <div className="flex items-center text-sm text-muted-foreground gap-2">
            <TypeIcon type={content.type} />
            <span className="truncate">{detail(content)}</span>
        </div>
    )
}

function ContentCardSkeleton() {
    return (
        <Card className="overflow-hidden h-full flex flex-col">
            <CardHeader className="p-0 relative">
                <div className="aspect-video relative">
                    <Skeleton className="w-full h-full" />
                </div>
            </CardHeader>
            <CardContent className="p-4 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <Skeleton className="h-6 w-16" />
                </div>
                <Skeleton className="h-6 w-3/4 mb-2 flex-1" />
                <Skeleton className="h-4 w-1/2" />
            </CardContent>
            <CardFooter className="p-4 pt-0">
                <Skeleton className="h-5 w-20" />
            </CardFooter>
        </Card>
    )
}


export default function ContentCard({ content }: ContentCardProps) {
    const { getAuthorById } = useData();
    const author = getAuthorById(content.authorId);
    const { isPremium, isAuthLoading } = useAuth();
    
    if (isAuthLoading) {
        return <ContentCardSkeleton />;
    }

    const isLocked = content.isPremium && !isPremium;

    return (
        <Link href={`/content/${content.id}`} className="flex">
            <Card className={cn("overflow-hidden h-full w-full flex flex-col transition-all hover:shadow-lg hover:-translate-y-1", isLocked && "bg-neutral-50 dark:bg-neutral-900/50")}>
                <CardHeader className="p-0 relative">
                    <div className="aspect-video relative">
                        <Image
                            src={content.imageUrl}
                            alt={content.title}
                            fill
                            className="object-cover"
                            data-ai-hint={content.imageHint}
                        />
                        {isLocked && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <Lock className="w-10 h-10 text-white" />
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="p-4 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                        <Badge variant={content.isPremium ? 'default' : 'secondary'} className={cn(content.isPremium && "bg-primary/10 text-primary border-primary/20")}>
                            {content.isPremium ? 'Premium' : 'Free'}
                        </Badge>
                        {content.rating ? <StarRating rating={content.rating} /> : <div />}
                    </div>
                    <CardTitle className="text-lg font-headline font-bold leading-tight mb-2 flex-1">{content.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mb-3">by {author?.name || 'Unknown'}</p>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                    <CardMeta content={content} />
                </CardFooter>
            </Card>
        </Link>
    );
}
