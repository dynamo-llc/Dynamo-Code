import * as acpApi from "./acpApi";
import { perfLog } from "@/shared/lib/perfLog";

interface PreparedSession {
  dynamoSessionId: string;
  providerId: string;
  workingDir: string;
}

const prepared = new Map<string, PreparedSession>();
const dynamoToLocal = new Map<string, string>();

function makeKey(sessionId: string, personaId?: string): string {
  if (personaId && personaId.length > 0) {
    return `${sessionId}__${personaId}`;
  }
  return sessionId;
}

export async function prepareSession(
  sessionId: string,
  providerId: string,
  workingDir: string,
  personaId?: string,
): Promise<string> {
  const sid = sessionId.slice(0, 8);
  const key = makeKey(sessionId, personaId);

  const existing = prepared.get(key) ?? prepared.get(sessionId);
  if (existing) {
    const tReuse = performance.now();
    let changed = false;
    if (existing.workingDir !== workingDir) {
      await acpApi.updateWorkingDir(existing.dynamoSessionId, workingDir);
      existing.workingDir = workingDir;
      changed = true;
    }
    if (existing.providerId !== providerId) {
      const tProv = performance.now();
      await acpApi.setProvider(existing.dynamoSessionId, providerId);
      perfLog(
        `[perf:prepare] ${sid} reuse setProvider(${providerId}) in ${(performance.now() - tProv).toFixed(1)}ms (dynamo_sid=${existing.dynamoSessionId.slice(0, 8)})`,
      );
      existing.providerId = providerId;
      changed = true;
    }
    perfLog(
      `[perf:prepare] ${sid} reuse existing session (updates=${changed}) in ${(performance.now() - tReuse).toFixed(1)}ms`,
    );
    return existing.dynamoSessionId;
  }

  let dynamoSessionId: string | null = null;

  const tLoad = performance.now();
  try {
    await acpApi.loadSession(sessionId, workingDir);
    dynamoSessionId = sessionId;
    perfLog(
      `[perf:prepare] ${sid} tracker loadSession ok in ${(performance.now() - tLoad).toFixed(1)}ms`,
    );
  } catch {
    perfLog(
      `[perf:prepare] ${sid} tracker loadSession failed in ${(performance.now() - tLoad).toFixed(1)}ms â†’ newSession`,
    );
  }

  if (!dynamoSessionId) {
    const tNew = performance.now();
    const response = await acpApi.newSession(workingDir);
    dynamoSessionId = response.sessionId;
    perfLog(
      `[perf:prepare] ${sid} tracker newSession done in ${(performance.now() - tNew).toFixed(1)}ms (dynamo_sid=${dynamoSessionId.slice(0, 8)})`,
    );
  }

  const dynamoSid = dynamoSessionId.slice(0, 8);
  const tProv = performance.now();
  await acpApi.setProvider(dynamoSessionId, providerId);
  perfLog(
    `[perf:prepare] ${sid} tracker setProvider(${providerId}) in ${(performance.now() - tProv).toFixed(1)}ms (dynamo_sid=${dynamoSid})`,
  );

  prepared.set(key, { dynamoSessionId, providerId, workingDir });
  prepared.set(sessionId, { dynamoSessionId, providerId, workingDir });
  dynamoToLocal.set(dynamoSessionId, sessionId);

  return dynamoSessionId;
}

export function getdynamoSessionId(
  sessionId: string,
  personaId?: string,
): string | null {
  const key = makeKey(sessionId, personaId);
  return (
    prepared.get(key)?.dynamoSessionId ??
    prepared.get(sessionId)?.dynamoSessionId ??
    null
  );
}

export function getLocalSessionId(dynamoSessionId: string): string | null {
  return dynamoToLocal.get(dynamoSessionId) ?? null;
}

export function registerSession(
  sessionId: string,
  dynamoSessionId: string,
  providerId: string,
  workingDir: string,
): void {
  const entry = { dynamoSessionId, providerId, workingDir };
  prepared.set(sessionId, entry);
  dynamoToLocal.set(dynamoSessionId, sessionId);
}

