import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getAvatarUrl, getCurrentUser } from "../services/userService";
import { clearCurrentUser } from "../services/userService";
import { getProjectsByOwnerId } from "../services/projectService";
import { getIssuesByProjectId } from "../services/issueService";

/*
  Sidebar Component
  Shows navigation links
*/

function Sidebar({ meta }) {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const isOwner = currentUser?.role === "PROJECTOWNER";
  const [ownerStats, setOwnerStats] = useState({ projectCount: 0, issueCount: 0 });

  const ownerLinks = [
    { to: "/", label: "Home" },
    { to: "/owner", label: "Owner Dashboard" },
    { to: "/create-project", label: "Create Project" },
    { to: "/delete-project", label: "Delete Project" },
    { to: "/create-issue", label: "Create Issue" },
  ];

  const assigneeLinks = [
    { to: "/", label: "Home" },
    { to: "/assignee", label: "Assignee Dashboard" },
  ];

  const links = isOwner ? ownerLinks : assigneeLinks;
  const avatarUrl = getAvatarUrl(currentUser?.profile);

  const handleLogout = () => {
    clearCurrentUser();
    toast.success("Logged out successfully");
    navigate("/", { replace: true });
  };

  useEffect(() => {
    const loadOwnerStats = async () => {
      if (!isOwner || !currentUser?.userId) {
        setOwnerStats({ projectCount: 0, issueCount: 0 });
        return;
      }

      try {
        const ownedProjects = await getProjectsByOwnerId(currentUser.userId);
        const issuesByProject = await Promise.all(
          ownedProjects.map((project) => getIssuesByProjectId(project.id))
        );

        const totalIssueCount = issuesByProject.reduce(
          (sum, projectIssues) => sum + projectIssues.length,
          0
        );

        setOwnerStats({
          projectCount: ownedProjects.length,
          issueCount: totalIssueCount,
        });
      } catch {
        setOwnerStats({ projectCount: 0, issueCount: 0 });
      }
    };

    loadOwnerStats();
  }, [currentUser?.userId, isOwner]);

  return (
    <aside className="sidebar p-3">

      <div className="sidebar-user text-center mb-4">
        {avatarUrl ? (
          <img src={avatarUrl} alt="profile" className="sidebar-avatar mb-2" />
        ) : (
          <i className="bi bi-person-circle sidebar-avatar-icon mb-2"></i>
        )}

        <div className="fw-semibold">{currentUser?.name || "User"}</div>
        <small className="text-muted">{currentUser?.email || ""}</small>

        {isOwner && (
          <div className="sidebar-assigned-count mt-3">
            <div className="sidebar-count-value">{ownerStats.projectCount}</div>
            <small>Projects Created</small>
            <div className="sidebar-count-value mt-2">{ownerStats.issueCount}</div>
            <small>Total Issues</small>
          </div>
        )}

        {!isOwner && (
          <div className="sidebar-assigned-count mt-3">
            <div className="sidebar-count-value">{meta?.assignedIssueCount ?? 0}</div>
            <small>Issues Assigned</small>
          </div>
        )}
      </div>

      <h6 className="sidebar-title">Menu</h6>

      <ul className="list-unstyled sidebar-nav">

        {links.map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} className={({ isActive }) => (isActive ? "sidebar-link active" : "sidebar-link")}>
              {link.label}
            </NavLink>
          </li>
        ))}

      </ul>

      <button type="button" className="btn btn-outline-warning btn-sm sidebar-logout-btn" onClick={handleLogout}>
        Logout
      </button>

    </aside>
  );
}

export default Sidebar;