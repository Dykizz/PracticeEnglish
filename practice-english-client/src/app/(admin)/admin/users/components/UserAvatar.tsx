export function UserAvatar({
  fullName,
  email,
  avatarUrl,
  sizeClass = "size-9",
}: {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  sizeClass?: string;
}) {
  const initial = (fullName || email || "?").trim().charAt(0).toUpperCase();

  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={fullName || email}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full border border-border/80 object-cover shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-semibold text-xs shrink-0`}
    >
      {initial}
    </div>
  );
}
