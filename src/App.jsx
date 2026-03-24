import React from "react";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import Home from "./pages/Home";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import CreateProject from "./pages/owner/CreateProject";
import CreateIssue from "./pages/owner/CreateIssue";
import IssueDetails from "./pages/owner/IssueDetails";
import EditIssue from "./pages/owner/EditIssue";
import DeleteProject from "./pages/owner/DeleteProject";

import AssigneeDashboard from "./pages/assignee/AssigneeDashboard";
import AssigneeIssueDetails from "./pages/assignee/AssigneeIssueDetails";

import NotFound from "./pages/NotFound";
import { getCurrentUser } from "./services/userService";

/*
  Main Routing
*/

const getDashboardRouteForRole = (role) =>
  role === "PROJECTOWNER" ? "/owner" : "/assignee";

function ProtectedRoute({ allowedRoles, children }) {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getDashboardRouteForRole(currentUser.role)} replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const currentUser = getCurrentUser();

  if (currentUser) {
    return <Navigate to={getDashboardRouteForRole(currentUser.role)} replace />;
  }
  return children;
}

function App() {
  return (

    <BrowserRouter>

      <Routes>

        {/* Home */}
        <Route path="/" element={<Home />} />
          {/* Auth */}
        <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />

        {/* Owner */}
        <Route path="/owner" element={<ProtectedRoute allowedRoles={["PROJECTOWNER"]}><OwnerDashboard /></ProtectedRoute>} />
        <Route path="/create-project" element={<ProtectedRoute allowedRoles={["PROJECTOWNER"]}><CreateProject /></ProtectedRoute>} />
        <Route path="/delete-project" element={<ProtectedRoute allowedRoles={["PROJECTOWNER"]}><DeleteProject /></ProtectedRoute>} />
        <Route path="/create-issue" element={<ProtectedRoute allowedRoles={["PROJECTOWNER"]}><CreateIssue /></ProtectedRoute>} />
        <Route path="/issue/:issueId" element={<ProtectedRoute allowedRoles={["PROJECTOWNER"]}><IssueDetails /></ProtectedRoute>} />
        <Route path="/edit-issue/:issueId" element={<ProtectedRoute allowedRoles={["PROJECTOWNER"]}><EditIssue /></ProtectedRoute>} />

        {/* Assignee */}
        <Route path="/assignee" element={<ProtectedRoute allowedRoles={["ASSIGNEE"]}><AssigneeDashboard /></ProtectedRoute>} />
        <Route path="/assignee-issue/:issueId" element={<ProtectedRoute allowedRoles={["ASSIGNEE"]}><AssigneeIssueDetails /></ProtectedRoute>} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />

      </Routes>

      <ToastContainer position="top-right" autoClose={2400} />

    </BrowserRouter>

  );
}

export default App;