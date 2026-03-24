import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { clearCurrentUser, getCurrentUser } from "../services/userService";

/*
  Header Component
  Shows title + search bar
*/

function Header() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();

  const handleLogout = () => {
    clearCurrentUser();
    toast.success("Logged out successfully");
    navigate("/", { replace: true });
  };

  return (
    <header className="app-header d-flex justify-content-between align-items-center">

      <Link to="/" className="brand-title text-decoration-none">
        Issue Tracking System
      </Link>

      <div className="d-flex align-items-center gap-3">
        <span className="text-muted small d-none d-md-inline">
          {currentUser ? `${currentUser.name} • ${currentUser.role}` : "Guest"}
        </span>

        {currentUser ? (
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <Link className="btn btn-sm btn-primary" to="/login">
            Login
          </Link>
        )}
      </div>

    </header>
  );
}

export default Header;