// // import { Navigate } from "react-router-dom";
// // import { useAppSelector } from "../store/hooks";
// // import { selectCurrentUser } from "../store/Slice/authSlice";
// // import { ROLE_HOME } from "../utils/roles";
// // import Dashboard from "./Dashboard";

// // export default function DashboardHome() {
// //     const user = useAppSelector(selectCurrentUser);
// //     if (user?.role === "player" || user?.role === "team") {
// //         return <Navigate to={ROLE_HOME[user.role]} replace />;
// //     }
// //     return <Dashboard />;
// // }


// import { useAppSelector } from "../store/hooks";
// import { selectCurrentUser } from "../store/Slice/authSlice";
// import Dashboard from "./Dashboard";
// import PlayerHome from "./player/PlayerHome";
// import CaptainHome from "./captain/CaptainHome";

// export default function DashboardHome() {
//     const user = useAppSelector(selectCurrentUser);
//     if (user?.role === "player") return <PlayerHome />;
//     if (user?.role === "team") return <CaptainHome />;
//     return <Dashboard />;   // organizer (and scorer, for now)
// }


import { Navigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import { selectCurrentUser } from "../store/Slice/authSlice";
import Dashboard from "./Dashboard";
import PlayerHome from "./player/PlayerHome";
import CaptainHome from "./captain/CaptainHome";
import ScorerHome from "./scorer/ScorerHome";

export default function DashboardHome() {
    const user = useAppSelector(selectCurrentUser);
    if (user?.role === "super_admin") return <Navigate to="/dashboard/studio" replace />;
    if (user?.role === "player") return <PlayerHome />;
    if (user?.role === "team") return <CaptainHome />;
    if (user?.role === "scorer") return <ScorerHome />;
    return <Dashboard />;   // organizer
}