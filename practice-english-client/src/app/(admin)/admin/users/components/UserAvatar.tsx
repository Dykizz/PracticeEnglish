export function UserAvatar({
  fullName,
  email,
  avatarUrl,
  sizeClass = "size-9",
  isOnline = false,
}: {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  sizeClass?: string;
  isOnline?: boolean;
}) {
  const initial = (fullName || email || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="relative shrink-0">
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={fullName || email}
          referrerPolicy="no-referrer"
          className={`${sizeClass} rounded-full border border-border/80 object-cover`}
        />
      ) : (
        <div
          className={`${sizeClass} rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-semibold text-xs`}
        >
          {initial}
        </div>
      )}

      {isOnline && (
        <span
          title="Đang trực tuyến"
          aria-label="Đang trực tuyến"
          className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-500 ring-2 ring-card"
        />
      )}
    </div>
  );
}
