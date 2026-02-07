import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProfileSkeleton } from "@/components/skeletons/profile-skeleton";

export default function ProfileLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <ProfileSkeleton />
      <Footer />
    </div>
  );
}
