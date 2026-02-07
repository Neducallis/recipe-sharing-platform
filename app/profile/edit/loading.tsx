import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FormSkeleton } from "@/components/skeletons/form-skeleton";

export default function ProfileEditLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <FormSkeleton />
      <Footer />
    </div>
  );
}
