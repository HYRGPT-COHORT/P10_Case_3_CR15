import React from "react";
import Sidebar from "./Sidebar";

/*
  Layout for dashboard pages
  Header + Sidebar + Content
*/

function DashboardLayout({
  children,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search issue by summary or description",
  showSearch = false,
  sidebarMeta,
}) {
  return (
    <div className="app-shell">
      <div className="d-flex app-body">
        <div className="sidebar-wrap">
          <Sidebar meta={sidebarMeta} />
        </div>
        <main className="content-wrap w-100">
          <div className="dashboard-topbar">
            {showSearch ? (
              <input
                type="text"
                className="form-control dashboard-search-input"
                value={searchValue}
                onChange={(event) => onSearchChange?.(event.target.value)}
                placeholder={searchPlaceholder}
              />
            ) : (
              <div></div>
            )}
            <h5 className="dashboard-app-title mb-0">Issue Tracking System</h5>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;