'use client';
import { useState } from 'react';
import ContentCard from '@/components/content-card';
import { AuthorFilter } from '@/components/author-filter';
import { useData } from '@/context/data-context';
import { Book } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function BooksPage() {
  const [selectedAuthor, setSelectedAuthor] = useState('all');
  const { allContent, getAuthorById, isClient } = useData();

  const allBooks = allContent.filter(c => c && c.type === 'book' && c.id && c.title) as Book[];

  const filteredBooks = selectedAuthor === 'all' 
    ? allBooks 
    : allBooks.filter(book => book.authorId === selectedAuthor);

  const author = getAuthorById(selectedAuthor);

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="mb-8">
        <h1 className="text-5xl font-bold font-headline mb-2">Books</h1>
        <p className="text-lg text-muted-foreground">
          {selectedAuthor === 'all' 
            ? "Explore our entire library of transformative books."
            : `Showing books by ${author?.name}`}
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="space-y-4">
                <Skeleton className="aspect-[2/3] w-full rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
            </div>
          ))}
        </div>
      ) : filteredBooks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
          {filteredBooks.map(book => (
            <ContentCard key={book.id} content={book} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg">
          <h2 className="text-2xl font-bold font-headline">No Books Found</h2>
          <p className="text-muted-foreground mt-2">There are no books available for the selected author.</p>
        </div>
      )}
    </div>
  );
}
