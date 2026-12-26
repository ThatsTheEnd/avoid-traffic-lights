import { toast } from "sonner";

export default function ErrorNotice({ message, details }: { message: string; details?: string | null }) {
  const handleCopy = () => {
    navigator.clipboard.writeText(details ?? message).then(() => {
      toast.success("Error details copied");
    }).catch(() => {
      toast.error("Could not copy. Select the text under Details instead.");
    });
  };

  return (
    <div role="alert" className="mx-5 rounded-lg bg-destructive/10 text-destructive text-xs p-3">
      <p>{message}</p>
      {details && (
        <>
          <button onClick={handleCopy} className="mt-2 font-semibold underline">
            Copy error details
          </button>
          <details className="mt-2">
            <summary className="cursor-pointer">Details</summary>
            <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-all select-all text-[10px]">
              {details}
            </pre>
          </details>
        </>
      )}
    </div>
  );
}
