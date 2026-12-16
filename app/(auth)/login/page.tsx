import { Suspense } from "react";
import AuthSlider from "@/components/features/auth/auth-slider";
import { AuthPageSkeleton } from "@/components/ui/page-skeletons";

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthPageSkeleton />}>
      <AuthSlider initialMode="login" />
    </Suspense>
  );
}
