/**
 * EdgeConnect IoT Dashboard - Core Types
 * Comprehensive interfaces for real-time IoT monitoring and control
 */

// Base Types
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Dashboard Layout Types
export interface DashboardLayout extends BaseEntity {
  id: string;
  name: string;
  description?: string;
  tenantId: string;
  userId?: string; // null for shared layouts
  isDefault: boolean;
  isPublic: boolean;
  widgets: DashboardWidget[];
  gridConfig: GridConfig;
  theme: DashboardTheme;
  metadata: Record<string, any>;
}

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  title: string;
  description?: string;
  position: WidgetPosition;
  size: WidgetSize;
  config: WidgetConfig;
  dataSource: DataSource;
  refreshInterval: number; // seconds
  isVisible: boolean;
  isCollapsible: boolean;
  isResizable: boolean;
  isDraggable: boolean;
  permissions: WidgetPermissions;
  metadata: Record<string, any>;
}

export interface WidgetPosition {
  x: number;
  y: number;
  z?: number;
}

export interface WidgetSize {
  width: number;
  height: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
}

export interface GridConfig {
  columns: number;
  rowHeight: number;
  margin: [number, number];
  containerPadding: [number, number];
  isDraggable: boolean;
  isResizable: boolean;
  useCSSTransforms: boolean;
  preventCollision: boolean;
  isBounded: boolean;
}

export interface DashboardTheme {
  mode: 'light' | 'dark' | 'auto';
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  borderColor: string;
  shadowColor: string;
  customCSS?: string;
}

export interface WidgetPermissions {
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canConfigure: boolean;
  canExport: boolean;
  roles: string[];
  users: string[];
}

// Widget Types
export enum WidgetType {
  DEVICE_STATUS = 'device_status',
  TELEMETRY_CHART = 'telemetry_chart',
  MAP = 'map',
  ALERTS = 'alerts',
  METRICS = 'metrics',
  CONTROL_PANEL = 'control_panel',
  TABLE = 'table',
  GAUGE = 'gauge',
  HEATMAP = 'heatmap',
  TIMELINE = 'timeline',
  KPI = 'kpi',
  LOGS = 'logs',
  CUSTOM = 'custom'
}

export interface WidgetConfig {
  [WidgetType.DEVICE_STATUS]: DeviceStatusConfig;
  [WidgetType.TELEMETRY_CHART]: TelemetryChartConfig;
  [WidgetType.MAP]: MapConfig;
  [WidgetType.ALERTS]: AlertsConfig;
  [WidgetType.METRICS]: MetricsConfig;
  [WidgetType.CONTROL_PANEL]: ControlPanelConfig;
  [WidgetType.TABLE]: TableConfig;
  [WidgetType.GAUGE]: GaugeConfig;
  [WidgetType.HEATMAP]: HeatmapConfig;
  [WidgetType.TIMELINE]: TimelineConfig;
  [WidgetType.KPI]: KPIConfig;
  [WidgetType.LOGS]: LogsConfig;
  [WidgetType.CUSTOM]: CustomWidgetConfig;
}

// Device Status Widget
export interface DeviceStatusConfig {
  viewMode: 'grid' | 'list' | 'cards';
  groupBy: 'status' | 'type' | 'location' | 'vertical';
  showOfflineDevices: boolean;
  showDeviceDetails: boolean;
  refreshInterval: number;
  maxDevices: number;
  sortBy: 'name' | 'status' | 'lastSeen' | 'type';
  sortOrder: 'asc' | 'desc';
  filters: DeviceFilter[];
}

export interface DeviceFilter {
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin' | 'contains';
  value: any;
}

// Telemetry Chart Widget
export interface TelemetryChartConfig {
  chartType: 'line' | 'area' | 'bar' | 'scatter' | 'candlestick';
  metrics: string[];
  timeRange: TimeRange;
  aggregation: 'raw' | '1m' | '5m' | '15m' | '1h' | '1d';
  showLegend: boolean;
  showGrid: boolean;
  showTooltip: boolean;
  enableZoom: boolean;
  enablePan: boolean;
  yAxisConfig: YAxisConfig;
  xAxisConfig: XAxisConfig;
  colorScheme: string[];
  thresholds: Threshold[];
}

