'use client';
import { HeroCarousel } from '@/components/hero-carousel';
import type { Content } from '@/lib/types';
import ContentCard from '@/components/content-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useData } from '@/context/data-context';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  const { allContent, appConfig, isLoading } = useData();

  const popularContent = !isLoading && appConfig ? allContent
    .filter(item => appConfig.featuredContentIds.includes(item.id))
    .sort((a,b) => appConfig.featuredContentIds.indexOf(a.id) - appConfig.featuredContentIds.indexOf(b.id)) : [];

  return (
    <div>
      <HeroCarousel />
      <section className="container mx-auto py-16 px-4">
        <div className="text-center mb-12">
            <h2 className="text-4xl font-headline font-bold text-primary">Explore Our Content</h2>
            <p className="text-muted-foreground mt-2 text-lg">
                Discover curated books, videos, audios, and articles to fuel your growth.
            </p>
        </div>
        
        {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="space-y-4">
                        <Skeleton className="aspect-video w-full rounded-lg" />
                        <div className="space-y-2">
                          <Skeleton className="h-5 w-20" />
                          <Skeleton className="h-6 w-3/4" />
                          <Skeleton className="h-5 w-1/2" />
                        </div>
                    </div>
                ))}
            </div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {popularContent.map((item: Content) => (
                    <ContentCard key={item.id} content={item} />
                ))}
            </div>
        )}

        <div className="text-center mt-12">
            <Button size="lg" asChild>
                <Link href="/books">Explore All</Link>
            </Button>
        </div>
      </section>
    </div>
  );
}
