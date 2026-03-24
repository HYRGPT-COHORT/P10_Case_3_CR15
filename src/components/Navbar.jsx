import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { clearCurrentUser, getCurrentUser } from "../services/userService";

/*
  Navbar Component
  Reusable navigation bar
*/

function Navbar({ homeOnly = false }) {

  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const dashboardRoute = currentUser?.role === "PROJECTOWNER" ? "/owner" : "/assignee";

  const handleLogout = () => {
    clearCurrentUser();
    toast.success("Logged out successfully");
    navigate("/", { replace: true });
  };

  return (

    <nav className="navbar navbar-dark bg-dark px-4">

      <h4 className="text-white">
        <i className="bi bi-bug-fill me-2"></i>
        Issue Tracking System
      </h4>

      <div>
        {homeOnly ? (
          <Link to="/" className="btn btn-outline-light">
            <i className="bi bi-house-door me-1"></i>
            Home
          </Link>
        ) : (

          currentUser ? (
            <>
              <Link to={dashboardRoute} className="btn btn-outline-light me-2">
                <i className="bi bi-speedometer2 me-1"></i>
                Dashboard
              </Link>

              <button type="button" className="btn btn-primary" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-1"></i>
                Logout
              </button>
            </>
          ) : (
            <>

              <Link to="/login" className="btn btn-outline-light me-2">
                <i className="bi bi-box-arrow-in-right me-1"></i>
                Login
              </Link>

              <Link to="/signup" className="btn btn-primary">
                <i className="bi bi-person-plus me-1"></i>
                Signup
              </Link>

            </>
          )
        )}

      </div>

    </nav>

  );
}

export default Navbar;