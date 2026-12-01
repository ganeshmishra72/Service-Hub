import ResetPasswordForm from '@/components/User/Auth/ResetPassword'
import React, { Suspense } from 'react'

const Page = () => {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading...</div>}>
      <ResetPasswordForm/>
    </Suspense>
  )
}

export default Page
