/**
 * EdgeConnect IoT Dashboard - Zustand Store
 * Global state management for dashboard functionality
 */

import { create } from 'zustand';
import { devtools, persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { 
  DashboardLayout, 
  DashboardWidget, 
  WidgetState, 
  DashboardState, 
  RealTimeData,
  Alert,
  DeviceUpdate,
  WebSocketConnection,
  DashboardPerformance,
  UserPreferences
} from '@/types/dashboard';

interface DashboardStore extends DashboardState {
  // Actions
  setLayout: (layout: DashboardLayout) => void;
  addWidget: (widget: DashboardWidget) => void;
  removeWidget: (widgetId: string) => void;
  updateWidget: (widgetId: string, updates: Partial<DashboardWidget>) => void;
  moveWidget: (widgetId: string, x: number, y: number) => void;
  resizeWidget: (widgetId: string, width: number, height: number) => void;
  selectWidget: (widgetId: string) => void;
  deselectWidget: (widgetId: string) => void;
  clearSelection: () => void;
  setEditingMode: (editing: boolean) => void;
  setFullscreenMode: (fullscreen: boolean) => void;
  
  // Widget State Management
  setWidgetLoading: (widgetId: string, loading: boolean) => void;
  setWidgetError: (widgetId: string, error?: string) => void;
  setWidgetData: (widgetId: string, data: any) => void;
  setWidgetExpanded: (widgetId: string, expanded: boolean) => void;
  setWidgetMinimized: (widgetId: string, minimized: boolean) => void;
  setWidgetRefreshing: (widgetId: string, refreshing: boolean) => void;
  
  // Real-time Data Management
  updateRealTimeData: (data: RealTimeData) => void;
  addAlert: (alert: Alert) => void;
  updateAlert: (alertId: string, updates: Partial<Alert>) => void;
  removeAlert: (alertId: string) => void;
  acknowledgeAlert: (alertId: string, userId: string) => void;
  resolveAlert: (alertId: string, userId: string) => void;
  
  // Device Management
  updateDeviceStatus: (update: DeviceUpdate) => void;
  setDeviceOffline: (deviceId: string) => void;
  
  // WebSocket Connection Management
  setConnectionStatus: (status: WebSocketConnection['status']) => void;
  setConnectionError: (error: string) => void;
  incrementReconnectAttempts: () => void;
  resetReconnectAttempts: () => void;
  
  // Performance Monitoring
  updatePerformance: (performance: Partial<DashboardPerformance>) => void;
  addPerformanceError: (error: DashboardPerformance['errors'][0]) => void;
  
  // User Preferences
  setUserPreferences: (preferences: Partial<UserPreferences>) => void;
  setTheme: (theme: UserPreferences['theme']) => void;
  toggleTheme: () => void;
  
  // Layout Management
  saveLayout: () => Promise<void>;
  loadLayout: (layoutId: string) => Promise<void>;
  resetLayout: () => void;
  exportLayout: () => Promise<Blob>;
  
  // Utility Actions
  refreshAllWidgets: () => void;
  clearErrors: () => void;
  resetStore: () => void;
}

// Initial state
const initialState: DashboardState = {
  layout: {
    id: 'default',
    name: 'Default Dashboard',
    description: 'Default dashboard layout',
    tenantId: 'default',
    userId: undefined,
    isDefault: true,
    isPublic: true,
    widgets: [],
    gridConfig: {
      columns: 12,
      rowHeight: 100,
      margin: [10, 10],
      containerPadding: [10, 10],
      isDraggable: true,
      isResizable: true,
      useCSSTransforms: true,
      preventCollision: false,
      isBounded: true,
    },
    theme: {
      mode: 'auto',
      primaryColor: '#3b82f6',
      accentColor: '#10b981',
      backgroundColor: '#ffffff',
      surfaceColor: '#f8fafc',
      textColor: '#1e293b',
      borderColor: '#e2e8f0',
      shadowColor: '#000000',
    },
    metadata: {},
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: 'system',
    updatedBy: 'system',
  },
  widgets: {},
  selectedWidgets: [],
  isEditing: false,
  isFullscreen: false,
  performance: {
    renderTime: 0,
    dataLoadTime: 0,
    widgetRenderTimes: {},
    memoryUsage: 0,
    cpuUsage: 0,
    networkLatency: 0,
    errors: [],
  },
  connection: {
    id: 'default',
    status: 'disconnected',
    lastConnected: new Date(),
    reconnectAttempts: 0,
    maxReconnectAttempts: 5,
    reconnectInterval: 1000,
  },
  realTimeFeed: [],
  alertsLog: [],
  devicesStatus: {},
};

// Create store with middleware
export const useDashboardStore = create<DashboardStore>()(
  devtools(
    persist(
      subscribeWithSelector(
        immer((set, get) => ({
          ...initialState,

          // Layout Actions
          setLayout: (layout) =>
            set((state) => {
              state.layout = layout;
              state.updatedAt = new Date();
            }),

          // Widget Actions
          addWidget: (widget) =>
            set((state) => {
              state.layout.widgets.push(widget);
              state.widgets[widget.id] = {
                id: widget.id,
                isLoading: false,
                error: undefined,
                data: undefined,
                lastUpdated: new Date(),
                isExpanded: false,
                isMinimized: false,
                isRefreshing: false,
              };
              state.layout.updatedAt = new Date();
            }),

          removeWidget: (widgetId) =>
            set((state) => {
              state.layout.widgets = state.layout.widgets.filter(w => w.id !== widgetId);
              delete state.widgets[widgetId];
              state.selectedWidgets = state.selectedWidgets.filter(id => id !== widgetId);
              state.layout.updatedAt = new Date();
            }),

          updateWidget: (widgetId, updates) =>
            set((state) => {
              const widgetIndex = state.layout.widgets.findIndex(w => w.id === widgetId);
              if (widgetIndex !== -1) {
                state.layout.widgets[widgetIndex] = {
                  ...state.layout.widgets[widgetIndex],
                  ...updates,
                };
                state.layout.updatedAt = new Date();
              }
            }),

          moveWidget: (widgetId, x, y) =>
            set((state) => {
              const widget = state.layout.widgets.find(w => w.id === widgetId);
              if (widget) {
                widget.position.x = x;
                widget.position.y = y;
                state.layout.updatedAt = new Date();
              }
            }),

          resizeWidget: (widgetId, width, height) =>
            set((state) => {
              const widget = state.layout.widgets.find(w => w.id === widgetId);
              if (widget) {
                widget.size.width = width;
                widget.size.height = height;
                state.layout.updatedAt = new Date();
              }
            }),

          // Selection Actions
          selectWidget: (widgetId) =>
            set((state) => {
              if (!state.selectedWidgets.includes(widgetId)) {
                state.selectedWidgets.push(widgetId);
              }
            }),

          deselectWidget: (widgetId) =>
            set((state) => {
              state.selectedWidgets = state.selectedWidgets.filter(id => id !== widgetId);
            }),

          clearSelection: () =>
            set((state) => {
              state.selectedWidgets = [];
            }),

          // Mode Actions
          setEditingMode: (editing) =>
            set((state) => {
              state.isEditing = editing;
            }),

          setFullscreenMode: (fullscreen) =>
            set((state) => {
              state.isFullscreen = fullscreen;
            }),

          // Widget State Actions
          setWidgetLoading: (widgetId, loading) =>
            set((state) => {
              if (state.widgets[widgetId]) {
                state.widgets[widgetId].isLoading = loading;
              }
            }),

          setWidgetError: (widgetId, error) =>
            set((state) => {
              if (state.widgets[widgetId]) {
                state.widgets[widgetId].error = error;
              }
            }),

          setWidgetData: (widgetId, data) =>
            set((state) => {
              if (state.widgets[widgetId]) {
                state.widgets[widgetId].data = data;
                state.widgets[widgetId].lastUpdated = new Date();
                state.widgets[widgetId].error = undefined;
              }
            }),

          setWidgetExpanded: (widgetId, expanded) =>
            set((state) => {
              if (state.widgets[widgetId]) {
                state.widgets[widgetId].isExpanded = expanded;
              }
            }),

          setWidgetMinimized: (widgetId, minimized) =>
            set((state) => {
              if (state.widgets[widgetId]) {
                state.widgets[widgetId].isMinimized = minimized;
              }
            }),

          setWidgetRefreshing: (widgetId, refreshing) =>
            set((state) => {
              if (state.widgets[widgetId]) {
                state.widgets[widgetId].isRefreshing = refreshing;
              }
            }),

          // Real-time Data Actions
          updateRealTimeData: (data) =>
            set((state) => {
              state.realTimeFeed.unshift(data);
              state.realTimeFeed = state.realTimeFeed.slice(0, 500);
            }),

          addAlert: (alert) =>
            set((state) => {
              state.alertsLog.unshift(alert);
              state.alertsLog = state.alertsLog.slice(0, 200);
            }),

          updateAlert: (alertId, updates) =>
            set((state) => {
              // Update alert in relevant widgets
            }),

          removeAlert: (alertId) =>
            set((state) => {
              // Remove alert from relevant widgets
            }),

          acknowledgeAlert: (alertId, userId) =>
            set((state) => {
              // Acknowledge alert
            }),

          resolveAlert: (alertId, userId) =>
            set((state) => {
              // Resolve alert
            }),

          // Device Management Actions
          updateDeviceStatus: (update) =>
            set((state) => {
              state.devicesStatus[update.deviceId] = { status: update.status.status, lastSeen: update.lastSeen } as any;
            }),

          setDeviceOffline: (deviceId) =>
            set((state) => {
              // Set device offline in relevant widgets
            }),

          // WebSocket Connection Actions
          setConnectionStatus: (status) =>
            set((state) => {
              state.connection.status = status;
              if (status === 'connected') {
                state.connection.lastConnected = new Date();
                state.connection.reconnectAttempts = 0;
              } else if (status === 'disconnected') {
                state.connection.lastDisconnected = new Date();
              }
            }),

          setConnectionError: (error) =>
            set((state) => {
              // Handle connection error
            }),

          incrementReconnectAttempts: () =>
            set((state) => {
              state.connection.reconnectAttempts += 1;
            }),

          resetReconnectAttempts: () =>
            set((state) => {
              state.connection.reconnectAttempts = 0;
            }),

          // Performance Actions
          updatePerformance: (performance) =>
            set((state) => {
              state.performance = { ...state.performance, ...performance };
            }),

          addPerformanceError: (error) =>
            set((state) => {
              state.performance.errors.push(error);
            }),

          // User Preferences Actions
          setUserPreferences: (preferences) =>
            set((state) => {
              // Update user preferences
            }),

          setTheme: (theme) =>
            set((state) => {
              state.layout.theme.mode = theme;
            }),

          toggleTheme: () =>
            set((state) => {
              const currentTheme = state.layout.theme.mode;
              state.layout.theme.mode = currentTheme === 'light' ? 'dark' : 'light';
            }),

          // Layout Management Actions
          saveLayout: async () => {
            const state = get();
            try {
              // Save layout to backend
              console.log('Saving layout:', state.layout);
              // API call would go here
            } catch (error) {
              console.error('Failed to save layout:', error);
            }
          },

          loadLayout: async (layoutId) => {
            try {
              // Load layout from backend
              console.log('Loading layout:', layoutId);
              // API call would go here
            } catch (error) {
              console.error('Failed to load layout:', error);
            }
          },

          resetLayout: () =>
            set((state) => {
              state.layout = initialState.layout;
              state.widgets = initialState.widgets;
              state.selectedWidgets = [];
              state.isEditing = false;
            }),

          exportLayout: async () => {
            const state = get();
            try {
              // Export layout
              const data = JSON.stringify(state.layout, null, 2);
              return new Blob([data], { type: 'application/json' });
            } catch (error) {
              console.error('Failed to export layout:', error);
              throw error;
            }
          },

          // Utility Actions
          refreshAllWidgets: () =>
            set((state) => {
              Object.keys(state.widgets).forEach(widgetId => {
                state.widgets[widgetId].isRefreshing = true;
              });
            }),

          clearErrors: () =>
            set((state) => {
              Object.keys(state.widgets).forEach(widgetId => {
                state.widgets[widgetId].error = undefined;
              });
              state.performance.errors = [];
            }),

          resetStore: () =>
            set(() => initialState),
        })
      ),
      {
        name: 'edgeconnect-dashboard-store',
        partialize: (state) => ({
          layout: state.layout,
          widgets: state.widgets,
          selectedWidgets: state.selectedWidgets,
        }),
      }
    ),
    {
      name: 'EdgeConnect Dashboard Store',
    }
  )
);

// Selectors for better performance
export const useDashboardLayout = () => useDashboardStore((state) => state.layout);
export const useDashboardWidgets = () => useDashboardStore((state) => state.widgets);
export const useSelectedWidgets = () => useDashboardStore((state) => state.selectedWidgets);
export const useIsEditing = () => useDashboardStore((state) => state.isEditing);
export const useIsFullscreen = () => useDashboardStore((state) => state.isFullscreen);
export const useConnectionStatus = () => useDashboardStore((state) => state.connection.status);
export const usePerformance = () => useDashboardStore((state) => state.performance);

// Widget-specific selectors
export const useWidget = (widgetId: string) =>
  useDashboardStore((state) => state.widgets[widgetId]);

export const useWidgetData = (widgetId: string) =>
  useDashboardStore((state) => state.widgets[widgetId]?.data);

export const useWidgetLoading = (widgetId: string) =>
  useDashboardStore((state) => state.widgets[widgetId]?.isLoading);

export const useWidgetError = (widgetId: string) =>
  useDashboardStore((state) => state.widgets[widgetId]?.error);

// Actions
export const useDashboardActions = () =>
  useDashboardStore((state) => ({
    setLayout: state.setLayout,
    addWidget: state.addWidget,
    removeWidget: state.removeWidget,
    updateWidget: state.updateWidget,
    moveWidget: state.moveWidget,
    resizeWidget: state.resizeWidget,
    selectWidget: state.selectWidget,
    deselectWidget: state.deselectWidget,
    clearSelection: state.clearSelection,
    setEditingMode: state.setEditingMode,
    setFullscreenMode: state.setFullscreenMode,
    refreshAllWidgets: state.refreshAllWidgets,
    saveLayout: state.saveLayout,
    resetLayout: state.resetLayout,
    exportLayout: state.exportLayout,
  }));

export const useWidgetActions = () =>
  useDashboardStore((state) => ({
    setWidgetLoading: state.setWidgetLoading,
    setWidgetError: state.setWidgetError,
    setWidgetData: state.setWidgetData,
    setWidgetExpanded: state.setWidgetExpanded,
    setWidgetMinimized: state.setWidgetMinimized,
    setWidgetRefreshing: state.setWidgetRefreshing,
  }));
