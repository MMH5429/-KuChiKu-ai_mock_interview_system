import {ReactNode} from 'react'
import {isAuthenticated} from "@/lib/actions/auth.action";
import {redirect} from "next/navigation";

const AuthLayout =async ({children}:{children:ReactNode}) => {
    const isUserAuthenticated = await isAuthenticated();
    //to not let non logged in user to access the home page
    if (isUserAuthenticated) redirect("/");
    return (
        <div className={"auth-layout"}>{children}</div>
    )
}
export default AuthLayout
