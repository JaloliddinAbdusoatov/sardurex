'use client';
import { useState } from 'react';
import ContentCard from '@/components/content-card';
import { AuthorFilter } from '@/components/author-filter';
import { useData } from '@/context/data-context';
import { Video } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function VideosPage() {
  const [selectedAuthor, setSelectedAuthor] = useState('all');
  const { allContent, getAuthorById, isClient } = useData();

  const allVideos = allContent.filter(c => c && c.type === 'video' && c.id && c.title) as Video[];

  const filteredVideos = selectedAuthor === 'all' 
    ? allVideos 
    : allVideos.filter(video => video.authorId === selectedAuthor);
    
  const author = getAuthorById(selectedAuthor);

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="mb-8">
        <h1 className="text-5xl font-bold font-headline mb-2">Videos</h1>
        <p className="text-lg text-muted-foreground">
          {selectedAuthor === 'all' 
            ? "Watch insightful talks and lectures from our experts."
            : `Showing videos by ${author?.name}`}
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
      ) : filteredVideos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredVideos.map(video => (
            <ContentCard key={video.id} content={video} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg">
          <h2 className="text-2xl font-bold font-headline">No Videos Found</h2>
          <p className="text-muted-foreground mt-2">There are no videos available for the selected author.</p>
        </div>
      )}
    </div>
  );
}
