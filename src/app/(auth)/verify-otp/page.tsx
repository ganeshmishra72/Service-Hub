import OtpVerification from '@/components/User/Auth/OtpVerification'
import React, { Suspense } from 'react'

const page = () => {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading verification...</div>}>
      <OtpVerification/>
    </Suspense>
  )
}

export default page
