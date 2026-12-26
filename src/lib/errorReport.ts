import { version } from "../../package.json";

/** Text for the "Copy error details" button, to paste into a bug report */
export function formatErrorReport(details: string): string {
  return [
    `GreenLight v${version}`,
    `Time: ${new Date().toISOString()}`,
    `Browser: ${navigator.userAgent}`,
    "",
    details,
  ].join("\n");
}
