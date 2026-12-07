// Account registration page: validates signup fields via shared Zod schema and redirects to login with prefilled email.
import { useEffect } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleExclamation,
  faUserPlus,
} from "@fortawesome/free-solid-svg-icons";
import { registerSchema, type RegisterInput } from "@techavenue/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  clearAuthError,
  registerUser,
  selectAuthError,
  selectAuthInitialized,
  selectAuthLoading,
  selectIsAuthenticated,
} from "../store/slices/authSlice";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";

interface RegisterLocationState {
  from?: { pathname: string; search?: string };
}

export function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isInitialized = useAppSelector(selectAuthInitialized);
  const isLoading = useAppSelector(selectAuthLoading);
  const authError = useAppSelector(selectAuthError);

  const state = (location.state as RegisterLocationState | null) ?? null;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Clear any prior auth error when entering or leaving the registration page
  useEffect(() => {
    dispatch(clearAuthError());
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  if (isInitialized && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Creates the user account and forwards the registered email plus original redirect intent to /login
  const onSubmit = async (values: RegisterInput) => {
    const result = await dispatch(registerUser(values));

    if (registerUser.fulfilled.match(result)) {
      toast.success("Account created successfully");
      navigate("/login", {
        replace: true,
        state: {
          from: state?.from,
          registeredEmail: result.payload.email,
          notice: "Account created successfully. Please sign in to continue.",
        },
      });
      return;
    }

    const fieldErrors = result.payload?.fieldErrors;
    if (fieldErrors) {
      const fields: Array<keyof RegisterInput> = [
        "firstName",
        "lastName",
        "email",
        "phone",
        "password",
        "confirmPassword",
      ];
      for (const field of fields) {
        const message = fieldErrors[field];
        if (message) {
          setError(field, { message });
        }
      }
    }
  };

  return (
    <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
      <section className="w-full max-w-lg rounded-xl border border-border bg-surface p-6 sm:p-8">
        <div className="border-b border-border pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Join TechAvenue
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            Create your account
          </h1>
        </div>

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
          className="mt-6 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="First Name"
              type="text"
              autoComplete="given-name"
              placeholder="Aarav"
              required
              error={errors.firstName?.message}
              {...register("firstName")}
            />
            <Input
              label="Last Name"
              type="text"
              autoComplete="family-name"
              placeholder="Sharma"
              required
              error={errors.lastName?.message}
              {...register("lastName")}
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="aarav@example.com"
            required
            error={errors.email?.message}
            {...register("email")}
          />

          <Input
            label="Mobile Number (India)"
            type="tel"
            autoComplete="tel"
            placeholder="9876543210"
            helperText="10-digit Indian mobile number starting with 6–9"
            required
            error={errors.phone?.message}
            {...register("phone")}
          />

          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            helperText="At least 8 characters with uppercase, lowercase, and a number"
            required
            error={errors.password?.message}
            {...register("password")}
          />

          <Input
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            required
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isLoading}
            >
              <FontAwesomeIcon icon={faUserPlus} aria-hidden="true" />
              <span>Create Account</span>
            </Button>
          </div>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-secondary">
          Already have an account?{" "}
          <Link
            to="/login"
            state={state?.from ? { from: state.from } : undefined}
            className="font-medium text-accent hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </div>
  );
}
