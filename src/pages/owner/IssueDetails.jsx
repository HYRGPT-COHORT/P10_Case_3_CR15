import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal";
import DashboardLayout from "../../components/DashboardLayout";
import { deleteIssue, getIssueById } from "../../services/issueService";
import { getProjectById } from "../../services/projectService";
import { getAllUsers } from "../../services/userService";

function IssueDetails() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [projectName, setProjectName] = useState("");
  const [assigneeName, setAssigneeName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const loadIssue = async () => {
      try {
        setLoading(true);
        const data = await getIssueById(issueId);
        setIssue(data);

        const [project, users] = await Promise.all([
          getProjectById(data.projectId),
          getAllUsers(),
        ]);

        setProjectName(project?.projectName || data.projectId);
        const assignee = users.find((user) => user.userId === data.assigneeUserId);
        setAssigneeName(assignee?.name || data.assigneeUserId);
      } catch (requestError) {
        setError(requestError.message || "Unable to load issue");
      } finally {
        setLoading(false);
      }
    };

    loadIssue();
  }, [issueId]);

  const handleDeleteIssue = async () => {
    try {
      await deleteIssue(issue.id);
      setShowConfirm(false);
      navigate("/owner");
    } catch (requestError) {
      setError(requestError.message || "Unable to delete issue");
      setShowConfirm(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="card dashboard-card">
        <div className="card-body p-4">
          <h3 className="page-title mb-3">Issue Details</h3>

          {loading && <div className="alert alert-info">Loading issue...</div>}
          {error && <div className="alert alert-danger">{error}</div>}

          {issue && (
            <div className="details-grid">
              <div><strong>ID:</strong> #{issue.id}</div>
              <div><strong>Project:</strong> {projectName || issue.projectId}</div>
              <div><strong>Summary:</strong> {issue.summary}</div>
              <div><strong>Description:</strong> {issue.description || "-"}</div>
              <div><strong>Status:</strong> {issue.status}</div>
              <div><strong>Priority:</strong> {issue.priority}</div>
              <div><strong>Type:</strong> {issue.type}</div>
              <div><strong>Assignee:</strong> {assigneeName || issue.assigneeUserId}</div>
              <div><strong>Sprint:</strong> {issue.sprint || "-"}</div>
              <div><strong>Story Point:</strong> {issue.storyPoint ?? 0}</div>
              <div><strong>Tags:</strong> {issue.tags || "-"}</div>
            </div>
          )}

          {issue && (
            <div className="d-flex gap-2 mt-3">
              <Link to={`/edit-issue/${issue.id}`} className="btn btn-primary">
                Edit Issue
              </Link>
              <button type="button" className="btn btn-outline-danger" onClick={() => setShowConfirm(true)}>
                <i className="bi bi-trash3 me-1"></i>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        show={showConfirm}
        title="Delete Issue"
        message={`Delete issue "${issue?.summary || ""}"?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteIssue}
        onCancel={() => setShowConfirm(false)}
      />
    </DashboardLayout>
  );
}

export default IssueDetails;