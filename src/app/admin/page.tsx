import AdminDashboard from '@/components/Admin/Dashboard/AdminDashboard'
import { jwtDecode } from 'jwt-decode';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import React from 'react'

export const metadata = {
  title: "Admin Dashboard & Control Center | ServiceHub",
  description: "Executive marketplace operations, live dispatch monitor, revenue analytics, provider fleet health, and compliance verification.",
};
const page = async() => {
  // const  cookiestore= await cookies()
  //      const token:any =cookiestore.get("access_token")?.value

  //        if (!token) {
  //   redirect("/login");
  // }
  //      const decoded:any=jwtDecode(token)

  //      const roles=decoded?.resource_access?.['oauth2-client-credentials']?.roles || []
       
  //      if(!roles || !roles.includes("ADMIN")){
  //       redirect("/home")
  //      }
  return (
    <AdminDashboard/>
  )
}

export default page
