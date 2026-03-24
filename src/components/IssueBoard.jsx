import React from "react";
import { Link } from "react-router-dom";

const COLUMN_CONFIG = [
  { key: "TODO", label: "TO DO", accentClass: "todo" },
  { key: "DEVELOPMENT", label: "DEVELOPMENT", accentClass: "development" },
  { key: "TESTING", label: "TESTING", accentClass: "testing" },
  { key: "DONE", label: "COMPLETED", accentClass: "completed" },
];

const STATUS_OPTIONS = [
  { value: "TODO", label: "TO DO" },
  { value: "DEVELOPMENT", label: "DEVELOPMENT" },
  { value: "TESTING", label: "TESTING" },
  { value: "DONE", label: "COMPLETED" },
];

const normalizeStatus = (status) => {
  const normalized = String(status || "").toUpperCase();

  if (["TO_DO", "TODO"].includes(normalized)) {
    return "TODO";
  }

  if (["IN_PROGRESS", "DEVELOPMENT"].includes(normalized)) {
    return "DEVELOPMENT";
  }

  if (["DONE", "COMPLETED"].includes(normalized)) {
    return "DONE";
  }

  if (normalized === "TESTING") {
    return "TESTING";
  }

  return "TODO";
};

const getPriorityClass = (priority) => {
  const normalized = String(priority || "").toUpperCase();

  if (normalized === "HIGH") {
    return "high";
  }

  if (normalized === "LOW") {
    return "low";
  }

  return "medium";
};

const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-GB");
};

function IssueBoard({
  issues,
  updatingIssueId,
  onStatusChange,
  getIssueLink,
  assigneesById,
  projectNamesById,
  showProject,
}) {
  const groupedIssues = COLUMN_CONFIG.reduce((acc, column) => {
    acc[column.key] = [];
    return acc;
  }, {});

  issues.forEach((issue) => {
    const normalized = normalizeStatus(issue.status);
    groupedIssues[normalized].push(issue);
  });

  return (
    <div className="kanban-grid">
      {COLUMN_CONFIG.map((column) => (
        <section key={column.key} className="kanban-column">
          <div className={`kanban-column-header ${column.accentClass}`}>
            <span>{column.label}</span>
            <span className="kanban-count">{groupedIssues[column.key].length}</span>
          </div>

          <div className="kanban-column-body">
            {groupedIssues[column.key].length === 0 && (
              <div className="kanban-empty">No issues</div>
            )}

            {groupedIssues[column.key].map((issue) => {
              const assignee = assigneesById?.[issue.assigneeUserId];
              const createdValue = issue.createdDate || issue.createdAt || issue.createdOn;

              return (
                <article className="issue-card" key={issue.id}>
                  <div className="issue-card-meta">
                    <span>Id: {issue.id}</span>
                    <span>{formatDate(createdValue)}</span>
                  </div>

                  <h6 className="issue-title">{issue.summary}</h6>
                  <p className="issue-description">{issue.description || "No description"}</p>

                  {showProject && (
                    <div className="issue-project">{projectNamesById?.[issue.projectId] || "-"}</div>
                  )}

                  <div className="issue-assignee-row">
                    <div className="issue-assignee-info">
                      <img
                        src={assignee?.avatar || "/default-avatar.svg"}
                        alt={assignee?.name || "Assignee"}
                        className="issue-assignee-avatar"
                      />
                      <span>{assignee?.name || issue.assigneeUserId}</span>
                    </div>
                    <span className={`priority-pill ${getPriorityClass(issue.priority)}`}>
                      {String(issue.priority || "MEDIUM").toUpperCase()}
                    </span>
                  </div>

                  <div className="issue-card-actions">
                    <select
                      className="form-select form-select-sm"
                      value={normalizeStatus(issue.status)}
                      onChange={(event) => onStatusChange(issue, event.target.value)}
                      disabled={updatingIssueId === issue.id}
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>

                    <Link className="btn btn-sm btn-outline-primary" to={getIssueLink(issue.id)}>
                      Open
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

export default IssueBoard;