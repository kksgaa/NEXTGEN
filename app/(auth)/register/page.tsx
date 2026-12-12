import { Suspense } from "react";
import AuthSlider from "@/components/features/auth/auth-slider";

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <AuthSlider initialMode="register" />
    </Suspense>
  );
}