export interface TimeRange {
  type: 'relative' | 'absolute';
  value: string | { start: Date; end: Date };
}

export interface YAxisConfig {
  min?: number;
  max?: number;
  unit?: string;
  logarithmic?: boolean;
  gridLines?: boolean;
}

export interface XAxisConfig {
  showGridLines: boolean;
  showLabels: boolean;
  format: string;
}

export interface Threshold {
  value: number;
  color: string;
  label: string;
  type: 'line' | 'band';
}

// Map Widget
export interface MapConfig {
  center: [number, number];
  zoom: number;
  mapStyle: 'streets' | 'satellite' | 'hybrid' | 'dark' | 'light';
  showDeviceMarkers: boolean;
  showDevicePaths: boolean;
  showGeofences: boolean;
  clustering: boolean;
  maxZoom: number;
  minZoom: number;
  layers: MapLayer[];
}

export interface MapLayer {
  id: string;
  name: string;
  type: 'tile' | 'vector' | 'image' | 'overlay';
  url: string;
  visible: boolean;
  opacity: number;
}

// Alerts Widget
export interface AlertsConfig {
  severity: AlertSeverity[];
  status: AlertStatus[];
  maxAlerts: number;
  groupBy: 'severity' | 'status' | 'type' | 'device';
  showAcknowledged: boolean;
  autoRefresh: boolean;
  refreshInterval: number;
  sortBy: 'timestamp' | 'severity' | 'status';
  sortOrder: 'asc' | 'desc';
}

// Metrics Widget
export interface MetricsConfig {
  metrics: MetricDefinition[];
  layout: 'grid' | 'list' | 'cards';
  showTrend: boolean;
  showComparison: boolean;
  comparisonPeriod: string;
  format: 'number' | 'percentage' | 'currency' | 'duration';
  decimalPlaces: number;
  thresholds: MetricThreshold[];
}

export interface MetricDefinition {
  id: string;
  name: string;
  description?: string;
  unit?: string;
  dataSource: string;
  aggregation: 'sum' | 'avg' | 'min' | 'max' | 'count';
  timeRange: string;
}

export interface MetricThreshold {
  min?: number;
  max?: number;
  color: string;
  label: string;
}

// Control Panel Widget
export interface ControlPanelConfig {
  devices: string[];
  actions: ControlAction[];
  showDeviceStatus: boolean;
  showActionHistory: boolean;
  requireConfirmation: boolean;
  enableBatchOperations: boolean;
  maxBatchSize: number;
}

export interface ControlAction {
  id: string;
  name: string;
  description?: string;
  type: 'command' | 'configuration' | 'maintenance';
  parameters: ActionParameter[];
  requiresConfirmation: boolean;
  timeout: number;
}

export interface ActionParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'select' | 'date';
  required: boolean;
  defaultValue?: any;
  options?: any[];
  validation?: ParameterValidation;
}

export interface ParameterValidation {
  min?: number;
  max?: number;
  pattern?: string;
  custom?: string;
}

// Table Widget
export interface TableConfig {
  columns: TableColumn[];
  dataSource: string;
  pagination: boolean;
  pageSize: number;
  sorting: boolean;
  filtering: boolean;
  search: boolean;
  export: boolean;
  refreshInterval: number;
}

export interface TableColumn {
  key: string;
  title: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'status' | 'action';
  sortable: boolean;
  filterable: boolean;
  width?: number;
  align?: 'left' | 'center' | 'right';
  format?: string;
  render?: string;
}

// Gauge Widget
export interface GaugeConfig {
  min: number;
  max: number;
  value: number;
  unit?: string;
  title: string;
  thresholds: GaugeThreshold[];
  showValue: boolean;
  showMinMax: boolean;
  animation: boolean;
  size: 'small' | 'medium' | 'large';
}

