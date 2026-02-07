import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { RecipeDetailSkeleton } from "@/components/skeletons/recipe-detail-skeleton";

export default function RecipeDetailLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <RecipeDetailSkeleton />
      <Footer />
    </div>
  );
}
