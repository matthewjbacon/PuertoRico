/**
 * EdgeConnect IoT Dashboard - WebSocket Service
 * Real-time communication with IoT backend services
 */

import { io, Socket } from 'socket.io-client';
import { useDashboardStore } from '@/store/dashboard.store';
import { 
  WebSocketMessage, 
  RealTimeData, 
  DeviceUpdate, 
  Alert,
  WebSocketConnection 
} from '@/types/dashboard.types';

export interface WebSocketConfig {
  url: string;
  options: {
    transports: string[];
    timeout: number;
    forceNew: boolean;
    reconnection: boolean;
    reconnectionAttempts: number;
    reconnectionDelay: number;
    reconnectionDelayMax: number;
    maxReconnectionAttempts: number;
    autoConnect: boolean;
  };
  auth: {
    token?: string;
    userId?: string;
    tenantId?: string;
  };
}

export interface WebSocketEvent {
  type: string;
  payload: any;
  timestamp: Date;
}

export interface WebSocketSubscription {
  event: string;
  callback: (data: any) => void;
  id: string;
}

export class WebSocketService {
  private socket: Socket | null = null;
  private config: WebSocketConfig;
  private subscriptions: Map<string, WebSocketSubscription> = new Map();
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private isConnecting: boolean = false;
  private messageQueue: WebSocketMessage[] = [];
  private store = useDashboardStore.getState();

  constructor(config: WebSocketConfig) {
    this.config = config;
    this.initializeSocket();
  }

  /**
   * Initialize the WebSocket connection
   */
  private initializeSocket(): void {
    try {
      this.socket = io(this.config.url, {
        transports: this.config.options.transports,
        timeout: this.config.options.timeout,
        forceNew: this.config.options.forceNew,
        reconnection: this.config.options.reconnection,
        reconnectionAttempts: this.config.options.reconnectionAttempts,
        reconnectionDelay: this.config.options.reconnectionDelay,
        reconnectionDelayMax: this.config.options.reconnectionDelayMax,
        maxReconnectionAttempts: this.config.options.maxReconnectionAttempts,
        autoConnect: this.config.options.autoConnect,
        auth: this.config.auth,
      });

      this.setupEventHandlers();
      this.setupReconnection();
      this.setupHeartbeat();
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
      this.store.setConnectionError(error.message);
    }
  }

  /**
   * Setup WebSocket event handlers
   */
  private setupEventHandlers(): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', this.handleConnect.bind(this));
    this.socket.on('disconnect', this.handleDisconnect.bind(this));
    this.socket.on('connect_error', this.handleConnectError.bind(this));
    this.socket.on('reconnect', this.handleReconnect.bind(this));
    this.socket.on('reconnect_attempt', this.handleReconnectAttempt.bind(this));
    this.socket.on('reconnect_error', this.handleReconnectError.bind(this));
    this.socket.on('reconnect_failed', this.handleReconnectFailed.bind(this));

    // Custom events
    this.socket.on('device_update', this.handleDeviceUpdate.bind(this));
    this.socket.on('telemetry_data', this.handleTelemetryData.bind(this));
    this.socket.on('alert_triggered', this.handleAlertTriggered.bind(this));
    this.socket.on('alert_resolved', this.handleAlertResolved.bind(this));
    this.socket.on('status_change', this.handleStatusChange.bind(this));
    this.socket.on('metric_update', this.handleMetricUpdate.bind(this));
    this.socket.on('system_event', this.handleSystemEvent.bind(this));

