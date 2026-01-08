import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import type { Category } from '@/lib/types';
import { VideoCard } from '@/components/dashboard/video-card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

async function getDashboardData(userId: string) {
  const supabase = createClient();

  const { data: categoriesData, error: categoriesError } = await supabase
    .from('categories')
    .select('id, name');

  if (categoriesError) throw new Error('Failed to fetch categories.');

  const { data: videosData, error: videosError } = await supabase
    .from('videos')
    .select('*');

  if (videosError) throw new Error('Failed to fetch videos.');

  const { data: progressData, error: progressError } = await supabase
    .from('user_video_progress')
    .select('*')
    .eq('user_id', userId);
    
  if (progressError) throw new Error('Failed to fetch user progress.');

  const videosWithProgress = videosData.map(video => {
    const progress = progressData.find(p => p.video_id === video.id);
    return {
      ...video,
      progress_seconds: progress?.progress_seconds || 0,
      is_completed: progress?.is_completed || false,
    };
  });

  const categories: Category[] = categoriesData.map(category => ({
    ...category,
    videos: videosWithProgress.filter(video => video.category_id === category.id),
  }));

  return categories.filter(category => category.videos.length > 0);
}


export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const categories = await getDashboardData(user.id);
  
  const { data: userProfile } = await supabase.from('users').select('subscription_end_date').eq('id', user.id).single();

  const subscriptionEndDate = userProfile ? new Date(userProfile.subscription_end_date) : null;
  const daysRemaining = subscriptionEndDate ? Math.ceil((subscriptionEndDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 0;

  return (
    <div className="container mx-auto">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Dashboard</h1>
        {daysRemaining > 0 ? (
            <p className="text-muted-foreground">
                Welcome back! Here are your cleaning courses. You have {daysRemaining} days left on your subscription.
            </p>
        ) : (
            <Alert variant="destructive">
                <AlertTitle>Subscription Expired</AlertTitle>
                <AlertDescription>Your subscription has expired. Please contact support to renew.</AlertDescription>
            </Alert>
        )}
      </div>
      
      <div className="space-y-8">
        {categories.map(category => (
          <section key={category.id}>
            <h2 className="text-2xl font-semibold tracking-tight mb-4 font-headline">{category.name}</h2>
            {category.videos.length > 0 ? (
                <ScrollArea>
                    <div className="flex space-x-4 pb-4">
                        {category.videos.map(video => (
                            <VideoCard key={video.id} video={video} />
                        ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>
            ) : (
              <p className="text-muted-foreground">No videos in this category yet.</p>
            )}
          </section>
        ))}
        {categories.length === 0 && (
            <div className="text-center py-16 border-2 border-dashed rounded-lg">
                <h3 className="text-xl font-medium">No courses available</h3>
                <p className="text-muted-foreground mt-2">Check back later for new content!</p>
            </div>
        )}
      </div>
    </div>
  );
}
