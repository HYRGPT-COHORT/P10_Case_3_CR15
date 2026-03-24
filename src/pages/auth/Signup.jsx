import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { signupUser, uploadAvatar } from "../../services/userService";

function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
  });

  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState("");

  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState("");

  const fileRef = useRef();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/;

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    validateField(name, value);
    checkMandatory(nextForm);
  };

  const checkMandatory = (data) => {
    for (const key in data) {
      if (!data[key]) {
        setFormMessage("⚠ Fill all mandatory fields");
        return;
      }
    }

    setFormMessage("");
  };

  const validateField = (name, value) => {
    const nextErrors = { ...errors };

    if (name === "name") {
      if (!value) {
        nextErrors.name = "Required";
      } else if (/^\d/.test(value)) {
        nextErrors.name = "Cannot start with number";
      } else {
        delete nextErrors.name;
      }
    }

    if (name === "email") {
      if (!value) {
        nextErrors.email = "Required";
      } else if (!emailRegex.test(value)) {
        nextErrors.email = "Invalid email";
      } else {
        delete nextErrors.email;
      }
    }

    if (name === "password") {
      if (!value) {
        nextErrors.password = "Required";
      } else if (value.length < 6) {
        nextErrors.password = "Min 6 chars";
      } else {
        delete nextErrors.password;
      }
    }

    if (name === "role") {
      if (!value) {
        nextErrors.role = "Required";
      } else {
        delete nextErrors.role;
      }
    }

    setErrors(nextErrors);
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      if (!file.type.startsWith("image/")) {
        setFormMessage("⚠ Please select a valid image file for avatar");
        if (fileRef.current) {
          fileRef.current.value = "";
        }
        return;
      }

      setFormMessage("");
      setAvatar(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const removeAvatar = () => {
    setAvatar(null);
    setPreview("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (!form.name) {
      nextErrors.name = "Required";
    } else if (/^\d/.test(form.name)) {
      nextErrors.name = "Cannot start with number";
    }

    if (!form.email) {
      nextErrors.email = "Required";
    } else if (!emailRegex.test(form.email)) {
      nextErrors.email = "Invalid email";
    }

    if (!form.password) {
      nextErrors.password = "Required";
    } else if (form.password.length < 6) {
      nextErrors.password = "Min 6 chars";
    }

    if (!form.role) {
      nextErrors.role = "Required";
    }

    setErrors(nextErrors);
    checkMandatory(form);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const mappedRole = form.role === "PROJECT_OWNER" ? "PROJECTOWNER" : "ASSIGNEE";

    try {
      setIsSubmitting(true);
      setFormMessage("");

      let uploadedProfilePath = "";
      if (avatar) {
        const uploadResponse = await uploadAvatar(avatar);
        if (!uploadResponse?.path) {
          setFormMessage("⚠ Avatar upload failed. Please try again.");
          return;
        }
        uploadedProfilePath = uploadResponse.path;
      }

      const response = await signupUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: mappedRole,
        ...(uploadedProfilePath ? { profile: uploadedProfilePath } : {}),
      });

      const successMessage = response.message || "Registered successfully. Please login.";
      navigate("/login", { state: { signupSuccessMessage: successMessage } });
    } catch (error) {
      setFormMessage(error.message || "Unable to signup");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar homeOnly />
      <div className="auth-page">
        <div className="auth-card card shadow-sm">
          <div className="card-body p-4">
            <h3 className="text-center mb-3">Create Account</h3>

          {formMessage && (
            <div
              className="alert alert-danger text-center"
              style={{
                padding: "5px",
                width: "80%",
                margin: "0 auto 10px auto",
              }}
            >
              {formMessage}
            </div>
          )}

            <form onSubmit={handleSubmit}>
            <label className="form-label required">Name</label>
            <input
              name="name"
              className={"form-control " + (errors.name ? "is-invalid" : "")}
              value={form.name}
              onChange={handleChange}
            />
            <div className="invalid-feedback">{errors.name}</div>

            <div className="row mt-3">
              <div className="col-md-6">
                <label className="form-label required">Email</label>
                <input
                  name="email"
                  type="email"
                  className={"form-control " + (errors.email ? "is-invalid" : "")}
                  value={form.email}
                  onChange={handleChange}
                />
                <div className="invalid-feedback">{errors.email}</div>
              </div>

              <div className="col-md-6">
                <label className="form-label required">Password</label>
                <input
                  name="password"
                  type="password"
                  className={"form-control " + (errors.password ? "is-invalid" : "")}
                  value={form.password}
                  onChange={handleChange}
                />
                <div className="invalid-feedback">{errors.password}</div>
              </div>
            </div>

            <label className="form-label mt-3 required">Role</label>
            <select
              name="role"
              className={"form-control " + (errors.role ? "is-invalid" : "")}
              value={form.role}
              onChange={handleChange}
            >
              <option value="">Select role</option>
              <option value="PROJECT_OWNER">Project Owner</option>
              <option value="ASSIGNEE">Assignee</option>
            </select>
            <div className="invalid-feedback">{errors.role}</div>

            <label className="form-label mt-3">Avatar (optional)</label>
            <input type="file" className="form-control" onChange={handleFileChange} ref={fileRef} />

            <div className="text-center mt-3">
              {preview ? (
                <div style={{ position: "relative", display: "inline-block" }}>
                  <img
                    src={preview}
                    width="80"
                    height="80"
                    style={{ borderRadius: "50%", objectFit: "cover" }}
                  />

                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{
                      position: "absolute",
                      top: "-5px",
                      right: "-5px",
                      borderRadius: "50%",
                    }}
                    onClick={removeAvatar}
                  >
                    ×
                  </button>
                </div>
              ) : (
                <i className="bi bi-person-circle" style={{ fontSize: "60px" }}></i>
              )}
            </div>

              <button type="submit" className="btn btn-success w-100 mt-4" disabled={isSubmitting}>
                {isSubmitting ? "Creating account..." : "Signup"}
              </button>
            </form>

            <p className="text-center mt-3 mb-0">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Signup;