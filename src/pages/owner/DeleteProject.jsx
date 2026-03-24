import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import ConfirmModal from "../../components/ConfirmModal";
import DashboardLayout from "../../components/DashboardLayout";
import { deleteProject, getProjectsByOwnerId } from "../../services/projectService";
import { getCurrentUser } from "../../services/userService";

function DeleteProject() {
  const currentUser = getCurrentUser();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingProjectId, setDeletingProjectId] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);

  const loadProjects = async () => {
    if (!currentUser?.userId) {
      setError("Please login to continue");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const projectData = await getProjectsByOwnerId(currentUser.userId);
      setProjects(projectData);
      setError("");
    } catch (requestError) {
      setProjects([]);
      setError(requestError.message || "Unable to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [currentUser?.userId]);

  const handleDeleteProject = async () => {
    if (!projectToDelete) {
      return;
    }

    try {
      setDeletingProjectId(projectToDelete.id);
      await deleteProject(projectToDelete.id);
      toast.success("Project deleted successfully");
      setProjects((previous) => previous.filter((project) => project.id !== projectToDelete.id));
      setProjectToDelete(null);
    } catch (requestError) {
      setError(requestError.message || "Unable to delete project");
      setProjectToDelete(null);
    } finally {
      setDeletingProjectId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="card dashboard-card">
        <div className="card-body p-4">
          <h3 className="page-title mb-3">Delete Project</h3>

          {error && <div className="alert alert-warning">{error}</div>}
          {loading && <div className="alert alert-info">Loading projects...</div>}

          {!loading && projects.length === 0 && (
            <div className="alert alert-secondary mb-0">No projects available to delete.</div>
          )}

          {!loading && projects.length > 0 && (
            <div className="table-responsive">
              <table className="table table-striped align-middle mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Project Name</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project.id}>
                      <td>{project.id}</td>
                      <td>{project.projectName}</td>
                      <td>{project.startDate || "-"}</td>
                      <td>{project.endDate || "-"}</td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          disabled={deletingProjectId === project.id}
                          onClick={() => setProjectToDelete(project)}
                        >
                          {deletingProjectId === project.id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        show={Boolean(projectToDelete)}
        title="Delete Project"
        message="Do you want to delete the project? If any issues are associated with the project, they will also be deleted."
        confirmLabel="Yes"
        cancelLabel="No"
        onConfirm={handleDeleteProject}
        onCancel={() => setProjectToDelete(null)}
      />
    </DashboardLayout>
  );
}

export default DeleteProject;
