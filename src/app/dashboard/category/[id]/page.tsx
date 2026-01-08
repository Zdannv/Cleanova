import { createClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import type { VideoWithProgress } from '@/lib/types';
import { VideoCard } from '@/components/dashboard/video-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

async function getCategoryDetails(categoryId: string, userId: string) {
    const supabase = createClient();

    const { data: category, error: categoryError } = await supabase
        .from('categories')
        .select('id, name')
        .eq('id', categoryId)
        .single();

    if (categoryError || !category) {
        return { category: null, videos: [] };
    }

    const { data: videosData, error: videosError } = await supabase
        .from('videos')
        .select('*')
        .eq('category_id', categoryId)
        .order('title');

    if (videosError) {
        console.error('Error fetching videos:', videosError);
        return { category, videos: [] };
    }

    const { data: progressData, error: progressError } = await supabase
        .from('user_video_progress')
        .select('*')
        .eq('user_id', userId);
        
    if (progressError) {
        console.error('Error fetching progress:', progressError);
    }
    
    const videosWithProgress: VideoWithProgress[] = videosData.map(video => {
        const progress = progressData?.find(p => p.video_id === video.id);
        return {
            ...video,
            progress_seconds: progress?.progress_seconds || 0,
            is_completed: progress?.is_completed || false,
        };
    });

    return { category, videos: videosWithProgress };
}

export async function generateMetadata({ params }: { params: { id: string } }) {
    const supabase = createClient();
    const { data: category } = await supabase
        .from('categories')
        .select('name')
        .eq('id', params.id)
        .single();
        
    return {
        title: `${category?.name || 'Category'} | Cleanova Circle`,
    };
}


export default async function CategoryPage({ params }: { params: { id: string } }) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect('/login');
    }

    const { category, videos } = await getCategoryDetails(params.id, user.id);

    if (!category) {
        notFound();
    }

    return (
        <div className="container mx-auto">
            <div className="mb-8 space-y-4">
                <Button asChild variant="ghost" className="-ml-4">
                    <Link href="/dashboard">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Categories
                    </Link>
                </Button>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{category.name}</h1>
                <p className="text-muted-foreground">Select a video to start learning.</p>
            </div>
            
            {videos.length > 0 ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {videos.map(video => (
                        <VideoCard key={video.id} video={video} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <h3 className="text-xl font-medium">No videos in this category</h3>
                    <p className="text-muted-foreground mt-2">Check back later for new content!</p>
                </div>
            )}
        </div>
    );
}