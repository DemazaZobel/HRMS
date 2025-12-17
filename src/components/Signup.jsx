import React, { useState } from "react";
import { useSignup } from "../api/auth";
import { useNavigate } from "react-router-dom";

const Signup = () => {
  const navigate = useNavigate();
  const signupMutation = useSignup();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [departmentId, setDepartmentId] = useState(""); // new
  const [position, setPosition] = useState(""); // new

  // field-specific errors
  const [errors, setErrors] = useState({
    username: "",
    email: "",
    password: "",
    department: "",
    position: "",
    general: "",
  });

  // Password policy
  const passwordRules = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*]/.test(password),
  };
  const isPasswordValid = Object.values(passwordRules).every(Boolean);

  const handleSignup = (e) => {
    e.preventDefault();
    setErrors({
      username: "",
      email: "",
      password: "",
      department: "",
      position: "",
      general: "",
    });

    if (!isPasswordValid) {
      setErrors((prev) => ({
        ...prev,
        password:
          "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.",
      }));
      return;
    }

    if (!departmentId || !position) {
      setErrors((prev) => ({
        ...prev,
        department: !departmentId ? "Department is required" : "",
        position: !position ? "Position is required" : "",
      }));
      return;
    }

    signupMutation.mutate(
      { username, email, password, department_id: departmentId, position },
      {
        onSuccess: () => navigate("/login"),
        onError: (err) => {
          if (err.response?.data?.errors) {
            const apiErrors = {};
            err.response.data.errors.forEach((e) => {
              apiErrors[e.field] = e.message;
            });
            setErrors((prev) => ({ ...prev, ...apiErrors }));
          } else if (err.response?.data?.message) {
            setErrors((prev) => ({ ...prev, general: err.response.data.message }));
          } else {
            setErrors((prev) => ({ ...prev, general: "Signup failed. Please try again!" }));
          }
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral_gray-50 ">
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md m-8">
        <h2 className="text-3xl font-bold text-deep_blue-200 mb-6 text-center">
          Create Account
        </h2>

        {errors.general && (
          <div className="text-red-500 text-sm text-center mb-2">{errors.general}</div>
        )}

        <form onSubmit={handleSignup} className="space-y-5 ">
          {/* Username */}
          <div>
            <label className="block text-gray-700 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              className="w-full px-4 py-2 border border-neutral_gray-100 rounded focus:outline-none focus:ring-2 focus:ring-primary_orange"
              required
            />
            {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2 border border-neutral_gray-100 rounded focus:outline-none focus:ring-2 focus:ring-primary_orange"
              required
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2 border border-neutral_gray-100 rounded focus:outline-none focus:ring-2 focus:ring-primary_orange"
              required
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            <ul className="text-gray-500 text-sm mt-2 space-y-1">
              <li className={passwordRules.length ? "text-green-500" : ""}>Minimum 8 characters</li>
              <li className={passwordRules.uppercase ? "text-green-500" : ""}>One uppercase letter</li>
              <li className={passwordRules.lowercase ? "text-green-500" : ""}>One lowercase letter</li>
              <li className={passwordRules.number ? "text-green-500" : ""}>One number</li>
              <li className={passwordRules.special ? "text-green-500" : ""}>
                One special character (!@#$%^&*)
              </li>
            </ul>
          </div>

          {/* Department */}
          <div>
            <label className="block text-gray-700 mb-1">Department</label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full px-4 py-2 border border-neutral_gray-100 rounded focus:outline-none focus:ring-2 focus:ring-primary_orange"
              required
            >
              <option value="">Select Department</option>
              <option value="1">HR</option>
              <option value="2">Engineering</option>
              <option value="3">Finance</option>
            </select>
            {errors.department && <p className="text-red-500 text-sm mt-1">{errors.department}</p>}
          </div>

          {/* Position */}
          <div>
            <label className="block text-gray-700 mb-1">Position</label>
            <input
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="Position"
              className="w-full px-4 py-2 border border-neutral_gray-100 rounded focus:outline-none focus:ring-2 focus:ring-primary_orange"
              required
            />
            {errors.position && <p className="text-red-500 text-sm mt-1">{errors.position}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-primary_orange/80 text-white py-2 rounded hover:bg-primary_orange-200 transition"
          >
            Sign Up
          </button>
        </form>

        <p className="mt-4 text-center text-gray-600">
          Already have an account?{" "}
          <span className="text-primary_orange-100 cursor-pointer" onClick={() => navigate("/login")}>
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default Signup;
