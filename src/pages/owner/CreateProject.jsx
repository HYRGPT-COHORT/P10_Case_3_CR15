import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import DashboardLayout from "../../components/DashboardLayout";
import { createProject } from "../../services/projectService";
import { getCurrentUser } from "../../services/userService";

const PROJECT_NAME_REGEX = /^[A-Za-z0-9\s\-\/|.]+$/;

const validateForm = (values) => {
  const errors = {};

  if (!values.projectName.trim()) {
    errors.projectName = "Project name is required.";
  } else if (values.projectName.trim().length > 150) {
    errors.projectName = "Project name must be 150 characters or less.";
  } else if (!PROJECT_NAME_REGEX.test(values.projectName.trim())) {
    errors.projectName = "Only letters, numbers and -, /, |, . are allowed.";
  }

  if (!values.projectOwner) {
    errors.projectOwner = "Project owner is required.";
  }

  if (!values.startDate) {
    errors.startDate = "Start date is required.";
  }

  if (!values.endDate) {
    errors.endDate = "End date is required.";
  }

  if (values.startDate && values.endDate && new Date(values.endDate) < new Date(values.startDate)) {
    errors.endDate = "End date cannot be earlier than start date.";
  }

  return errors;
};

function CreateProject() {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const values = {
      projectName: formRef.current?.projectName?.value || "",
      projectOwner: String(currentUser?.userId || ""),
      startDate: formRef.current?.startDate?.value || "",
      endDate: formRef.current?.endDate?.value || "",
    };
    setErrors(validateForm(values));
  }, [currentUser?.userId]);

  const revalidateForm = () => {
    const values = {
      projectName: formRef.current?.projectName?.value || "",
      projectOwner: formRef.current?.projectOwner?.value || "",
      startDate: formRef.current?.startDate?.value || "",
      endDate: formRef.current?.endDate?.value || "",
    };

    const validationErrors = validateForm(values);
    setErrors(validationErrors);

    return { values, validationErrors };
  };

  const handleFieldInteraction = (event) => {
    const fieldName = event.target?.name;
    if (!fieldName) {
      return;
    }
    setTouched((previous) => ({ ...previous, [fieldName]: true }));
    revalidateForm();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");

    const { values, validationErrors } = revalidateForm();
    setTouched({
      projectName: true,
      projectOwner: true,
      startDate: true,
      endDate: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (!currentUser?.userId) {
      setServerError("Please login to create project.");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await createProject({
        projectName: values.projectName.trim(),
        projectOwner: Number(values.projectOwner),
        startDate: values.startDate,
        endDate: values.endDate,
      });
      toast.success(response.message || "Project created");
      navigate("/owner");
    } catch (error) {
      setServerError(error.message || "Unable to create project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    formRef.current?.reset();
    setErrors({});
    setTouched({});
    setServerError("");
  };

  const showFieldError = (fieldName) => touched[fieldName] && errors[fieldName];

  return (
    <DashboardLayout>
      <div className="card dashboard-card form-card mx-auto">
        <div className="card-body p-4">
          <h3 className="page-title mb-3">Create Project</h3>

          {serverError && <div className="alert alert-danger">{serverError}</div>}

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            onInput={revalidateForm}
            onBlur={handleFieldInteraction}
            onChange={handleFieldInteraction}
          >
            <label className="form-label required">Project Name</label>
            <input
              name="projectName"
              className={`form-control mb-1 ${showFieldError("projectName") ? "is-invalid" : ""}`}
              maxLength={150}
            />
            {showFieldError("projectName") && <div className="invalid-feedback d-block mb-3">{errors.projectName}</div>}

            <label className="form-label required">Project Owner</label>
            <input name="projectOwnerDisplay" className="form-control mb-1" value={currentUser?.name || ""} readOnly />
            <input type="hidden" name="projectOwner" value={currentUser?.userId || ""} />
            {showFieldError("projectOwner") && <div className="invalid-feedback d-block mb-3">{errors.projectOwner}</div>}

            <label className="form-label required">Start Date</label>
            <input
              name="startDate"
              type="date"
              className={`form-control mb-1 ${showFieldError("startDate") ? "is-invalid" : ""}`}
            />
            {showFieldError("startDate") && <div className="invalid-feedback d-block mb-3">{errors.startDate}</div>}

            <label className="form-label required">End Date</label>
            <input
              name="endDate"
              type="date"
              className={`form-control mb-1 ${showFieldError("endDate") ? "is-invalid" : ""}`}
            />
            {showFieldError("endDate") && <div className="invalid-feedback d-block">{errors.endDate}</div>}

            <div className="d-flex gap-2 mt-4">
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Project"}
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

export default CreateProject;