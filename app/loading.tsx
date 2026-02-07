import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Skeleton } from "@/components/ui/skeleton";

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <section className="bg-white border-b border-gray-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4">
            <Skeleton className="h-12 w-96 mx-auto" />
            <Skeleton className="h-6 w-[32rem] mx-auto" />
            <div className="flex flex-col gap-4 justify-center items-center pt-4">
              <Skeleton className="h-12 w-48 rounded-lg" />
              <Skeleton className="h-6 w-56" />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
