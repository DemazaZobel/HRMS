import React, { useState } from "react";
import { useLogin } from "../api/auth";
import { Link, useNavigate } from "react-router-dom";
import {jwtDecode} from "jwt-decode";
//6LdaJh4sAAAAAGxc_HncIUaL70616FEGeuF_DCSw
import ReCAPTCHA from "react-google-recaptcha";
const Login = () => {
  const navigate = useNavigate();
  const loginMutation = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // <-- error state
  const [recaptchaValue, setRecaptchaValue] = useState(null); 

  const handleLogin = (e) => {
    e.preventDefault();
    setError(""); // reset previous errors

 

  loginMutation.mutate(
    { email, password },
    {
      onSuccess: (data) => {
        localStorage.setItem("token", data.token);

        // Decode token to get roles
        const decoded = jwtDecode(data.token);
        const roles = decoded.roles;
        console.log("User roles:", roles);
        console.log("Decoded token:", decoded);

        // Redirect based on role
        if (roles.includes("Admin")) navigate("/admin");
        else if (roles.includes("Manager")) navigate("/manager-dashboard");
        else if (roles.includes("Employee")) navigate("/employee-profile");
        else navigate("/"); // fallback to public home
      },
      onError: (err) => {
        if (err.response?.data?.message) setError(err.response.data.message);
        else setError("Invalid login. Please try again.");
      },
    }
  );

  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral_gray-50">
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-deep_blue-200 mb-6 text-center">Login</h2>

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Display error if any */}
          {error && (
            <div className="text-red-500 text-sm text-center mb-2">{error}</div>
          )}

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
          </div>
          <ReCAPTCHA
            sitekey="6LdaJh4sAAAAAGxc_HncIUaL70616FEGeuF_DCSw"
            onChange={(value) => {
              setRecaptchaValue(value);
              if(value){console.log("value added!")}else{console.log("no value added!")}
            }}
          />

          {/* Submit */}
          <button
            type="submit"
            disabled={!recaptchaValue}
            className="w-full bg-primary_orange/80 text-white py-2 rounded hover:bg-primary_orange-200 transition"
          >
            Login
          </button>
        </form>

        {/* Signup redirect */}
        <p className="mt-4 text-center text-gray-600">
          Don't have an account?{" "}
          <span className="text-primary_orange-100 cursor-pointer">
            <Link to="/signup">Sign up</Link>
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;
