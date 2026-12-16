import { Suspense } from "react";
import AuthSlider from "@/components/features/auth/auth-slider";
import { AuthPageSkeleton } from "@/components/ui/page-skeletons";

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthPageSkeleton />}>
      <AuthSlider initialMode="register" />
    </Suspense>
  );
}
