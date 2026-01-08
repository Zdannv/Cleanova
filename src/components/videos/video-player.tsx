'use client'

import { useRef, useEffect, useCallback } from 'react'
import type { Video, UserVideoProgress } from '@/lib/types'
import { updateVideoProgress, markVideoAsCompleted } from '@/app/videos/actions'
import { useToast } from '@/hooks/use-toast'

function throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  let lastFunc: ReturnType<typeof setTimeout>;
  let lastRan: number;
  return function(this: any, ...args: Parameters<T>) {
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      lastRan = Date.now();
      inThrottle = true;
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(() => {
        if ((Date.now() - lastRan) >= limit) {
          func.apply(context, args);
          lastRan = Date.now();
        }
      }, limit - (Date.now() - lastRan));
    }
  }
}

export function VideoPlayer({ video, initialProgress }: { video: Video; initialProgress: UserVideoProgress | null }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { toast } = useToast();

  const throttledUpdateProgress = useCallback(
    throttle(async (currentTime: number) => {
      if (videoRef.current?.paused) return;
      const result = await updateVideoProgress({ videoId: video.id, progressSeconds: currentTime });
      if (result?.error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not save video progress.'
        })
      }
    }, 10000), // 10 seconds
    [video.id, toast]
  );

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const handleTimeUpdate = () => {
      throttledUpdateProgress(videoElement.currentTime);
    };

    const handleEnded = async () => {
      await updateVideoProgress({ videoId: video.id, progressSeconds: video.duration_seconds });
      await markVideoAsCompleted({ videoId: video.id });
      toast({
          title: 'Course Completed!',
          description: `You've finished "${video.title}". Great job!`,
      })
    };

    if (initialProgress && !initialProgress.is_completed) {
      videoElement.currentTime = initialProgress.progress_seconds;
    }
    
    videoElement.addEventListener('timeupdate', handleTimeUpdate);
    videoElement.addEventListener('ended', handleEnded);

    return () => {
      videoElement.removeEventListener('timeupdate', handleTimeUpdate);
      videoElement.removeEventListener('ended', handleEnded);
    };
  }, [video.id, video.title, video.duration_seconds, initialProgress, throttledUpdateProgress, toast]);

  return (
    <div className="aspect-video w-full overflow-hidden rounded-xl shadow-lg bg-black">
      <video
        ref={videoRef}
        className="h-full w-full"
        controls
        controlsList="nodownload"
        src={video.video_url}
        onContextMenu={(e) => e.preventDefault()}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  )
}
