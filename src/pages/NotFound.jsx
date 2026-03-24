import React from "react";
import { Link } from "react-router-dom";

/*
  Page not found
*/

function NotFound() {

  return (
    <div className="auth-page">
      <div className="card auth-card shadow-sm">
        <div className="card-body text-center p-4">

          <h2 className="mb-2">404 - Page Not Found</h2>
          <p className="text-muted mb-3">The page you requested does not exist.</p>

          <Link className="btn btn-primary" to="/">
            Go Home
          </Link>

        </div>
      </div>

    </div>
  );
}

export default NotFound;