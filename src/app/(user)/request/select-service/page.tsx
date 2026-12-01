import { Suspense } from "react";
import { SelectService } from "@/components/User/request/SelectService";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading services...</div>}>
      <SelectService />
    </Suspense>
  );
}
