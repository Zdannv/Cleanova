import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { VideoPlayer } from '@/components/videos/video-player'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

async function getVideoData(videoId: string, userId: string) {
    const supabase = createClient();

    const { data: video, error: videoError } = await supabase
        .from('videos')
        .select('*')
        .eq('id', videoId)
        .single();
    
    if (videoError || !video) {
        return { video: null, progress: null };
    }

    const { data: progress, error: progressError } = await supabase
        .from('user_video_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('video_id', videoId)
        .single();
    
    return { video, progress };
}

export async function generateMetadata({ params }: { params: { id: string } }) {
    const supabase = createClient();
    const { data: video } = await supabase
        .from('videos')
        .select('title')
        .eq('id', params.id)
        .single();
        
    return {
        title: `${video?.title || 'Video'} | Cleanova Circle`,
    };
}


export default async function VideoPage({ params }: { params: { id: string } }) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect('/login');
    }

    const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .select('is_subscribed')
        .eq('id', user.id)
        .single();

    if (profileError || !userProfile || !userProfile.is_subscribed) {
        // Redirect to dashboard if user is not subscribed or profile not found
        return redirect('/dashboard');
    }

    const { video, progress } = await getVideoData(params.id, user.id);

    if (!video) {
        notFound();
    }
    
    return (
        <div className="container mx-auto py-8">
            <div className="mb-6">
                <Button asChild variant="ghost">
                    <Link href="/dashboard">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Link>
                </Button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                     <VideoPlayer video={video} initialProgress={progress} />
                </div>
                <div className="space-y-4">
                    <h1 className="text-3xl font-bold font-headline">{video.title}</h1>
                    <p className="text-muted-foreground">{video.description}</p>
                </div>
            </div>
        </div>
    );
}
