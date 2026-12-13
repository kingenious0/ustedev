"use client";

export function RetryHomeButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.assign("/")}
      className="inline-flex items-center bg-accent text-on-accent font-semibold text-[14px] px-4 py-2 rounded-btn min-h-[44px] hover:brightness-110 transition duration-state"
    >
      Try again
    </button>
  );
}
