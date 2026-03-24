import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../../components/Navbar";
import { loginUser, persistCurrentUser } from "../../services/userService";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "",
  });

  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const signupSuccessMessage = location.state?.signupSuccessMessage;
    if (!signupSuccessMessage) {
      return;
    }

    toast.success(signupSuccessMessage);
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.pathname, location.state, navigate]);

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

    if (name === "email") {
      if (!value) {
        nextErrors.email = "Required";
      } else if (!emailRegex.test(value)) {
        nextErrors.email = "Invalid Email";
      } else {
        delete nextErrors.email;
      }
    }

    if (name === "password") {
      if (!value) {
        nextErrors.password = "Required";
      } else if (value.length < 6) {
        nextErrors.password = "Min 6 characters";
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

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};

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

      const response = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });

      if (response.role !== mappedRole) {
        setFormMessage("⚠ Selected role does not match your account role");
        return;
      }

      persistCurrentUser(response);
      toast.success(response.message || "Login successful");

      if (response.role === "PROJECTOWNER") {
        navigate("/owner", { replace: true });
      } else {
        navigate("/assignee", { replace: true });
      }
    } catch (error) {
      setFormMessage(error.message || "Unable to login");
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
            <h3 className="text-center mb-3">Login</h3>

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
            <label className="form-label required">Email</label>
            <input
              name="email"
              type="email"
              className={"form-control " + (errors.email ? "is-invalid" : "")}
              value={form.email}
              onChange={handleChange}
            />
            <div className="invalid-feedback">{errors.email}</div>

            <label className="form-label mt-3 required">Password</label>
            <input
              name="password"
              type="password"
              className={"form-control " + (errors.password ? "is-invalid" : "")}
              value={form.password}
              onChange={handleChange}
            />
            <div className="invalid-feedback">{errors.password}</div>

            <label className="form-label mt-3 required">Role</label>
            <select
              name="role"
              className={"form-control " + (errors.role ? "is-invalid" : "")}
              value={form.role}
              onChange={handleChange}
            >
              <option value="">Select Role</option>
              <option value="PROJECT_OWNER">Project Owner</option>
              <option value="ASSIGNEE">Assignee</option>
            </select>
            <div className="invalid-feedback">{errors.role}</div>

              <button type="submit" className="btn btn-primary w-100 mt-4" disabled={isSubmitting}>
                {isSubmitting ? "Signing in..." : "Login"}
              </button>
            </form>

            <p className="text-center mt-3 mb-0">
              New here? <Link to="/signup">Create Account</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;