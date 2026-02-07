import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { RecipeCardGridSkeleton } from "@/components/skeletons/recipe-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function RecipesLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Skeleton className="h-9 w-48 mb-2" />
            <Skeleton className="h-5 w-80" />
          </div>
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>
        <Skeleton className="h-24 w-full rounded-lg mb-8" />
        <RecipeCardGridSkeleton count={12} />
      </main>
      <Footer />
    </div>
  );
}
