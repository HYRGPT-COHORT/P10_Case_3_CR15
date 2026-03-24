import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import { getIssueById, updateIssue } from "../../services/issueService";
import { getProjectById } from "../../services/projectService";

function AssigneeIssueDetails() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [projectName, setProjectName] = useState("");
  const [status, setStatus] = useState("TODO");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadIssue = async () => {
      try {
        const data = await getIssueById(issueId);
        setIssue(data);
        setStatus(data.status || "TODO");

        const project = await getProjectById(data.projectId);
        setProjectName(project?.projectName || data.projectId);
      } catch (error) {
        toast.error(error.message || "Unable to load issue");
      }
    };

    loadIssue();
  }, [issueId]);

  const handleSave = async () => {
    if (!issue) {
      return;
    }

    try {
      setSaving(true);
      await updateIssue(issueId, {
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
      toast.success("Issue updated");
      navigate("/assignee");
    } catch (error) {
      toast.error(error.message || "Unable to update issue");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="card dashboard-card form-card mx-auto">
        <div className="card-body p-4">
          <h3 className="page-title mb-3">Issue Details</h3>

          {!issue && <div className="alert alert-info">Loading...</div>}

          {issue && (
            <>
              <p className="mb-2"><strong>Summary:</strong> {issue.summary}</p>
              <p className="mb-2"><strong>Project:</strong> {projectName || issue.projectId}</p>
              <p className="mb-2"><strong>Description:</strong> {issue.description || "-"}</p>
              <p className="mb-3"><strong>Priority:</strong> {issue.priority}</p>

              <label className="form-label">Update Status</label>
              <select className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="TODO">TODO</option>
                <option value="DEVELOPMENT">DEVELOPMENT</option>
                <option value="TESTING">TESTING</option>
                <option value="DONE">DONE</option>
              </select>

              <button type="button" className="btn btn-success mt-3" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Updates"}
              </button>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AssigneeIssueDetails;