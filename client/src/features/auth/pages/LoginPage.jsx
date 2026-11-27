
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CarFront,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import authService from "../../../services/authService";

export default function LoginPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleLogin = async () => {
    setError("");

    try {
      setLoading(true);
      await authService.loginWithGoogle();
      navigate("/booking", { replace: true });
    } catch (err) {
      console.error("Google sign-in error:", err);

      const code = err.code;

      if (code === "auth/popup-closed-by-user") {
        setError("Sign-in was cancelled. Please try again.");
      } else if (code === "auth/unauthorized-domain") {
        setError("This domain is not authorized in Firebase.");
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to sign in with Google. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#f7f8fa]">
      {/* FULL-WIDTH LOGIN LAYOUT */}
      <div className="grid min-h-screen w-full lg:grid-cols-2">

        {/* LEFT BRAND PANEL */}
        <section className="relative hidden overflow-hidden bg-[#101827] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

          <Link to="/" className="relative z-10 text-2xl font-bold tracking-tight">
            SmartPark<span className="text-blue-400">.</span>
          </Link>

          <div className="relative z-10 max-w-lg">
            <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
              <CarFront size={34} className="text-blue-400" />
            </div>

            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Welcome to SmartPark
            </p>

            <h1 className="text-5xl font-semibold leading-tight tracking-tight xl:text-6xl">
              Your parking.
              <br />
              Your time.
              <br />
              <span className="text-blue-400">Your control.</span>
            </h1>

            <p className="mt-6 max-w-md text-lg leading-8 text-gray-300">
              Find your space, reserve it in advance and enjoy a smoother
              parking experience with SmartPark.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 text-sm text-gray-400">
            <ShieldCheck size={18} className="text-blue-400" />
            Secure Google account access
          </div>
        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="flex items-center justify-center bg-[#f7f8fa] px-6 py-12 sm:px-10">
          <div className="w-full max-w-md">

            <Link
              to="/"
              className="mb-12 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600"
            >
              <ArrowLeft size={16} />
              Back to home
            </Link>

            <div className="mb-9 lg:hidden">
              <Link to="/" className="text-2xl font-bold tracking-tight text-[#101827]">
                SmartPark<span className="text-blue-600">.</span>
              </Link>
            </div>

            <div className="mb-10">
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-600">
                Account access
              </p>

              <h2 className="text-4xl font-semibold tracking-tight text-[#101827]">
                Welcome back.
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Sign in or create your SmartPark account using Google.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-6 py-4 text-sm font-semibold text-[#101827] shadow-sm transition hover:border-blue-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <svg
                  viewBox="0 0 48 48"
                  className="h-5 w-5 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.03 46.98 31.84 46.98 24.55Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59A14.5 14.5 0 0 1 9.75 24c0-1.59.27-3.13.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                  />
                </svg>
              )}

              {loading ? "Connecting to Google..." : "Continue with Google"}

              {!loading && <ArrowRight size={18} />}
            </button>

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-400">SECURE SIGN-IN</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck size={20} className="mt-0.5 shrink-0 text-blue-600" />
                <p className="text-xs leading-6 text-gray-600">
                  Your Google account provides your verified email address.
                  Use the same account to manage your parking reservations
                  and receive booking confirmations.
                </p>
              </div>
            </div>

            <p className="mt-10 text-center text-xs text-gray-400">
              By continuing, you agree to SmartPark's terms and privacy policy.
            </p>

            <p className="mt-8 text-center text-xs text-gray-400">
              © 2026 SmartPark. All rights reserved.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
