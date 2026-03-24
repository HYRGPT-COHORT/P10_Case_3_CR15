import React from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getCurrentUser } from "../services/userService";

/*
  Home Page
*/

function Home() {

  const currentUser = getCurrentUser();
  const isAuthenticated =
    Boolean(currentUser?.userId) &&
    ["PROJECTOWNER", "ASSIGNEE"].includes(currentUser?.role);
  const dashboardRoute = currentUser?.role === "PROJECTOWNER" ? "/owner" : "/assignee";

  return (

    <div className="home-container">

      {/* Navbar */}
      <Navbar />


      {/* Hero section */}

      <div className="container text-center mt-5">

        <i className="bi bi-kanban display-1 text-primary"></i>

        <h1 className="display-4 fw-bold mt-3">
          Manage Projects & Issues Easily
        </h1>

        <p className="lead mt-3">
          Professional Issue Tracking System for Project Owners
          and Assignees. Track tasks, manage projects,
          and monitor progress efficiently.
        </p>

        <div className="mt-4">

          {isAuthenticated ? (
            <Link to={dashboardRoute} className="btn btn-primary btn-lg">
              <i className="bi bi-speedometer2 me-1"></i>
              Go to Dashboard
            </Link>
          ) : (
            <>

              <Link to="/login" className="btn btn-primary btn-lg me-3">
                <i className="bi bi-play-fill"></i>
                Get Started
              </Link>

              <Link to="/signup" className="btn btn-success btn-lg">
                <i className="bi bi-person-plus-fill"></i>
                Create Account
              </Link>

            </>
          )}

        </div>

      </div>


      {/* Features */}

      <div className="container mt-5">

        <div className="row text-center">

          <div className="col-md-4">
            <div className="card p-4 shadow">
              <i className="bi bi-folder-check display-5 text-primary"></i>
              <h5 className="mt-3">Project Management</h5>
              <p>Easy Creation and Management.</p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card p-4 shadow">
              <i className="bi bi-list-check display-5 text-success"></i>
              <h5 className="mt-3">Issue Tracking</h5>
              <p>Track issues with priority and status.</p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card p-4 shadow">
              <i className="bi bi-people-fill display-5 text-warning"></i>
              <h5 className="mt-3">Team Collaboration</h5>
              <p>Assign issues to team members.</p>
            </div>
          </div>

        </div>

      </div>


      {/* Footer */}
      <Footer />

    </div>

  );

}

export default Home;