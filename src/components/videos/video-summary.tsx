'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { summarizeVideoContent } from '@/ai/flows/summarize-video-content';
import { Wand2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

export function VideoSummary({ videoUrl }: { videoUrl: string }) {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSummarize = async () => {
    setIsLoading(true);
    setError('');
    setSummary('');
    try {
      const result = await summarizeVideoContent({ videoUrl });
      if (result.summary) {
        setSummary(result.summary);
      } else {
        setError('Could not generate summary.');
      }
    } catch (e) {
      console.error(e);
      setError('An unexpected error occurred while generating the summary.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
        <div className='flex items-center justify-between'>
            <h3 className="text-lg font-semibold">AI Summary</h3>
            <Button onClick={handleSummarize} disabled={isLoading} size="sm">
                <Wand2 className="mr-2 h-4 w-4" />
                {isLoading ? 'Generating...' : 'Generate Summary'}
            </Button>
        </div>

      {isLoading && (
         <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
        </div>
      )}
      
      {error && (
        <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {summary && (
        <div className="prose prose-sm max-w-none text-muted-foreground">
            <p>{summary}</p>
        </div>
      )}
    </div>
  );
}
