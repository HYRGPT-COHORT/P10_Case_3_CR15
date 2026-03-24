import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import { getIssueById, updateIssue } from "../../services/issueService";
import { getAllProjects } from "../../services/projectService";
import { getAllUsers } from "../../services/userService";

const INITIAL_ERRORS = {
  summary: "",
  projectId: "",
  type: "",
  priority: "",
  description: "",
  assigneeUserId: "",
  sprint: "",
  status: "",
  tags: "",
  storyPoint: "",
};

const validateField = (name, value) => {
  switch (name) {
    case "summary": {
      const trimmed = String(value || "").trim();
      if (!trimmed) {
        return "Summary is required.";
      }
      if (trimmed.length < 5 || trimmed.length > 100) {
        return "Summary must be between 5 and 100 characters.";
      }
      return "";
    }
    case "projectId":
      return value ? "" : "Project is required.";
    case "type":
      return value ? "" : "Type is required.";
    case "priority":
      return value ? "" : "Priority is required.";
    case "description": {
      const trimmed = String(value || "").trim();
      if (!trimmed) {
        return "Description is required.";
      }
      if (trimmed.length < 10 || trimmed.length > 500) {
        return "Description must be between 10 and 500 characters.";
      }
      return "";
    }
    case "assigneeUserId":
      return value ? "" : "Assignee is required.";
    case "sprint":
      return /^[1-9]\d*$/.test(String(value || "")) ? "" : "Sprint must be a positive integer.";
    case "status":
      return value ? "" : "Status is required.";
    case "tags": {
      const raw = String(value || "").trim();
      if (!raw) {
        return "";
      }
      const tags = raw.split(",").map((tag) => tag.trim()).filter(Boolean);
      if (tags.some((tag) => typeof tag !== "string" || !tag.length)) {
        return "Each tag must be a non-empty string.";
      }
      return "";
    }
    case "storyPoint":
      return /^[1-9]\d*$/.test(String(value || "")) ? "" : "Story point must be a positive integer.";
    default:
      return "";
  }
};

const validateForm = (form) => {
  if (!form) {
    return INITIAL_ERRORS;
  }

  return {
    summary: validateField("summary", form.summary),
    projectId: validateField("projectId", form.projectId),
    type: validateField("type", form.type),
    priority: validateField("priority", form.priority),
    description: validateField("description", form.description),
    assigneeUserId: validateField("assigneeUserId", form.assigneeUserId),
    sprint: validateField("sprint", form.sprint),
    status: validateField("status", form.status),
    tags: validateField("tags", form.tags),
    storyPoint: validateField("storyPoint", form.storyPoint),
  };
};

const hasNoErrors = (errors) => Object.values(errors).every((value) => !value);

