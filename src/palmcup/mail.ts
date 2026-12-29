// Considering to delete this.
// User should handle state etc however they want

export type PCMailSubscription = {
  message: string;
  on_received: (from_id: number) => void;
};

export type PCSentMessage = {
  message: string;
  to_ids?: number[];
};

const g_mailbox = new Map<string, Map<number, PCMailSubscription["on_received"]>>();

export function send(sender: { id: number }, { message, to_ids }: PCSentMessage) {
  const subscribers = g_mailbox.get(message);
  if (!subscribers) return;
  for (const [subscriber_id, on_received] of subscribers) {
    if (to_ids && !to_ids.includes(subscriber_id)) continue;
    on_received(sender.id);
  }
}

export function subscribe(receiver: { id: number }, { message, on_received }: PCMailSubscription) {
  let subscribers = g_mailbox.get(message);
  if (!subscribers) {
    subscribers = new Map();
    g_mailbox.set(message, subscribers);
  }
  subscribers.set(receiver.id, on_received);
}

export function unsubscribe(receiver: { id: number }, message: string) {
  g_mailbox.get(message)?.delete(receiver.id);
}
