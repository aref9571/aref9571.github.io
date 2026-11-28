export interface LoggedEvent {
  at: number;
  type: string;
  detail?: string;
}

export interface EventLog {
  record(type: string, detail?: string): void;
  entries(): ReadonlyArray<LoggedEvent>;
  subscribe(listener: () => void): () => void;
}

export function createEventLog(limit = 50): EventLog {
  const events: LoggedEvent[] = [];
  const listeners = new Set<() => void>();

  return {
    record(type, detail) {
      events.push({ at: Date.now(), type, detail });
      if (events.length > limit) events.splice(0, events.length - limit);
      listeners.forEach((listener) => listener());
    },
    entries() {
      return events;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
