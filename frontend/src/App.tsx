import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { AuthProvider } from "./lib/auth";
import Navbar from "./components/Navbar";
import MotdBanner from "./components/MotdBanner";
import { RequireAdmin } from "./components/RouteGuards";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import ChallengesPage from "./pages/ChallengesPage";
import ChallengeDetailPage from "./pages/ChallengeDetailPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import ProfilePage from "./pages/ProfilePage";
import AdminHomePage from "./pages/admin/AdminHomePage";
import AdminChallengesPage from "./pages/admin/AdminChallengesPage";
import AdminLabsPage from "./pages/admin/AdminLabsPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminScoringPage from "./pages/admin/AdminScoringPage";
import AdminAnnouncementsPage from "./pages/admin/AdminAnnouncementsPage";

function AnimatedRoutes() {
  const location = useLocation();
  const isLanding = location.pathname === "/";

  return (
    <>
      {!isLanding && <MotdBanner />}
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        <Routes location={location}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/challenges/:slug" element={<ChallengeDetailPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/profile/:userId" element={<ProfilePage />} />

          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<AdminHomePage />}>
              <Route path="challenges" element={<AdminChallengesPage />} />
              <Route path="labs" element={<AdminLabsPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="scoring" element={<AdminScoringPage />} />
              <Route path="announcements" element={<AdminAnnouncementsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-bg">
        <Navbar />
        <AnimatedRoutes />
      </div>
    </AuthProvider>
  );
}
