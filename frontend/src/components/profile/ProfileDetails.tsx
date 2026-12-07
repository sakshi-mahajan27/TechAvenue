// Account summary card displaying user identity, contact details, join date, and sign-out action.
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faRightFromBracket,
  faUser,
  faCalendarDay,
  faEnvelope,
  faPhone,
} from "@fortawesome/free-solid-svg-icons";
import type { User } from "@techavenue/shared";
import { formatDate } from "../../utils/formatDate";
import { Button } from "../common/Button";

export interface ProfileDetailsProps {
  user: User;
  isLoggingOut: boolean;
  onLogout: () => void;
}

export function ProfileDetails({
  user,
  isLoggingOut,
  onLogout,
}: ProfileDetailsProps) {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 font-heading text-xl font-bold text-accent">
            {user.firstName.charAt(0).toUpperCase()}
            {user.lastName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              My Profile
            </p>
            <h1 className="mt-1 font-heading text-2xl font-bold text-primary">
              {user.firstName} {user.lastName}
            </h1>
          </div>
        </div>

        <Button
          variant="outline"
          size="md"
          isLoading={isLoggingOut}
          onClick={onLogout}
        >
          <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" />
          <span>Sign Out</span>
        </Button>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-background p-4">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
            <FontAwesomeIcon
              icon={faUser}
              className="w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span>Full Name</span>
          </dt>
          <dd className="mt-1.5 pl-6 text-sm font-medium text-primary">
            {user.firstName} {user.lastName}
          </dd>
        </div>

        <div className="rounded-lg border border-border bg-background p-4">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
            <FontAwesomeIcon
              icon={faEnvelope}
              className="w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span>Email Address</span>
          </dt>
          <dd className="mt-1.5 pl-6 text-sm font-medium text-primary">
            {user.email}
          </dd>
        </div>

        <div className="rounded-lg border border-border bg-background p-4">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
            <FontAwesomeIcon
              icon={faPhone}
              className="w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span>Phone Number</span>
          </dt>
          <dd className="mt-1.5 pl-6 text-sm font-medium text-primary">
            +91 {user.phone}
          </dd>
        </div>

        <div className="rounded-lg border border-border bg-background p-4">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
            <FontAwesomeIcon
              icon={faCalendarDay}
              className="w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span>Member Since</span>
          </dt>
          <dd className="mt-1.5 pl-6 text-sm font-medium text-primary">
            {formatDate(user.createdAt)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
