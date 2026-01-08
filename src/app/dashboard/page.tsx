import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChevronRight, Layers } from 'lucide-react';

type CategoryWithVideoCount = {
    id: string;
    name: string;
    videos: { count: number }[];
};

async function getCategories(): Promise<CategoryWithVideoCount[]> {
    const supabase = createClient();
    // The previous query `videos(count)` was incorrect.
    // The correct way to get a count of related items is to use a foreign table with an exclamation mark
    // and specify the count. However, to keep it simple and robust, we'll use a slightly different approach.
    // We will select `id` and `name` from categories, and for videos, we'll select `id` which Supabase
    // can then count.
    const { data, error } = await supabase
        .from('categories')
        .select('id, name, videos(id)')
        .order('name');
    
    if (error) {
        console.error('Error fetching categories:', error);
        return [];
    }

    // We need to shape the data to match what the component expects.
    // The result from Supabase will be an array of categories, where each category has a `videos` array.
    // We'll transform this into the `videos: [{ count: ... }]` structure.
    const categoriesWithCount = data.map(category => ({
        ...category,
        videos: [{ count: category.videos.length }]
    }));

    return categoriesWithCount;
}

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const categories = await getCategories();

  return (
    <div className="container mx-auto">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Categories</h1>
        <p className="text-muted-foreground">
            Choose a category to start your cleaning courses.
        </p>
      </div>
      
      {categories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map(category => (
                <Link key={category.id} href={`/dashboard/category/${category.id}`} className="block">
                    <Card className="h-full flex flex-col justify-between transition-transform transform hover:-translate-y-1 hover:shadow-xl">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-lg bg-primary/20 text-primary">
                                       <Layers className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg font-semibold">{category.name}</CardTitle>
                                        <CardDescription>
                                            {category.videos[0]?.count || 0} videos
                                        </CardDescription>
                                    </div>
                                </div>
                                <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            </div>
                        </CardHeader>
                    </Card>
                </Link>
            ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h3 className="text-xl font-medium">No categories available</h3>
            <p className="text-muted-foreground mt-2">Check back later for new content!</p>
        </div>
      )}
    </div>
  );
}