export interface GaugeThreshold {
  min: number;
  max: number;
  color: string;
  label: string;
}

// Heatmap Widget
export interface HeatmapConfig {
  dataSource: string;
  xAxis: string;
  yAxis: string;
  valueField: string;
  colorScheme: string[];
  showLegend: boolean;
  showTooltip: boolean;
  enableZoom: boolean;
  cellSize: number;
}

// Timeline Widget
export interface TimelineConfig {
  dataSource: string;
  timeField: string;
  eventField: string;
  groupBy?: string;
  showLegend: boolean;
  enableZoom: boolean;
  maxEvents: number;
  timeRange: TimeRange;
}

// KPI Widget
export interface KPIConfig {
  title: string;
  value: number;
  unit?: string;
  target?: number;
  format: 'number' | 'percentage' | 'currency' | 'duration';
  decimalPlaces: number;
  showTrend: boolean;
  showTarget: boolean;
  showSparkline: boolean;
  thresholds: KPThreshold[];
}

export interface KPThreshold {
  value: number;
  color: string;
  label: string;
  type: 'above' | 'below';
}

// Logs Widget
export interface LogsConfig {
  dataSource: string;
  maxLogs: number;
  logLevels: LogLevel[];
  showTimestamp: boolean;
  showLevel: boolean;
  showSource: boolean;
  search: boolean;
  filtering: boolean;
  autoScroll: boolean;
  refreshInterval: number;
}

// Custom Widget
export interface CustomWidgetConfig {
  componentName: string;
  props: Record<string, any>;
  css: string;
  javascript: string;
  dependencies: string[];
}

// Data Source Types
export interface DataSource {
  type: 'api' | 'websocket' | 'mqtt' | 'database' | 'file' | 'custom';
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers: Record<string, string>;
  params: Record<string, any>;
  body?: any;
  transform?: string;
  cache: boolean;
  cacheTTL: number;
  retry: boolean;
  maxRetries: number;
  timeout: number;
}

// Real-time Data Types
export interface RealTimeData {
  type: 'device_update' | 'telemetry' | 'alert' | 'status_change' | 'metric_update';
  timestamp: Date;
  data: any;
  source: string;
  metadata: Record<string, any>;
}

export interface DeviceUpdate {
  deviceId: string;
  status: DeviceStatus;
  lastSeen: Date;
  location?: GeoLocation;
  metrics: DeviceMetrics;
  alerts: DeviceAlert[];
}

export interface DeviceStatus {
  online: boolean;
  status: 'online' | 'offline' | 'error' | 'maintenance' | 'updating';
  lastSeen: Date;
  uptime: number;
  health: number;
  battery?: number;
  signal?: number;
}

export interface DeviceMetrics {
  temperature?: number;
  humidity?: number;
  pressure?: number;
  battery?: number;
  signal?: number;
  custom: Record<string, any>;
}

export interface DeviceAlert {
  id: string;
  type: string;
  severity: AlertSeverity;
  message: string;
  timestamp: Date;
  acknowledged: boolean;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
  timestamp: Date;
}

// Alert Types
export enum AlertSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical'
}

export enum AlertStatus {
  ACTIVE = 'active',
  ACKNOWLEDGED = 'acknowledged',
  RESOLVED = 'resolved',
  EXPIRED = 'expired'
}

export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  status: AlertStatus;
  type: string;
  source: string;
  timestamp: Date;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  resolvedAt?: Date;
  resolvedBy?: string;
  metadata: Record<string, any>;
}

// User Preferences
export interface UserPreferences {
  userId: string;
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  notifications: NotificationPreferences;
  dashboard: DashboardPreferences;
  accessibility: AccessibilityPreferences;
}

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  webhook: boolean;
  frequency: 'immediate' | 'hourly' | 'daily';
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  types: {
    alerts: boolean;
    deviceUpdates: boolean;
    systemEvents: boolean;
    maintenance: boolean;
  };
}