function EditIssue() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [initialForm, setInitialForm] = useState(null);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [touched, setTouched] = useState({});
  const [projects, setProjects] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadIssue = async () => {
      try {
        const [data, projectData, users] = await Promise.all([
          getIssueById(issueId),
          getAllProjects(),
          getAllUsers(),
        ]);

        const loadedForm = {
          projectId: data.projectId,
          assigneeUserId: data.assigneeUserId,
          summary: data.summary || "",
          description: data.description || "",
          status: data.status || "TODO",
          priority: data.priority || "MEDIUM",
          type: data.type || "TASK",
          sprint: data.sprint || "",
          storyPoint: data.storyPoint ?? 0,
          tags: data.tags || "",
        };

        setForm(loadedForm);
        setInitialForm(loadedForm);
        setProjects(projectData);
        setAssignees(users.filter((user) => user.role === "ASSIGNEE"));
        setErrors(validateForm(loadedForm));
      } catch (error) {
        setServerError(error.message || "Unable to load issue.");
      }
    };

    loadIssue();
  }, [issueId]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => {
      const updatedForm = { ...previous, [name]: value };
      setErrors(validateForm(updatedForm));
      return updatedForm;
    });
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((previous) => ({ ...previous, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    setTouched({
      summary: true,
      projectId: true,
      type: true,
      priority: true,
      description: true,
      assigneeUserId: true,
      sprint: true,
      status: true,
      tags: true,
      storyPoint: true,
    });

    if (!hasNoErrors(nextErrors)) {
      return;
    }

    try {
      setServerError("");
      setIsSubmitting(true);
      await updateIssue(issueId, {
        ...form,
        projectId: Number(form.projectId),
        assigneeUserId: Number(form.assigneeUserId),
        storyPoint: Number(form.storyPoint || 0),
        summary: form.summary.trim(),
        description: form.description.trim(),
        sprint: form.sprint.trim(),
        tags: form.tags.trim(),
      });
      toast.success("Issue updated");
      navigate(`/issue/${issueId}`);
    } catch (error) {
      setServerError(error.message || "Unable to update issue.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    if (!initialForm) {
      return;
    }

    setForm(initialForm);
    setErrors(validateForm(initialForm));
    setTouched({});
    setServerError("");
  };

  const showFieldError = (name) => touched[name] && errors[name];

  return (
    <DashboardLayout>
      <div className="card dashboard-card form-card mx-auto">
        <div className="card-body p-4">
          <h3 className="page-title mb-3">Edit Issue</h3>

          {serverError && <div className="alert alert-danger">{serverError}</div>}

          {!form && <div className="alert alert-info">Loading...</div>}

          {form && (
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label required">Project</label>
                <select
                  name="projectId"
                  className={`form-select ${showFieldError("projectId") ? "is-invalid" : ""}`}
                  value={form.projectId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.projectName}
                    </option>
                  ))}
                </select>
                {showFieldError("projectId") && <div className="invalid-feedback d-block">{errors.projectId}</div>}
              </div>

              <div className="col-md-6">
                <label className="form-label required">Assignee</label>
                <select
                  name="assigneeUserId"
                  className={`form-select ${showFieldError("assigneeUserId") ? "is-invalid" : ""}`}
                  value={form.assigneeUserId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="">Select assignee</option>
                  {assignees.map((user) => (
                    <option key={user.userId} value={user.userId}>
                      {user.name}
                    </option>
                  ))}
                </select>
                {showFieldError("assigneeUserId") && (
                  <div className="invalid-feedback d-block">{errors.assigneeUserId}</div>
                )}
              </div>

              <div className="col-12">
                <label className="form-label required">Summary</label>
                <input
                  name="summary"
                  maxLength={100}
                  className={`form-control ${showFieldError("summary") ? "is-invalid" : ""}`}
                  value={form.summary}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {showFieldError("summary") && <div className="invalid-feedback d-block">{errors.summary}</div>}
              </div>

              <div className="col-12">
                <label className="form-label required">Description</label>
                <textarea
                  name="description"
                  className={`form-control ${showFieldError("description") ? "is-invalid" : ""}`}
                  rows="3"
                  maxLength={500}
                  value={form.description}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {showFieldError("description") && <div className="invalid-feedback d-block">{errors.description}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label required">Status</label>
                <select
                  name="status"
                  className={`form-select ${showFieldError("status") ? "is-invalid" : ""}`}
                  value={form.status}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="TODO">TODO</option>
                  <option value="DEVELOPMENT">DEVELOPMENT</option>
                  <option value="TESTING">TESTING</option>
                  <option value="DONE">DONE</option>
                </select>
                {showFieldError("status") && <div className="invalid-feedback d-block">{errors.status}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label required">Priority</label>
                <select
                  name="priority"
                  className={`form-select ${showFieldError("priority") ? "is-invalid" : ""}`}
                  value={form.priority}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
                {showFieldError("priority") && <div className="invalid-feedback d-block">{errors.priority}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label required">Type</label>
                <select
                  name="type"
                  className={`form-select ${showFieldError("type") ? "is-invalid" : ""}`}
                  value={form.type}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <option value="TASK">TASK</option>
                  <option value="BUG">BUG</option>
                  <option value="FEATURE">FEATURE</option>
                </select>
                {showFieldError("type") && <div className="invalid-feedback d-block">{errors.type}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label">Sprint</label>
                <input
                  name="sprint"
                  className={`form-control ${showFieldError("sprint") ? "is-invalid" : ""}`}
                  value={form.sprint}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {showFieldError("sprint") && <div className="invalid-feedback d-block">{errors.sprint}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label">Story Point</label>
                <input
                  name="storyPoint"
                  type="number"
                  min="1"
                  className={`form-control ${showFieldError("storyPoint") ? "is-invalid" : ""}`}
                  value={form.storyPoint}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {showFieldError("storyPoint") && <div className="invalid-feedback d-block">{errors.storyPoint}</div>}
              </div>

              <div className="col-md-4">
                <label className="form-label">Tags</label>
                <input
                  name="tags"
                  className={`form-control ${showFieldError("tags") ? "is-invalid" : ""}`}
                  value={form.tags}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {showFieldError("tags") && <div className="invalid-feedback d-block">{errors.tags}</div>}
              </div>

              <div className="col-12 d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting || !hasNoErrors(errors)}
                >
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </button>
                <button type="button" className="btn btn-outline-secondary" onClick={handleReset} disabled={isSubmitting}>
                  Reset
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default EditIssue;