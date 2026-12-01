import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Icon, { type AdvisorIconName } from "./advisor/AdvisorIcon";
import ProfileAvatar from "./advisor/ProfileAvatar";
import PathwayArtwork from "./student/PathwayArtwork";
import api from "../api/axios";
import type { StudentProfile } from "../types/student";
import { useStoredUser } from "../utils/authStorage";
import { getProfileCompletion, isProfileComplete, PROFILE_UPDATED_EVENT } from "../utils/profileCompletion";

const navItems: Array<[AdvisorIconName, string, string]> = [
  ["home", "Dashboard", "/dashboard"],
  ["layers", "Scholarships", "/scholarships"],
  ["appointment", "Pathway Quiz", "/pathway-quiz"],
  ["layers", "Academic Pathways", "/academic-pathways"],
  ["calendar", "Appointments", "/appointments"],
  ["calendar", "Calendar & Reminders", "/calendar"],
  ["message", "Messages", "/messages"],
  ["user", "My Profile", "/profile"],
  ["settings", "Settings", "/settings"],
];

function StudentSidebar() {
  const user = useStoredUser();
  const displayName = user?.full_name?.trim() || "Student";
  const pathname = useLocation().pathname.replace(/\/$/, "");
  const isPathwayQuiz = pathname === "/pathway-quiz" || pathname.startsWith("/pathway-quiz/");
  const isDashboard = pathname === "/dashboard";
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const completion = getProfileCompletion(profile);

  useEffect(() => {
    async function loadProfile() {
      if (!user?.user_id || user.role !== "student") {
        return;
      }

      try {
        const response = await api.get<StudentProfile>(`/students/${user.user_id}/profile`);
        setProfile(response.data);
      } catch {
        setProfile(null);
      }
    }

    function handleProfileUpdated(event: Event) {
      const updatedProfile = (event as CustomEvent<StudentProfile>).detail;
      setProfile(updatedProfile);
    }

    loadProfile();
    window.addEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);

    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdated);
    };
  }, [user?.role, user?.user_id]);

  return (
    <aside className="sidebar portal-sidebar">
      <NavLink className="logo portal-sidebar-logo" to="/dashboard">
        <span>
          Scholar<span className="portal-sidebar-word-accent">One</span>
        </span>
        <small>Your Pathway. Your Future.</small>
      </NavLink>

      <nav className="nav-list portal-sidebar-nav" aria-label="Student navigation">
        {navItems.map(([icon, label, path]) => (
          <NavLink className={({ isActive }) => (isActive ? "active" : "")} to={path} key={label}>
            <span><Icon name={icon} /></span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="student-sidebar-footer portal-sidebar-footer">
        {!isDashboard && !pathname.startsWith("/appointments/book/") && !["/appointments", "/calendar", "/scholarships"].includes(pathname) && !isProfileComplete(profile) && (
          <section className="profile-progress">
            {isPathwayQuiz ? <PathwayArtwork name="mountain" className="spq-progress-art" /> : <div className="student-illustration" aria-hidden="true">
              <div className="head"></div>
              <div className="body"></div>
              <div className="book"></div>
            </div>}
            <h3>Complete your profile</h3>
            <p>Get better scholarship matches.</p>
            <div className="progress-line">
              <span style={{ width: `${completion}%` }}></span>
            </div>
            <strong>{completion}%</strong>
            <Link className="profile-progress-link" to="/profile">
              Complete Now
            </Link>
          </section>
        )}

        <NavLink to="/profile" className="student-sidebar-account">
          <span aria-hidden="true">
            <ProfileAvatar className="student-sidebar-avatar" name={displayName} imageUrl={user?.profile_picture} />
          </span>
          <span className="student-sidebar-account-name">
            <strong>{displayName}</strong>
            <small>Student</small>
          </span>
          <Icon name="chevron" />
        </NavLink>
      </div>
    </aside>
  );
}

export default StudentSidebar;
