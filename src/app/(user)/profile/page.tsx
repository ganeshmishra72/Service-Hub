import ProfilePage from '@/components/User/Profile'
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import React from 'react'

const page = async() => {
   const cookieStore = await cookies();
      const token = cookieStore.get("access_token")?.value;
   
      if (!token) {
          redirect("/login");
      }
  
  return (
    <ProfilePage/>
  )
}

export default page
