import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import Link from "next/link";
import { getCurrentUser } from "@/lib/supabase/auth-helpers";
import { redirect } from "next/navigation";

export default async function Home() {
  const user = await getCurrentUser();

  // Redirect to dashboard if already logged in
  if (user) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Section */}
      <section className="bg-white border-b border-gray-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Discover Amazing Recipes
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              Share your culinary creations and explore recipes from home cooks around the world
            </p>
            <div className="flex flex-col gap-4 justify-center items-center">
              <Link
                href="/signup"
                className="bg-orange-600 text-white px-8 py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium text-lg"
              >
                Start Sharing
              </Link>
              <Link
                href="/login"
                className="text-gray-700 hover:text-orange-600 transition-colors font-medium"
              >
                Already have an account? Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
