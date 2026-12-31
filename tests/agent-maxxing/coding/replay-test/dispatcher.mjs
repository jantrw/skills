export function dispatcher() {
  const handlers = new Map();
  return {
    subscribe(id, notify) {
      handlers.set(id, notify);
    },
    unsubscribe(id) {
      handlers.delete(id);
    },
    publish(message) {
      for (const notify of handlers.values()) notify(message);
    },
  };
}
