import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { RecipeCardGridSkeleton } from "@/components/skeletons/recipe-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function FavoritesLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Skeleton className="h-5 w-5 rounded" />
            <Skeleton className="h-5 w-36" />
          </div>
          <Skeleton className="h-9 w-48 mb-2" />
          <Skeleton className="h-5 w-64" />
        </div>
        <RecipeCardGridSkeleton count={6} />
      </main>
      <Footer />
    </div>
  );
}
