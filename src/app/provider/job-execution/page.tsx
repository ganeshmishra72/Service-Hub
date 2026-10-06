import { Suspense } from "react";
import ProviderJobExecution from "@/components/Provider/JobExecution/ProviderJobExecution";

export default function JobExecutionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <span className="h-8 w-8 animate-spin rounded-full border-3 border-indigo-600 border-t-transparent" />
            <p className="text-sm text-slate-500">Loading Job Execution...</p>
          </div>
        </div>
      }
    >
      <ProviderJobExecution />
    </Suspense>
  );
}
