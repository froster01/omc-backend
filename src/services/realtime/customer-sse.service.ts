import { Response } from 'express';

// Store active SSE connections: orderId -> Set of Response objects
const orderSubscriptions = new Map<string, Set<Response>>();

/**
 * Subscribe a client to receive updates for a specific order
 */
export function subscribeToOrder(orderId: string, res: Response): void {
  if (!orderSubscriptions.has(orderId)) {
    orderSubscriptions.set(orderId, new Set());
  }
  
  const subscribers = orderSubscriptions.get(orderId)!;
  subscribers.add(res);

  console.log(`[SSE] Client subscribed to order ${orderId}. Total subscribers: ${subscribers.size}`);
}

/**
 * Unsubscribe a client from order updates
 */
export function unsubscribeFromOrder(orderId: string, res: Response): void {
  const subscribers = orderSubscriptions.get(orderId);
  if (subscribers) {
    subscribers.delete(res);
    console.log(`[SSE] Client unsubscribed from order ${orderId}. Remaining: ${subscribers.size}`);
    
    // Clean up empty sets
    if (subscribers.size === 0) {
      orderSubscriptions.delete(orderId);
      console.log(`[SSE] Removed empty subscription set for order ${orderId}`);
    }
  }
}

/**
 * Send an order update to all subscribed clients
 */
export function notifyOrderUpdate(orderId: string, orderData: any): void {
  const subscribers = orderSubscriptions.get(orderId);
  
  if (!subscribers || subscribers.size === 0) {
    console.log(`[SSE] No subscribers for order ${orderId}`);
    return;
  }

  const message = JSON.stringify({
    type: 'order-update',
    order: orderData,
    timestamp: new Date().toISOString(),
  });

  console.log(`[SSE] Broadcasting update to ${subscribers.size} client(s) for order ${orderId}`);

  // Send to all subscribers
  const deadClients: Response[] = [];
  
  subscribers.forEach((client) => {
    try {
      client.write(`data: ${message}\n\n`);
    } catch (error) {
      console.error(`[SSE] Error sending to client:`, error);
      deadClients.push(client);
    }
  });

  // Clean up dead connections
  deadClients.forEach((client) => {
    subscribers.delete(client);
  });

  if (deadClients.length > 0) {
    console.log(`[SSE] Cleaned up ${deadClients.length} dead connection(s)`);
  }
}

/**
 * Send heartbeat to a specific client
 */
export function sendHeartbeat(res: Response): void {
  try {
    res.write(': heartbeat\n\n');
  } catch (error) {
    console.error('[SSE] Error sending heartbeat:', error);
  }
}

/**
 * Get total number of active connections
 */
export function getActiveConnectionsCount(): number {
  let total = 0;
  orderSubscriptions.forEach((subscribers) => {
    total += subscribers.size;
  });
  return total;
}

/**
 * Get number of subscribers for a specific order
 */
export function getOrderSubscribersCount(orderId: string): number {
  return orderSubscriptions.get(orderId)?.size || 0;
}
