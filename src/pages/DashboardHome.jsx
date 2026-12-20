import { Navigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { selectCurrentUser } from "../store/Slice/authSlice";
import { ROLE_HOME } from "../utils/roles";
import Dashboard from "./Dashboard";

export default function DashboardHome() {
    const user = useAppSelector(selectCurrentUser);
    if (user?.role === "player" || user?.role === "team") {
        return <Navigate to={ROLE_HOME[user.role]} replace />;
    }
    return <Dashboard />;
}