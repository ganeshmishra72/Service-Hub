import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

const AuthLayout = async ({
    children,
}: {
    children: React.ReactNode;
}) => {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token")?.value;
 
    if (token) {
        redirect("/home");
    }

    return <main>{children}</main>;
};

export default AuthLayout;