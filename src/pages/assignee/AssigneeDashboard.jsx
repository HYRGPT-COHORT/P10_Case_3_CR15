import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import IssueBoard from "../../components/IssueBoard";
import { getIssuesByAssigneeId, updateIssue } from "../../services/issueService";
import { getProjectById } from "../../services/projectService";
import { getAvatarUrl, getCurrentUser } from "../../services/userService";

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

function AssigneeDashboard() {
  const currentUser = getCurrentUser();
  const [issues, setIssues] = useState([]);
  const [projectNames, setProjectNames] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [updatingIssueId, setUpdatingIssueId] = useState(null);

  useEffect(() => {
    const loadIssues = async () => {
      if (!currentUser?.userId) {
        setError("Please login to continue");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getIssuesByAssigneeId(currentUser.userId);
        setIssues(data);

        const uniqueProjectIds = [...new Set(data.map((issue) => issue.projectId))];
        const projectEntries = await Promise.all(
          uniqueProjectIds.map(async (projectId) => {
            const project = await getProjectById(projectId);
            return [projectId, project.projectName];
          })
        );

        setProjectNames(Object.fromEntries(projectEntries));
      } catch (requestError) {
        setIssues([]);
        setProjectNames({});
        setError(requestError.message || "Unable to load issues");
      } finally {
        setLoading(false);
      }
    };

    loadIssues();
  }, [currentUser?.userId]);

  const filteredIssues = useMemo(
    () => issues.filter((issue) => testRegexMatch(searchText.trim(), issue)),
    [issues, searchText]
  );

  const assigneeMetaById = useMemo(
    () => ({
      [currentUser?.userId]: {
        name: currentUser?.name,
        avatar: getAvatarUrl(currentUser?.profile),
      },
    }),
    [currentUser?.name, currentUser?.profile, currentUser?.userId]
  );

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
    <DashboardLayout
      showSearch
      searchValue={searchText}
      onSearchChange={setSearchText}
      sidebarMeta={{ assignedIssueCount: issues.length }}
    >
      <h3 className="page-title mb-3">Assignee Dashboard</h3>

      {error && <div className="alert alert-warning">{error}</div>}
      {loading && <div className="alert alert-info">Loading issues...</div>}

      {!loading && filteredIssues.length === 0 ? (
        <div className="alert alert-secondary">No assigned issues found.</div>
      ) : (
        <IssueBoard
          issues={filteredIssues}
          updatingIssueId={updatingIssueId}
          onStatusChange={handleStatusChange}
          getIssueLink={(id) => `/assignee-issue/${id}`}
          assigneesById={assigneeMetaById}
          projectNamesById={projectNames}
          showProject
        />
      )}
    </DashboardLayout>
  );
}

export default AssigneeDashboard;