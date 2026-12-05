/**
 * Runs a database-backed handler and returns a safe fallback when the database
 * is unreachable (e.g. no MONGODB_URI configured on a hosting provider).
 *
 * This keeps public pages rendering with empty state instead of surfacing 500s
 * while an operator finishes provisioning the database.
 */
export async function withDB<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error("[db] unavailable:", err instanceof Error ? err.message : err);
    return fallback;
  }
}
