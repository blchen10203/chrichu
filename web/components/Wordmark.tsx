import { config } from "@/lib/config";

export function Wordmark() {
  return (
    <span className="wordmark">
      <svg aria-hidden="true" width="32" height="24" viewBox="0 0 32 24" fill="currentColor">
        <path d="M0 21 8 3h5L5 21zm8 0L16 3h14l-5.3 12h-4.1l4.5 6h-7.5l-3.9-5.3-2.3 5.3zm8.1-10h5l1.4-3h-5z" fillRule="evenodd" />
      </svg>
      {config.name}
    </span>
  );
}
