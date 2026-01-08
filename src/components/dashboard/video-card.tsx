import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import type { VideoWithProgress } from '@/lib/types';
import { CheckCircle2 } from 'lucide-react';

export function VideoCard({ video }: { video: VideoWithProgress }) {
  const progressPercentage = video.duration_seconds > 0
    ? (video.progress_seconds / video.duration_seconds) * 100
    : 0;

  const isCompleted = video.is_completed;

  const thumbnailUrl = video.thumbnail_url && video.thumbnail_url.startsWith('http') 
    ? video.thumbnail_url 
    : "https://picsum.photos/seed/placeholder/400/225";

  return (
    <Link href={`/videos/${video.id}`} className="block w-80 flex-shrink-0">
      <Card className="h-full transform transition-all hover:-translate-y-1 hover:shadow-xl overflow-hidden">
        <CardHeader className="p-0">
          <div className="relative h-40 w-full">
            <Image
              src={thumbnailUrl}
              alt={video.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              data-ai-hint="cleaning video"
            />
             {isCompleted && (
                <div className="absolute right-2 top-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700">
                        <CheckCircle2 className="mr-1 h-3 w-3" />
                        Completed
                    </Badge>
                </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <CardTitle className="mb-2 line-clamp-2 text-base font-semibold">{video.title}</CardTitle>
          <p className="line-clamp-3 text-sm text-muted-foreground">{video.description}</p>
        </CardContent>
        <CardFooter className="flex flex-col items-start gap-2 p-4 pt-0">
          <div className="w-full">
            <Progress value={progressPercentage} className="h-2" />
            <p className="mt-1.5 text-xs text-muted-foreground">
              {isCompleted ? 'Completed' : `${Math.round(progressPercentage)}% In Progress`}
            </p>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