export interface DashboardPreferences {
  defaultLayout: string;
  autoRefresh: boolean;
  refreshInterval: number;
  showWelcomeScreen: boolean;
  compactMode: boolean;
  showGridLines: boolean;
  widgetAnimations: boolean;
}

export interface AccessibilityPreferences {
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  screenReader: boolean;
  keyboardNavigation: boolean;
  focusIndicators: boolean;
}

// WebSocket Types
export interface WebSocketMessage {
  type: string;
  payload: any;
  timestamp: Date;
  messageId: string;
  source: string;
}

export interface WebSocketConnection {
  id: string;
  status: 'connecting' | 'connected' | 'disconnected' | 'error';
  lastConnected: Date;
  lastDisconnected?: Date;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
  reconnectInterval: number;
}

// Performance Types
export interface DashboardPerformance {
  renderTime: number;
  dataLoadTime: number;
  widgetRenderTimes: Record<string, number>;
  memoryUsage: number;
  cpuUsage: number;
  networkLatency: number;
  errors: PerformanceError[];
}

export interface PerformanceError {
  type: string;
  message: string;
  timestamp: Date;
  component: string;
  stack?: string;
}

// Export Types
export interface ExportOptions {
  format: 'pdf' | 'png' | 'svg' | 'csv' | 'json';
  includeData: boolean;
  includeCharts: boolean;
  includeTables: boolean;
  quality: 'low' | 'medium' | 'high';
  size: 'a4' | 'letter' | 'custom';
  orientation: 'portrait' | 'landscape';
}

// Widget State Types
export interface WidgetState {
  id: string;
  isLoading: boolean;
  error?: string;
  data?: any;
  lastUpdated: Date;
  isExpanded: boolean;
  isMinimized: boolean;
  isRefreshing: boolean;
}

// Dashboard State Types
export interface DashboardState {
  layout: DashboardLayout;
  widgets: Record<string, WidgetState>;
  selectedWidgets: string[];
  isEditing: boolean;
  isFullscreen: boolean;
  performance: DashboardPerformance;
  connection: WebSocketConnection;
  realTimeFeed: RealTimeData[];
  alertsLog: Alert[];
  devicesStatus: Record<string, { status: string; lastSeen: Date }>;  
}

// API Types
export interface DashboardAPI {
  getLayouts(): Promise<DashboardLayout[]>;
  getLayout(id: string): Promise<DashboardLayout>;
  saveLayout(layout: Partial<DashboardLayout>): Promise<DashboardLayout>;
  deleteLayout(id: string): Promise<void>;
  getWidgetData(widgetId: string, config: any): Promise<any>;
  updateWidget(widgetId: string, updates: Partial<DashboardWidget>): Promise<DashboardWidget>;
  exportDashboard(options: ExportOptions): Promise<Blob>;
}

// Event Types
export interface DashboardEvent {
  type: 'widget_added' | 'widget_removed' | 'widget_updated' | 'layout_changed' | 'data_refreshed';
  payload: any;
  timestamp: Date;
  source: string;
}

// Hook Types
export interface UseDashboardReturn {
  layout: DashboardLayout;
  widgets: Record<string, WidgetState>;
  addWidget: (widget: Partial<DashboardWidget>) => void;
  removeWidget: (widgetId: string) => void;
  updateWidget: (widgetId: string, updates: Partial<DashboardWidget>) => void;
  moveWidget: (widgetId: string, position: WidgetPosition) => void;
  resizeWidget: (widgetId: string, size: WidgetSize) => void;
  refreshWidget: (widgetId: string) => void;
  isEditing: boolean;
  setIsEditing: (editing: boolean) => void;
  saveLayout: () => Promise<void>;
  resetLayout: () => void;
}

export interface UseWidgetReturn<T = any> {
  data: T | undefined;
  isLoading: boolean;
  error: string | undefined;
  refresh: () => void;
  updateConfig: (config: Partial<WidgetConfig[keyof WidgetConfig]>) => void;
  isVisible: boolean;
  setIsVisible: (visible: boolean) => void;
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
}