    // Error events
    this.socket.on('error', this.handleError.bind(this));
  }

  /**
   * Setup automatic reconnection
   */
  private setupReconnection(): void {
    if (!this.socket) return;

    this.socket.on('disconnect', () => {
      if (this.socket?.disconnected) {
        this.scheduleReconnection();
      }
    });
  }

  /**
   * Setup heartbeat mechanism
   */
  private setupHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.socket?.connected) {
        this.socket.emit('heartbeat', { timestamp: new Date().toISOString() });
      }
    }, 30000); // 30 seconds
  }

  /**
   * Schedule reconnection attempt
   */
  private scheduleReconnection(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    const { reconnectAttempts, maxReconnectionAttempts } = this.store.connection;
    
    if (reconnectAttempts < maxReconnectionAttempts) {
      const delay = Math.min(
        1000 * Math.pow(2, reconnectAttempts), // Exponential backoff
        this.config.options.reconnectionDelayMax
      );

      this.reconnectTimer = setTimeout(() => {
        this.attemptReconnection();
      }, delay);
    } else {
      this.store.setConnectionStatus('error');
      console.error('Max reconnection attempts reached');
    }
  }

  /**
   * Attempt to reconnect
   */
  private attemptReconnection(): void {
    if (this.isConnecting || this.socket?.connected) return;

    this.isConnecting = true;
    this.store.incrementReconnectAttempts();

    try {
      if (this.socket) {
        this.socket.connect();
      } else {
        this.initializeSocket();
      }
    } catch (error) {
      console.error('Reconnection attempt failed:', error);
      this.scheduleReconnection();
    } finally {
      this.isConnecting = false;
    }
  }

  /**
   * Handle successful connection
   */
  private handleConnect(): void {
    console.log('WebSocket connected');
    this.store.setConnectionStatus('connected');
    this.store.resetReconnectAttempts();
    this.isConnecting = false;
    
    // Process queued messages
    this.processMessageQueue();
    
    // Subscribe to default events
    this.subscribeToDefaultEvents();
  }

  /**
   * Handle disconnection
   */
  private handleDisconnect(reason: string): void {
    console.log('WebSocket disconnected:', reason);
    this.store.setConnectionStatus('disconnected');
    
    if (reason === 'io server disconnect') {
      // Server initiated disconnect, attempt to reconnect
      this.scheduleReconnection();
    }
  }

  /**
   * Handle connection error
   */
  private handleConnectError(error: Error): void {
    console.error('WebSocket connection error:', error);
    this.store.setConnectionError(error.message);
    this.store.setConnectionStatus('error');
    this.isConnecting = false;
  }

  /**
   * Handle successful reconnection
   */
  private handleReconnect(attemptNumber: number): void {
    console.log(`WebSocket reconnected after ${attemptNumber} attempts`);
    this.store.setConnectionStatus('connected');
    this.store.resetReconnectAttempts();
    
    // Resubscribe to events
    this.resubscribeToEvents();
  }

  /**
   * Handle reconnection attempt
   */
  private handleReconnectAttempt(attemptNumber: number): void {
    console.log(`WebSocket reconnection attempt ${attemptNumber}`);
    this.store.setConnectionStatus('connecting');
  }

  /**
   * Handle reconnection error
   */
  private handleReconnectError(error: Error): void {
    console.error('WebSocket reconnection error:', error);
    this.store.setConnectionError(error.message);
  }

  /**
   * Handle reconnection failure
   */
  private handleReconnectFailed(): void {
    console.error('WebSocket reconnection failed');
    this.store.setConnectionStatus('error');
  }

  /**
   * Handle device updates
   */
  private handleDeviceUpdate(data: DeviceUpdate): void {
    try {
      const realTimeData: RealTimeData = {
        type: 'device_update',
        timestamp: new Date(),
        data,
        source: 'websocket',
        metadata: {},
      };

      this.store.updateRealTimeData(realTimeData);
      this.emitEvent('device_update', data);
    } catch (error) {
      console.error('Error handling device update:', error);
    }
  }

  /**
   * Handle telemetry data
   */
  private handleTelemetryData(data: any): void {
    try {
      const realTimeData: RealTimeData = {
        type: 'telemetry',
        timestamp: new Date(),
        data,
        source: 'websocket',
        metadata: {},
      };

      this.store.updateRealTimeData(realTimeData);
      this.emitEvent('telemetry_data', data);
    } catch (error) {
      console.error('Error handling telemetry data:', error);
    }
  }

  /**
   * Handle alert triggered
   */
  private handleAlertTriggered(data: Alert): void {
    try {
      this.store.addAlert(data);
      this.emitEvent('alert_triggered', data);
    } catch (error) {
      console.error('Error handling alert triggered:', error);
    }
  }

  /**
   * Handle alert resolved
   */
  private handleAlertResolved(data: { alertId: string; resolvedBy: string }): void {
    try {
      this.store.resolveAlert(data.alertId, data.resolvedBy);
      this.emitEvent('alert_resolved', data);
    } catch (error) {
      console.error('Error handling alert resolved:', error);
    }
  }

  /**
   * Handle status change
   */
  private handleStatusChange(data: any): void {
    try {
      const realTimeData: RealTimeData = {
        type: 'status_change',
        timestamp: new Date(),
        data,
        source: 'websocket',
        metadata: {},
      };

      this.store.updateRealTimeData(realTimeData);
      this.emitEvent('status_change', data);
    } catch (error) {
      console.error('Error handling status change:', error);
    }
  }

  /**
   * Handle metric update
   */
  private handleMetricUpdate(data: any): void {
    try {
      const realTimeData: RealTimeData = {
        type: 'metric_update',
        timestamp: new Date(),
        data,
        source: 'websocket',
        metadata: {},
      };

      this.store.updateRealTimeData(realTimeData);
      this.emitEvent('metric_update', data);
    } catch (error) {
      console.error('Error handling metric update:', error);
    }
  }

  /**
   * Handle system event
   */
  private handleSystemEvent(data: any): void {
    try {
      this.emitEvent('system_event', data);
    } catch (error) {
      console.error('Error handling system event:', error);
    }
  }

  /**
   * Handle general errors
   */
  private handleError(error: Error): void {
    console.error('WebSocket error:', error);
    this.store.setConnectionError(error.message);
  }

  /**
   * Subscribe to default events
   */
  private subscribeToDefaultEvents(): void {
    if (!this.socket?.connected) return;

    // Subscribe to tenant-specific events
    const { tenantId } = this.config.auth;
    if (tenantId) {
      this.socket.emit('subscribe', { tenantId });
    }

    // Subscribe to user-specific events
    const { userId } = this.config.auth;
    if (userId) {
      this.socket.emit('subscribe_user', { userId });
    }
  }

  /**
   * Resubscribe to events after reconnection
   */
  private resubscribeToEvents(): void {
    // Resubscribe to all active subscriptions
    this.subscriptions.forEach((subscription) => {
      this.socket?.emit('subscribe', { event: subscription.event });
    });

    // Resubscribe to default events
    this.subscribeToDefaultEvents();
  }

  /**
   * Process queued messages
   */
  private processMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      if (message) {
        this.sendMessage(message);
      }
    }
  }

  /**
   * Emit custom event to subscribers
   */
  private emitEvent(event: string, data: any): void {
    this.subscriptions.forEach((subscription) => {
      if (subscription.event === event) {
        try {
          subscription.callback(data);
        } catch (error) {
          console.error(`Error in subscription callback for ${event}:`, error);
        }
      }
    });
  }

  /**
   * Connect to WebSocket
   */
  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('Socket not initialized'));
        return;
      }

      if (this.socket.connected) {
        resolve();
        return;
      }

      this.socket.once('connect', () => resolve());
      this.socket.once('connect_error', reject);
      this.socket.connect();
    });
  }

  /**
   * Disconnect from WebSocket
   */
  public disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  /**
   * Send message to server
   */
  public sendMessage(message: WebSocketMessage): void {
    if (!this.socket?.connected) {
      // Queue message for later if not connected
      this.messageQueue.push(message);
      return;
    }

    try {
      this.socket.emit('message', message);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  }

  /**
   * Subscribe to specific event
   */
  public subscribe(event: string, callback: (data: any) => void): string {
    const subscriptionId = `${event}_${Date.now()}_${Math.random()}`;
    
    this.subscriptions.set(subscriptionId, {
      event,
      callback,
      id: subscriptionId,
    });

    if (this.socket?.connected) {
      this.socket.emit('subscribe', { event });
    }

    return subscriptionId;
  }

  /**
   * Unsubscribe from specific event
   */
  public unsubscribe(subscriptionId: string): boolean {
    const subscription = this.subscriptions.get(subscriptionId);
    if (subscription) {
      this.subscriptions.delete(subscriptionId);
      
      if (this.socket?.connected) {
        this.socket.emit('unsubscribe', { event: subscription.event });
      }
      
      return true;
    }
    return false;
  }

  /**
   * Get connection status
   */
  public getConnectionStatus(): WebSocketConnection['status'] {
    return this.store.connection.status;
  }

  /**
   * Check if connected
   */
  public isConnected(): boolean {
    return this.socket?.connected || false;
  }

  /**
   * Update authentication
   */
  public updateAuth(auth: Partial<WebSocketConfig['auth']>): void {
    this.config.auth = { ...this.config.auth, ...auth };
    
    if (this.socket?.connected) {
      this.socket.emit('auth_update', this.config.auth);
    }
  }

  /**
   * Get socket instance (for advanced usage)
   */
  public getSocket(): Socket | null {
    return this.socket;
  }

  /**
   * Cleanup resources
   */
  public destroy(): void {
    this.disconnect();
    this.subscriptions.clear();
    this.messageQueue = [];
    this.socket = null;
  }
}

// Default configuration
export const defaultWebSocketConfig: WebSocketConfig = {
  url: process.env.NEXT_PUBLIC_WEBSOCKET_URL || 'http://localhost:3001',
  options: {
    transports: ['websocket', 'polling'],
    timeout: 20000,
    forceNew: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    maxReconnectionAttempts: 10,
    autoConnect: false,
  },
  auth: {
    token: undefined,
    userId: undefined,
    tenantId: undefined,
  },
};

// Create singleton instance
export const webSocketService = new WebSocketService(defaultWebSocketConfig);

// Export for use in components
export default webSocketService;
