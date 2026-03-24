import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import IssueBoard from "../../components/IssueBoard";
import { getIssuesByOwnerId, updateIssue } from "../../services/issueService";
import { getProjectsByOwnerId } from "../../services/projectService";
import { getAllUsers, getAvatarUrl, getCurrentUser } from "../../services/userService";

const toUpperSafe = (value) => String(value || "").toUpperCase();

const testRegexMatch = (needle, issue) => {
  if (!needle) {
    return true;
  }

  const haystack = `${issue.summary || ""} ${issue.description || ""}`;

  try {
    const regex = new RegExp(needle, "i");
    return regex.test(haystack);
  } catch {
    return haystack.toLowerCase().includes(needle.toLowerCase());
  }
};

function OwnerDashboard() {
  const currentUser = getCurrentUser();
  const [projects, setProjects] = useState([]);
  const [issues, setIssues] = useState([]);
  const [usersById, setUsersById] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedAssigneeId, setSelectedAssigneeId] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");
  const [updatingIssueId, setUpdatingIssueId] = useState(null);

  const loadData = useCallback(async () => {
    if (!currentUser?.userId) {
      setError("Please login to continue");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [projectData, issueData, users] = await Promise.all([
        getProjectsByOwnerId(currentUser.userId),
        getIssuesByOwnerId(currentUser.userId),
        getAllUsers(),
      ]);

      const userMap = users.reduce((acc, user) => {
        acc[user.userId] = {
          name: user.name,
          role: user.role,
          avatar: getAvatarUrl(user.profile),
        };
        return acc;
      }, {});

      setProjects(projectData);
      setIssues(issueData);
      setUsersById(userMap);
      setError("");
    } catch (requestError) {
      setProjects([]);
      setIssues([]);
      setUsersById({});
      setError(requestError.message || "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [currentUser?.userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const projectsById = projects.reduce((acc, project) => {
    acc[project.id] = project.projectName;
    return acc;
  }, {});

  const assigneeOptions = useMemo(
    () =>
      Object.entries(usersById)
        .filter(([, value]) => value.role === "ASSIGNEE")
        .map(([id, value]) => ({ id, name: value.name })),
    [usersById]
  );

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      if (selectedProjectId && Number(selectedProjectId) !== issue.projectId) {
        return false;
      }

      if (selectedAssigneeId && Number(selectedAssigneeId) !== issue.assigneeUserId) {
        return false;
      }

      if (selectedPriority && toUpperSafe(issue.priority) !== selectedPriority) {
        return false;
      }

      return testRegexMatch(searchText.trim(), issue);
    });
  }, [issues, selectedProjectId, selectedAssigneeId, selectedPriority, searchText]);

  const selectedProject = projects.find((project) => String(project.id) === String(selectedProjectId));

  const formatDate = (value) => {
    if (!value) return "";
    try {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return value;
      return d.toLocaleDateString();
    } catch {
      return value;
    }
  };

  const handleStatusChange = async (issue, status) => {
    try {
      setUpdatingIssueId(issue.id);
      await updateIssue(issue.id, {
        projectId: issue.projectId,
        assigneeUserId: issue.assigneeUserId,
        summary: issue.summary,
        description: issue.description,
        status,
        priority: issue.priority,
        type: issue.type,
        sprint: issue.sprint,
        storyPoint: issue.storyPoint,
        tags: issue.tags,
      });
      setIssues((previous) =>
        previous.map((current) =>
          current.id === issue.id
            ? {
                ...current,
                status,
              }
            : current
        )
      );
      toast.success("Issue status updated");
    } catch (requestError) {
      setError(requestError.message || "Unable to update issue status");
    } finally {
      setUpdatingIssueId(null);
    }
  };

  return (
    <DashboardLayout showSearch searchValue={searchText} onSearchChange={setSearchText}>
      <div className="page-header-row">
        <h3 className="page-title mb-0">Project Dashboard</h3>
        <div className="d-flex gap-2">
          <Link className="btn btn-outline-primary" to="/create-project">
            +New Project
          </Link>
         
        </div>
      </div>

      {error && <div className="alert alert-warning">{error}</div>}
      {loading && <div className="alert alert-info">Loading dashboard...</div>}

      <div className="owner-dashboard-panel">
        <div className="owner-dashboard-heading d-flex justify-content-between align-items-center">
          <span>PROJECT DASHBOARD</span>
          {selectedProject ? (
            <div className="text-end">
              <small className="text-muted d-block">Start: {formatDate(selectedProject.startDate)}</small>
              <small className="text-muted d-block">End: {formatDate(selectedProject.endDate)}</small>
            </div>
          ) : null}
        </div>

        <div className="row g-3 align-items-end">
          <div className="col-md-6">
            <label className="form-label">Project Name</label>
            <select
              className="form-select"
              value={selectedProjectId}
              onChange={(event) => setSelectedProjectId(event.target.value)}
            >
              <option value="">All Projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.projectName}
                </option>
              ))}
            </select>
            
          </div>

          <div className="col-md-6">
            <label className="form-label">Project Owner Name</label>
            <input className="form-control" value={currentUser?.name || ""} readOnly />
          </div>

          <div className="col-md-6">
            <label className="form-label">Filter by Assignee</label>
            <select
              className="form-select"
              value={selectedAssigneeId}
              onChange={(event) => setSelectedAssigneeId(event.target.value)}
            >
              <option value="">All</option>
              {assigneeOptions.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label">Filter by Priority</label>
            <select
              className="form-select"
              value={selectedPriority}
              onChange={(event) => setSelectedPriority(event.target.value)}
            >
              <option value="">All</option>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
          </div>
        </div>

        {!loading && filteredIssues.length === 0 && (
          <div className="alert alert-secondary mt-3 mb-0">No issues match current filters.</div>
        )}
      </div>

      <IssueBoard
        issues={filteredIssues}
        updatingIssueId={updatingIssueId}
        onStatusChange={handleStatusChange}
        getIssueLink={(id) => `/issue/${id}`}
        assigneesById={usersById}
        projectNamesById={projectsById}
        showProject
      />
    </DashboardLayout>
  );
}

export default OwnerDashboard;