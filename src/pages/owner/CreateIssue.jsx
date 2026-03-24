import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import { createIssue } from "../../services/issueService";
import { getProjectsByOwnerId } from "../../services/projectService";
import { getCurrentUser, getAllUsers } from "../../services/userService";

const SUMMARY_REGEX = /^[A-Za-z0-9\s\-\/|.]+$/;

const INITIAL_FORM = {
  projectId: "",
  assigneeUserId: "",
  summary: "",
  description: "",
  priority: "",
  type: "",
  sprint: "",
  storyPoint: "",
  tags: "",
};

const isPrime = (value) => {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 2) {
    return false;
  }

  for (let i = 2; i <= Math.sqrt(num); i += 1) {
    if (num % i === 0) {
      return false;
    }
  }

  return true;
};

const validateField = (name, value, form) => {
  switch (name) {
    case "summary": {
      const trimmed = value.trim();
      if (!trimmed) {
        return "Summary is required.";
      }
      if (trimmed.length > 150) {
        return "Summary must be 150 characters or less.";
      }
      if (!SUMMARY_REGEX.test(trimmed)) {
        return "Only letters, numbers and -, /, |, . are allowed.";
      }
      return "";
    }
    case "type":
      return value ? "" : "Type is required.";
    case "projectId":
      return value ? "" : "Project is required.";
    case "description":
      return value.length <= 500 ? "" : "Description must be 500 characters or less.";
    case "priority":
      return value ? "" : "Priority is required.";
    case "assigneeUserId":
      return value ? "" : "Assignee is required.";
    case "tags":
      return value.length <= 100 ? "" : "Tags must be 100 characters or less.";
    case "storyPoint":
      if (!value) {
        return "Story point is required.";
      }
      return isPrime(value) ? "" : "Story point must be a prime number.";
    case "sprint":
      if (!value) {
        return "Sprint is required.";
      }
      return /^[1-9]\d*$/.test(value) ? "" : "Sprint must be a positive number (1,2,3...).";
    default:
      return "";
  }
};

const validateForm = (form) => {
  return {
    summary: validateField("summary", form.summary, form),
    type: validateField("type", form.type, form),
    projectId: validateField("projectId", form.projectId, form),
    description: validateField("description", form.description, form),
    priority: validateField("priority", form.priority, form),
    assigneeUserId: validateField("assigneeUserId", form.assigneeUserId, form),
    tags: validateField("tags", form.tags, form),
    storyPoint: validateField("storyPoint", form.storyPoint, form),
    sprint: validateField("sprint", form.sprint, form),
  };
};

const isFormValid = (errors) => Object.values(errors).every((value) => !value);

function CreateIssue() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const [projects, setProjects] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(validateForm(INITIAL_FORM));
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      if (!currentUser?.userId) {
        return;
      }

      try {
        const [projectData, users] = await Promise.all([
          getProjectsByOwnerId(currentUser.userId),
          getAllUsers(),
        ]);
        setProjects(projectData);
        setAssignees(users.filter((user) => user.role === "ASSIGNEE"));
      } catch (error) {
        setServerError(error.message || "Unable to load form data.");
      }
    };

    loadData();
  }, [currentUser?.userId]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => {
      const next = { ...previous, [name]: value };
      setErrors(validateForm(next));
      return next;
    });
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((previous) => ({ ...previous, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    setTouched({
      projectId: true,
      assigneeUserId: true,
      summary: true,
      description: true,
      priority: true,
      type: true,
      sprint: true,
      storyPoint: true,
      tags: true,
    });

    if (!isFormValid(nextErrors)) {
      return;
    }

    if (!currentUser?.userId) {
      setServerError("Please login to create an issue.");
      return;
    }

    try {
      setIsSubmitting(true);
      await createIssue({
        projectId: Number(form.projectId),
        assigneeUserId: Number(form.assigneeUserId),
        createdByUserId: Number(currentUser.userId),
        summary: form.summary.trim(),
        description: form.description.trim(),
        status: "TODO",
        priority: form.priority,
        type: form.type,
        sprint: Number(form.sprint),
        storyPoint: Number(form.storyPoint),
        tags: form.tags.trim(),
      });
      toast.success("Issue created successfully");
      navigate("/owner");
    } catch (error) {
      setServerError(error.message || "Unable to create issue.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors(validateForm(INITIAL_FORM));
    setTouched({});
    setServerError("");
  };

  const showFieldError = (name) => touched[name] && errors[name];

  return (
    <DashboardLayout>
      <div className="card dashboard-card form-card mx-auto">
        <div className="card-body p-4">
          <h3 className="page-title mb-3">Create Issue</h3>

          {serverError && <div className="alert alert-danger">{serverError}</div>}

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
                maxLength={150}
                className={`form-control ${showFieldError("summary") ? "is-invalid" : ""}`}
                value={form.summary}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {showFieldError("summary") && <div className="invalid-feedback d-block">{errors.summary}</div>}
            </div>

            <div className="col-12">
              <label className="form-label">Description</label>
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
              <label className="form-label required">Priority</label>
              <select
                name="priority"
                className={`form-select ${showFieldError("priority") ? "is-invalid" : ""}`}
                value={form.priority}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">Select priority</option>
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
                <option value="">Select type</option>
                <option value="TASK">TASK</option>
                <option value="BUG">BUG</option>
                <option value="FEATURE">FEATURE</option>
              </select>
              {showFieldError("type") && <div className="invalid-feedback d-block">{errors.type}</div>}
            </div>

            <div className="col-md-4">
              <label className="form-label required">Sprint</label>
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
              <label className="form-label required">Story Point</label>
              <input
                name="storyPoint"
                type="number"
                min="2"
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
                maxLength={100}
                className={`form-control ${showFieldError("tags") ? "is-invalid" : ""}`}
                value={form.tags}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {showFieldError("tags") && <div className="invalid-feedback d-block">{errors.tags}</div>}
            </div>

            <div className="col-12 d-flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Issue"}
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={handleReset} disabled={isSubmitting}>
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CreateIssue;