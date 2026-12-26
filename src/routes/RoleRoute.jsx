import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { selectCurrentUser } from "../store/Slice/authSlice";
import { ROLE_HOME } from "../utils/roles";

export default function RoleRoute({ allow }) {
    const user = useAppSelector(selectCurrentUser);

    if (!user) return null; // ProtectedRoute already deals with loading / logged-out
console.log(ROLE_HOME[user.role],allow)
    if (!allow.includes(user.role)) {
        return <Navigate to={ROLE_HOME[user.role] || "/dashboard"} replace />;
    }
    return <Outlet />;
}