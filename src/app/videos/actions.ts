'use server'

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateVideoProgress({ videoId, progressSeconds }: { videoId: string; progressSeconds: number }) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Unauthorized' };
    }

    const { error } = await supabase.from('user_video_progress').upsert({
        user_id: user.id,
        video_id: videoId,
        progress_seconds: Math.round(progressSeconds),
    }, { onConflict: 'user_id, video_id' });

    if (error) {
        console.error('Supabase error updating progress:', error);
        return { error: 'Failed to update progress' };
    }

    return { success: true };
}

export async function markVideoAsCompleted({ videoId }: { videoId: string }) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Unauthorized' };
    }
    
    const { error } = await supabase.from('user_video_progress').upsert({
        user_id: user.id,
        video_id: videoId,
        is_completed: true,
    }, { onConflict: 'user_id, video_id' });

    if (error) {
        console.error('Supabase error marking as completed:', error);
        return { error: 'Failed to mark as completed' };
    }

    revalidatePath('/dashboard');
    revalidatePath(`/videos/${videoId}`);

    return { success: true };
}
