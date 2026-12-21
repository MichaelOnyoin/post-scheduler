/** Small gradient avatar placeholder used in the header. */
export default function Avatar({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-sky-400 via-indigo-500 to-fuchsia-500 text-lg font-semibold text-white ${className}`}
    >
      M
    </span>
  );
}
