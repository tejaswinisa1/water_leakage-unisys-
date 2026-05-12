import { SignUp } from "@clerk/nextjs";
import { Droplets } from "lucide-react";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 flex flex-col items-center justify-center p-4">
      {/* Brand header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-white/10 backdrop-blur rounded-2xl flex items-center justify-center">
          <Droplets className="w-7 h-7 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Digital Stethoscope</h1>
          <p className="text-brand-200 text-sm">Water Leak Detection AI</p>
        </div>
      </div>

      {/* Clerk sign-up component */}
      <SignUp
        appearance={{
          elements: {
            rootBox: "w-full max-w-md",
            card: "shadow-2xl rounded-2xl border-0",
            headerTitle: "text-gray-900 font-bold",
            headerSubtitle: "text-gray-500",
            formButtonPrimary:
              "bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg",
            formFieldInput:
              "border-gray-200 rounded-lg focus:ring-brand-500 focus:border-brand-500",
            footerActionLink: "text-brand-600 hover:text-brand-700 font-medium",
            identityPreviewEditButton: "text-brand-600",
            formFieldLabel: "text-gray-700 font-medium",
          },
          variables: {
            colorPrimary: "#2563eb",
            colorBackground: "#ffffff",
            borderRadius: "0.75rem",
          },
        }}
      />

      <p className="mt-6 text-brand-200 text-xs text-center">
        IoT + AI Platform · Secure access required
      </p>
    </div>
  );
}
