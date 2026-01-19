'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { aiAssistantForContent } from '@/ai/flows/ai-assistant-content';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Wand2, Lock } from 'lucide-react';
import Link from 'next/link';

const formSchema = z.object({
  question: z.string().min(10, { message: 'Please ask a more detailed question.' }),
});

export function AIChat({ content, isEnabled }: { content: string, isEnabled: boolean }) {
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { question: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!isEnabled) return;
    setIsLoading(true);
    setAnswer('');
    setError('');
    try {
      const result = await aiAssistantForContent({
        question: values.question,
        content: content,
      });
      setAnswer(result.answer);
    } catch (e) {
      setError('An error occurred while fetching the answer. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card>
        <CardHeader>
          <CardTitle>Ask the Assistant</CardTitle>
          <CardDescription>
            Ask a question based on the books and articles available on the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <fieldset disabled={!isEnabled} className="space-y-6">
                <FormField
                  control={form.control}
                  name="question"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Question</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., 'What are the core principles of Stoicism mentioned in the content?'"
                          className="min-h-[150px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading || !isEnabled}>
                  {isLoading ? 'Thinking...' : 'Get Answer'}
                  <Wand2 className="ml-2 h-4 w-4" />
                </Button>
              </fieldset>
            </form>
          </Form>
        </CardContent>
      </Card>
      <div className="relative">
        <Card className="flex flex-col h-full">
            <CardHeader>
            <CardTitle>Answer</CardTitle>
            <CardDescription>
                The AI-generated answer will appear here.
            </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
            {isLoading && (
                <div className="space-y-4">
                <div className="h-4 bg-muted rounded animate-pulse w-3/4"></div>
                <div className="h-4 bg-muted rounded animate-pulse w-full"></div>
                <div className="h-4 bg-muted rounded animate-pulse w-full"></div>
                <div className="h-4 bg-muted rounded animate-pulse w-1/2"></div>
                </div>
            )}
            {error && <p className="text-destructive">{error}</p>}
            {answer && <p className="whitespace-pre-wrap">{answer}</p>}
            {!isLoading && !error && !answer && (
                <div className='flex flex-col items-center justify-center h-full text-center text-muted-foreground'>
                    <Wand2 className='w-12 h-12 mb-4'/>
                    <p>Your answer is waiting to be discovered.</p>
                </div>
            )}
            </CardContent>
        </Card>
        {!isEnabled && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-8 rounded-lg">
                <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit mb-4">
                    <Lock className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-headline font-bold mb-2">Unlock the AI Assistant</h3>
                <p className="text-muted-foreground mb-6">
                    This is a premium feature. Upgrade your plan to ask unlimited questions and get instant, context-aware answers from our entire library.
                </p>
                <Button asChild size="lg">
                    <Link href="/subscribe">Upgrade to Premium</Link>
                </Button>
            </div>
        )}
      </div>
    </div>
  );
}
