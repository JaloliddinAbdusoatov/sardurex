'use client';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import Image from 'next/image';
import { Button } from './ui/button';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { useData } from '@/context/data-context';
import { Skeleton } from './ui/skeleton';

function HeroCarouselSkeleton() {
  return (
      <div className="relative w-full bg-secondary">
          <div className="container mx-auto">
            <div className="grid md:grid-cols-2 items-center gap-12 h-[70vh] min-h-[500px] py-8">
              <div className="space-y-6">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-4/5" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-12 w-48" />
              </div>
              <div className="relative h-80 w-80 lg:h-96 lg:w-96 justify-self-center hidden md:block">
                  <Skeleton className="h-full w-full rounded-full" />
              </div>
            </div>
          </div>
      </div>
  );
}

export function HeroCarousel() {
  const { isLoggedIn } = useAuth();
  const { authors, appConfig, isLoading } = useData();
  
  if (isLoading) {
    return <HeroCarouselSkeleton />;
  }

  const heroAuthors = authors.filter(author => appConfig?.heroAuthorIds.includes(author.id));
  
  if (!heroAuthors || heroAuthors.length === 0) {
      return (
        <div className="relative h-[60vh] md:h-[80vh] w-full bg-muted flex items-center justify-center">
            <div className="text-center text-muted-foreground">
                <h2 className="text-2xl font-bold font-headline">No authors to display.</h2>
                <p>Please select authors in the admin dashboard.</p>
            </div>
        </div>
      );
  }

  return (
    <Carousel
      className="w-full bg-secondary"
      plugins={[
        Autoplay({
          delay: 5000,
        }),
      ]}
      opts={{
        loop: true,
      }}
    >
      <CarouselContent>
        {heroAuthors.map((author) => (
          <CarouselItem key={author.id}>
            <div className="w-full">
              <div className="container mx-auto">
                <div className="grid md:grid-cols-2 items-center gap-12 h-[70vh] min-h-[500px] py-8">
                  <div className="text-left text-secondary-foreground flex flex-col justify-center">
                      <p className='text-accent font-semibold mb-2 md:mb-4'>{author.title}</p>
                      <h1 className="text-4xl md:text-6xl font-bold font-headline leading-tight">
                          Meet Your Guide: {author.name}
                      </h1>
                      <p className="mt-4 md:mt-6 text-lg md:text-xl max-w-xl">
                          {author.bio}
                      </p>
                      {isLoggedIn ? (
                          <Button asChild size="lg" className="mt-8 md:mt-10 self-start">
                              <Link href="/books">Explore Our Library</Link>
                          </Button>
                      ) : (
                          <Button asChild size="lg" className="mt-8 md:mt-10 self-start">
                              <Link href="/register">Start Your Journey</Link>
                          </Button>
                      )}
                  </div>
                  <div className="relative h-80 w-80 lg:h-96 lg:w-96 justify-self-center hidden md:block">
                      <Image
                          src={author.imageUrl}
                          alt={author.name}
                          fill
                          className="object-cover rounded-full shadow-2xl"
                          data-ai-hint={author.imageHint}
                          priority
                      />
                  </div>
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-foreground bg-secondary-foreground/10 hover:bg-secondary-foreground/20 border-none" />
      <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-foreground bg-secondary-foreground/10 hover:bg-secondary-foreground/20 border-none" />
    </Carousel>
  );
}
