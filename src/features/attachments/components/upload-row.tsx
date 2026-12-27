import type { Upload } from "../use-uploads"

export function UploadRow({ upload: { name, percent } }: { upload: Upload }) {
  // The server still has to save the last part.
  const status = percent < 100 ? `${percent}%` : "Saving…"
  return (
    <li className="grid grid-cols-1 gap-2.5 rounded-lg border px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1 truncate">{name}</span>
        <span className="text-xs text-muted-foreground tabular-nums">{status}</span>
      </div>
      <progress
        max={100}
        value={percent}
        aria-label={`Uploading ${name}`}
        className="h-1.5 w-full appearance-none overflow-hidden rounded-full bg-muted accent-primary [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
      />
    </li>
  )
}
