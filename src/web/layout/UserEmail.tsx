import { useMe } from "../features/auth/use-me";

export function UserEmail() {
  const email = useMe().data?.user.email;
  if (!email) return null;
  return (
    <span
      title={email}
      className="text-ink-muted hidden max-w-48 truncate text-sm lg:inline"
    >
      {email}
    </span>
  );
}
