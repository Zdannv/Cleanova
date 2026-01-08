export type UserProfile = {
  id: string;
  is_subscribed: boolean;
  subscription_end_date: string;
};

export type Category = {
  id: string;
  name: string;
  videos: VideoWithProgress[];
};

export type Video = {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  category_id: string;
  duration_seconds: number;
};

export type UserVideoProgress = {
  id: string;
  user_id: string;
  video_id: string;
  progress_seconds: number;
  is_completed: boolean;
};

export type VideoWithProgress = Video & {
  progress_seconds: number;
  is_completed: boolean;
};
