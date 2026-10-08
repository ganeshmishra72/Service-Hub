import ProviderDashboard from '@/components/Provider/Providerdashboard'
import { jwtDecode } from 'jwt-decode'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import React from 'react'

const page = async() => {
  const  cookiestore= await cookies()
       const token:any =cookiestore.get("access_token")?.value

         if (!token) {
    redirect("/login");
  }
       const decoded:any=jwtDecode(token)

       const roles=decoded?.resource_access?.['oauth2-client-credentials']?.roles || []
       
       if(!roles || !roles.includes("PROVIDER")){
        redirect("/home")
       }
  return (
    <ProviderDashboard/>
  )
}

export default page
