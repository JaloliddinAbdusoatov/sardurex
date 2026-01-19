'use client';
import { AIChat } from '@/components/ai-chat';
import ProtectedRoute from '@/components/protected-route';
import { useData } from '@/context/data-context';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';


export default function AIAssistantPage() {
  const { allContent, isClient } = useData();
  const { isPremium, isAuthLoading } = useAuth();
  
  const contentContext = isClient ? allContent
    .filter(item => item.type === 'book' || item.type === 'article')
    .map(item => `Title: ${item.title}\nContent: ${item.content || ''}`)
    .join('\n\n---\n\n') : '';

  return (
    <ProtectedRoute>
       <div className="container mx-auto py-12 px-4">
        <div className="text-center mb-12">
            <h1 className="text-5xl font-bold font-headline">AI Assistant</h1>
            <p className="text-lg text-muted-foreground mt-2 max-w-3xl mx-auto">
                Your personal guide to the knowledge within our library. Get instant, context-aware answers.
            </p>
        </div>
        {isAuthLoading || !isClient ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-10 w-28" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-40" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <AIChat content={contentContext} isEnabled={isPremium} />
        )}
       </div>
    </ProtectedRoute>
  );
}
