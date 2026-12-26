import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchRoutes, RequestError } from "@/lib/api";

const ok = () => new Response(JSON.stringify({ type: "FeatureCollection", features: [] }));
const busy = () => new Response("operation killed by thread-priority-watchdog after 0 seconds", { status: 400 });

const isAlternative = (url: string) => url.includes("alternativeidx=1");

afterEach(() => vi.unstubAllGlobals());

describe("fetchRoutes", () => {
  it("retries when the server is busy", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(busy()).mockImplementation(async () => ok());
    vi.stubGlobal("fetch", fetchMock);

    const routes = await fetchRoutes(48, 11, 48.1, 11.1, { retryDelayMs: 0 });

    expect(routes).toHaveLength(3);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("keeps the routes that loaded and reports the one that did not", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (isAlternative(url) ? busy() : ok())));
    const onFailure = vi.fn();

    const routes = await fetchRoutes(48, 11, 48.1, 11.1, { retryDelayMs: 0, onFailure });

    expect(routes.map((r) => r.label)).toEqual(["Fastest", "Balanced"]);
    const failure = onFailure.mock.calls[0][0] as RequestError;
    expect(failure.message).toBe("Routing (Alternative) failed: server is busy");
    expect(failure.details).toContain("Status: 400");
    expect(failure.details).toContain("thread-priority-watchdog");
  });

  it("does not retry other errors, and throws if every route fails", async () => {
    const fetchMock = vi.fn(async () => new Response("position not mapped", { status: 400 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchRoutes(48, 11, 48.1, 11.1, { retryDelayMs: 0 })).rejects.toMatchObject({
      message: "Routing (Fastest) failed: HTTP 400",
      details: expect.stringContaining("position not mapped"),
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
