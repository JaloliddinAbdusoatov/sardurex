'use client';
import { useState } from 'react';
import ContentCard from '@/components/content-card';
import { AuthorFilter } from '@/components/author-filter';
import { useData } from '@/context/data-context';
import { Audio } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function AudiosPage() {
  const [selectedAuthor, setSelectedAuthor] = useState('all');
  const { allContent, getAuthorById, isClient } = useData();

  const allAudios = allContent.filter(c => c && c.type === 'audio' && c.id && c.title) as Audio[];

  const filteredAudios = selectedAuthor === 'all' 
    ? allAudios 
    : allAudios.filter(audio => audio.authorId === selectedAuthor);

  const author = getAuthorById(selectedAuthor);

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="mb-8">
        <h1 className="text-5xl font-bold font-headline mb-2">Audios</h1>
        <p className="text-lg text-muted-foreground">
          {selectedAuthor === 'all' 
            ? "Listen to guided meditations and podcasts on the go."
            : `Showing audios by ${author?.name}`}
        </p>
      </div>
      <div className="mb-8 flex justify-end">
        {!isClient ? (
          <div className="flex items-center gap-4">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-10 w-[280px]" />
          </div>
        ) : (
          <AuthorFilter selectedAuthor={selectedAuthor} onAuthorChange={setSelectedAuthor} />
        )}
      </div>
      
      {!isClient ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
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
      ) : filteredAudios.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredAudios.map(audio => (
            <ContentCard key={audio.id} content={audio} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg">
          <h2 className="text-2xl font-bold font-headline">No Audios Found</h2>
          <p className="text-muted-foreground mt-2">There are no audios available for the selected author.</p>
        </div>
      )}
    </div>
  );
}
