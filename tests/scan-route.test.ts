import { afterEach, expect, it, vi } from "vitest";
import { snapshot } from "./fixtures";
import * as db from "../src/server/db";

const pending = vi.hoisted(() => [] as (() => Promise<void>)[]);
vi.mock("next/server", () => ({
  after: (callback: () => Promise<void>) => pending.push(callback),
}));
vi.mock("../src/server/scanner", () => ({
  runScan: vi.fn(async (_input, hooks) => {
    const result = { ...snapshot(), id: hooks.jobId };
    db.saveSnapshot(result);
    return result;
  }),
}));
import { POST } from "../src/app/api/[...path]/route";
const saved = { ...process.env };
afterEach(() => {
  process.env = { ...saved };
  pending.length = 0;
});
function scanRequest() {
  process.env.DATABASE_PATH = ":memory:";
  return POST(
    new Request("http://localhost:3000/api/scans", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        address: snapshot().address,
        chainId: 1,
        explain: false,
      }),
    }),
    { params: Promise.resolve({ path: ["scans"] }) },
  );
}
it("returns the completed observation on Vercel without a cross-instance poll", async () => {
  process.env.VERCEL = "1";
  const response = await scanRequest();
  expect(response.status).toBe(201);
  const result = await response.json();
  expect(result.status).toBe("complete");
  expect(result.snapshot.id).toBe(result.id);
  expect(pending).toHaveLength(0);
});
it("registers queued scans with Next's response lifecycle on a persistent host", async () => {
  delete process.env.VERCEL;
  const response = await scanRequest();
  expect(response.status).toBe(202);
  const { id } = await response.json();
  expect(db.getJob(id)?.status).toBe("queued");
  expect(pending).toHaveLength(1);
  await pending[0]();
  expect(db.getJob(id)?.status).toBe("complete");
});
