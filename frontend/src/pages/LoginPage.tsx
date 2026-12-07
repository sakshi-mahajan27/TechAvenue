// Sign-in page using shared Zod validation, server field error mapping, and post-login redirect recovery.
import { useEffect } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheckCircle,
  faCircleExclamation,
  faRightToBracket,
} from "@fortawesome/free-solid-svg-icons";
import { loginSchema, type LoginInput } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  clearAuthError,
  loginUser,
  selectAuthError,
  selectAuthInitialized,
  selectAuthLoading,
  selectIsAuthenticated,
} from "../store/slices/authSlice";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";

interface LoginLocationState {
  from?: { pathname: string; search?: string };
  registeredEmail?: string;
  notice?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isInitialized = useAppSelector(selectAuthInitialized);
  const isLoading = useAppSelector(selectAuthLoading);
  const authError = useAppSelector(selectAuthError);

  // Return users to the protected route they originally tried to visit (e.g. /checkout)
  const state = (location.state as LoginLocationState | null) ?? null;
  const redirectTarget = state?.from
    ? `${state.from.pathname}${state.from.search ?? ""}`
    : "/";

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: state?.registeredEmail ?? "",
      password: "",
    },
  });

  // Clear stale authentication errors on mount and unmount
  useEffect(() => {
    dispatch(clearAuthError());
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  // Redirect already authenticated visitors directly to their destination
  if (isInitialized && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  // Submits credentials and maps backend field-level validation failures back to form inputs
  const onSubmit = async (values: LoginInput) => {
    const result = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(result)) {
      toast.success("Welcome back");
      navigate(redirectTarget, { replace: true });
      return;
    }

    const fieldErrors = result.payload?.fieldErrors;
    if (fieldErrors) {
      if (fieldErrors.email) {
        setError("email", { message: fieldErrors.email });
      }
      if (fieldErrors.password) {
        setError("password", { message: fieldErrors.password });
      }
    }
  };

  return (
    <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <section className="w-full max-w-md rounded-xl border border-border bg-surface p-6 sm:p-8">
        <div className="border-b border-border pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Welcome Back
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            Sign in to TechAvenue
          </h1>
        </div>

        {state?.notice && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-success/30 bg-success/10 px-3.5 py-3 text-sm text-success"
          >
            <FontAwesomeIcon
              icon={faCheckCircle}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <span>{state.notice}</span>
          </div>
        )}

        {authError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-error/30 bg-error/10 px-3.5 py-3 text-sm text-error"
          >
            <FontAwesomeIcon
              icon={faCircleExclamation}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <span>{authError}</span>
          </div>
        )}

        <form
          onSubmit={(e) => void handleSubmit(onSubmit)(e)}
          noValidate
          className="mt-6 space-y-5"
        >
          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="demo@example.com"
            required
            error={errors.email?.message}
            {...register("email")}
          />

          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            error={errors.password?.message}
            {...register("password")}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isLoading}
          >
            <FontAwesomeIcon icon={faRightToBracket} aria-hidden="true" />
            <span>Sign In</span>
          </Button>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-secondary">
          New to TechAvenue?{" "}
          <Link
            to="/register"
            state={state?.from ? { from: state.from } : undefined}
            className="font-medium text-accent hover:underline"
          >
            Create an account
          </Link>
        </p>
      </section>
    </div>
  );
}
