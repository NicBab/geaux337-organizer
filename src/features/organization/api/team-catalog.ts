import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { TeamCatalog, TeamMember } from "../organization.types";
function isMember(value: unknown): value is TeamMember {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.name === "string" &&
    (row.phone === undefined || typeof row.phone === "string") &&
    (row.role === "owner" || row.role === "staff") &&
    (row.status === "active" ||
      row.status === "invited" ||
      row.status === "revoked")
  );
}
export async function getTeamCatalog(): Promise<TeamCatalog> {
  if (process.env.NODE_ENV !== "development")
    return { members: [], preview: false, unavailable: true };
  try {
    const rows: unknown = JSON.parse(
      await readFile(
        path.join(process.cwd(), "dev", "fixtures", "team.json"),
        "utf8",
      ),
    );
    if (!Array.isArray(rows) || !rows.every(isMember))
      throw new Error("Invalid preview members");
    return { members: rows, preview: true, unavailable: false };
  } catch {
    return { members: [], preview: true, unavailable: true };
  }
}
