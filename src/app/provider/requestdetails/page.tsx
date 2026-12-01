"use client";
import ProviderRequestDetails from '@/components/Provider/Providerrequestdetails'
import React, { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

function RequestDetailsContent() {
  const searchParams = useSearchParams();
  return <ProviderRequestDetails requestId={searchParams.get('id') || ''} />;
}

const page = () => {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading request...</div>}>
      <RequestDetailsContent />
    </Suspense>
  )
}

export default page
