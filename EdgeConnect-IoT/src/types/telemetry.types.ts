/**
 * EdgeConnect IoT Platform - Telemetry Types
 * Comprehensive interfaces for high-performance telemetry ingestion
 */

export interface BaseTelemetry {
  id: string;
  deviceId: string;
  tenantId: string;
  timestamp: Date;
  dataType: string;
  quality: DataQuality;
  source: TelemetrySource;
  version: string;
}

export interface SensorTelemetry extends BaseTelemetry {
  dataType: 'sensor_reading';
  sensorType: SensorType;
  value: number;
  unit: string;
  accuracy?: number;
  calibration?: CalibrationInfo;
  location?: GeoLocation;
  metadata?: Record<string, any>;
}

export interface ActuatorTelemetry extends BaseTelemetry {
  dataType: 'actuator_status';
  actuatorType: ActuatorType;
  state: ActuatorState;
  targetValue?: number;
  currentValue?: number;
  powerConsumption?: number;
  efficiency?: number;
  location?: GeoLocation;
  metadata?: Record<string, any>;
}

export interface SystemTelemetry extends BaseTelemetry {
  dataType: 'system_status';
  systemType: SystemType;
  status: SystemStatus;
  uptime: number;
  memoryUsage: number;
  cpuUsage: number;
  temperature: number;
  batteryLevel?: number;
  signalStrength?: number;
  errorCodes?: string[];
  location?: GeoLocation;
  metadata?: Record<string, any>;
}

export interface EnvironmentalTelemetry extends BaseTelemetry {
  dataType: 'environmental_data';
  environmentalType: EnvironmentalType;
  temperature?: number;
  humidity?: number;
  pressure?: number;
  airQuality?: number;
  lightLevel?: number;
  noiseLevel?: number;
  radiationLevel?: number;
  location?: GeoLocation;
  metadata?: Record<string, any>;
}

export interface LocationTelemetry extends BaseTelemetry {
  dataType: 'location_update';
  location: GeoLocation;
  speed?: number;
  heading?: number;
  altitude?: number;
  accuracy?: number;
  satellites?: number;
  metadata?: Record<string, any>;
}

export interface EventTelemetry extends BaseTelemetry {
  dataType: 'event_log';
  eventType: EventType;
  severity: EventSeverity;
  message: string;
  code?: string;
  category?: string;
  location?: GeoLocation;
  metadata?: Record<string, any>;
}

export interface BatchTelemetry extends BaseTelemetry {
  dataType: 'batch_data';
  batchId: string;
  sequenceNumber: number;
  totalInBatch: number;
  readings: Array<SensorTelemetry | ActuatorTelemetry | SystemTelemetry | EnvironmentalTelemetry>;
  checksum: string;
  compressionType?: CompressionType;
  metadata?: Record<string, any>;
}

export type TelemetryData = 
  | SensorTelemetry 
  | ActuatorTelemetry 
  | SystemTelemetry 
  | EnvironmentalTelemetry 
  | LocationTelemetry 
  | EventTelemetry 
  | BatchTelemetry;

export interface TelemetryIngestRequest {
  deviceId: string;
  tenantId: string;
  timestamp?: Date;
  data: TelemetryData | TelemetryData[];
  source: TelemetrySource;
  version: string;
  priority?: TelemetryPriority;
  ttl?: number; // Time to live in seconds
  compression?: CompressionType;
  encryption?: EncryptionInfo;
}

export interface TelemetryIngestResponse {
  success: boolean;
  messageId: string;
  ingestedCount: number;
  rejectedCount: number;
  errors?: TelemetryError[];
  processingTime: number;
  timestamp: Date;
}

export interface TelemetryError {
  index?: number;
  field: string;
  message: string;
  code: string;
  data?: any;
}

export interface TelemetryQueryRequest {
  deviceId?: string;
  tenantId: string;
  dataType?: string;
  startTime: Date;
  endTime: Date;
  aggregation?: AggregationType;
  interval?: string; // e.g., "1m", "5m", "1h", "1d"
  filters?: TelemetryFilter[];
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  limit?: number;
  offset?: number;
  includeMetadata?: boolean;
  format?: 'json' | 'csv' | 'parquet';
}

export interface TelemetryFilter {
  field: string;
  operator: FilterOperator;
  value: any;
  dataType?: 'string' | 'number' | 'boolean' | 'date';
}

export interface TelemetryQueryResponse {
  success: boolean;
  data: TelemetryData[];
  aggregation?: AggregationResult;
  pagination: {
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
  };
  metadata: {
    queryTime: number;
    dataPoints: number;
    timeRange: {
      start: Date;
      end: Date;
    };
  };
}

export interface AggregationResult {
  type: AggregationType;
  interval: string;
  data: Array<{
    timestamp: Date;
    count: number;
    min?: number;
    max?: number;
    mean?: number;
    sum?: number;
    stddev?: number;
    [key: string]: any;
  }>;
}

export interface TelemetryAlert {
  id: string;
  deviceId: string;
  tenantId: string;
  alertType: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  condition: AlertCondition;
  triggeredAt: Date;
  resolvedAt?: Date;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
  message: string;
  value: number;
  threshold: number;
  location?: GeoLocation;
  metadata?: Record<string, any>;
}

export interface AlertCondition {
  field: string;
  operator: AlertOperator;
  threshold: number;
  duration?: number; // seconds
  hysteresis?: number;
  enabled: boolean;
}

export interface AlertConfiguration {
  id: string;
  deviceId: string;
  tenantId: string;
  name: string;
  description?: string;
  conditions: AlertCondition[];
  severity: AlertSeverity;
  enabled: boolean;
  notificationChannels: string[];
  escalationPolicy?: string;
  cooldownPeriod: number; // seconds
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface TelemetryStreamRequest {
  deviceIds?: string[];
  dataTypes?: string[];
  filters?: TelemetryFilter[];
  realTime: boolean;
  historical?: {
    startTime: Date;
    endTime: Date;
    interval?: string;
  };
}

export interface TelemetryStreamResponse {
  success: boolean;
  streamId: string;
  message: string;
  estimatedDataPoints?: number;
  compressionType?: CompressionType;
}

export interface MQTTTelemetryMessage {
  topic: string;
  payload: Buffer;
  qos: number;
  retain: boolean;
  timestamp: Date;
  clientId: string;
  username?: string;
}

export interface MQTTTopicStructure {
  tenant: string;
  deviceType: string;
  deviceId: string;
  dataType: string;
  version: string;
  format: 'json' | 'protobuf' | 'msgpack' | 'raw';
}

export interface WebSocketTelemetryMessage {
  type: 'telemetry_update' | 'alert_triggered' | 'device_offline' | 'stream_start' | 'stream_end' | 'error';
  payload: any;
  timestamp: Date;
  deviceId?: string;
  tenantId?: string;
  messageId: string;
}

export interface TelemetryHealthMetrics {
  ingestionRate: number; // messages per second
  processingLatency: number; // milliseconds
  errorRate: number; // percentage
  queueDepth: number;
  activeConnections: number;
  databaseHealth: 'healthy' | 'degraded' | 'unhealthy';
  mqttHealth: 'healthy' | 'degraded' | 'unhealthy';
  redisHealth: 'healthy' | 'degraded' | 'unhealthy';
  lastUpdate: Date;
}

export interface DataQualityMetrics {
  totalMessages: number;
  validMessages: number;
  invalidMessages: number;
  duplicateMessages: number;
  outOfOrderMessages: number;
  missingFields: number;
  dataTypeMismatches: number;
  rangeViolations: number;
  timestamp: Date;
}

export interface TelemetryRetentionPolicy {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  dataTypes: string[];
  retentionPeriod: number; // days
  aggregationRules: AggregationRule[];
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface AggregationRule {
  interval: string;
  aggregation: AggregationType;
  fields: string[];
  enabled: boolean;
}

export interface TelemetryCompression {
  type: CompressionType;
  algorithm: string;
  level: number;
  originalSize: number;
  compressedSize: number;
  ratio: number;
  timestamp: Date;
}

export interface TelemetryEncryption {
  algorithm: string;
  keyId: string;
  iv?: string;
  tag?: string;
  encrypted: boolean;
  timestamp: Date;
}

export interface TelemetryValidationSchema {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  dataType: string;
  schema: any; // JSON Schema
  version: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface TelemetryTransformation {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  inputDataType: string;
  outputDataType: string;
  transformation: TransformationRule[];
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface TransformationRule {
  field: string;
  operation: TransformationOperation;
  parameters: Record<string, any>;
  condition?: string;
}

export interface TelemetryAnomaly {
  id: string;
  deviceId: string;
  tenantId: string;
  dataType: string;
  field: string;
  anomalyType: AnomalyType;
  severity: AnomalySeverity;
  detectedAt: Date;
  value: number;
  expectedRange: {
    min: number;
    max: number;
    mean: number;
    stddev: number;
  };
  confidence: number;
  location?: GeoLocation;
  metadata?: Record<string, any>;
}

export interface TelemetryReplayRequest {
  deviceId: string;
  tenantId: string;
  startTime: Date;
  endTime: Date;
  dataTypes?: string[];
  interval?: string;
  speed?: '1x' | '2x' | '5x' | '10x' | 'real-time';
  filters?: TelemetryFilter[];
}

export interface TelemetryReplayResponse {
  success: boolean;
  replayId: string;
  message: string;
  estimatedDuration: number;
  totalDataPoints: number;
  streamUrl: string;
}

// Enums
export enum DataQuality {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
  UNKNOWN = 'unknown'
}

export enum TelemetrySource {
  HTTP = 'http',
  MQTT = 'mqtt',
  WEBSOCKET = 'websocket',
  GRPC = 'grpc',
  FILE_IMPORT = 'file_import',
  API_SYNC = 'api_sync'
}

export enum TelemetryPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum CompressionType {
  NONE = 'none',
  GZIP = 'gzip',
  LZ4 = 'lz4',
  SNAPPY = 'snappy',
  ZSTD = 'zstd'
}

export enum SensorType {
  TEMPERATURE = 'temperature',
  HUMIDITY = 'humidity',
  PRESSURE = 'pressure',
  LIGHT = 'light',
  SOUND = 'sound',
  MOTION = 'motion',
  PROXIMITY = 'proximity',
  ACCELEROMETER = 'accelerometer',
  GYROSCOPE = 'gyroscope',
  MAGNETOMETER = 'magnetometer',
  GPS = 'gps',
  RFID = 'rfid',
  BARCODE = 'barcode',
  CAMERA = 'camera',
  MICROPHONE = 'microphone',
  THERMAL = 'thermal',
  RADIATION = 'radiation',
  CHEMICAL = 'chemical',
  BIOLOGICAL = 'biological',
  CUSTOM = 'custom'
}

export enum ActuatorType {
  MOTOR = 'motor',
  SERVO = 'servo',
  RELAY = 'relay',
  VALVE = 'valve',
  PUMP = 'pump',
  HEATER = 'heater',
  COOLER = 'cooler',
  LIGHT = 'light',
  DISPLAY = 'display',
  SPEAKER = 'speaker',
  LOCK = 'lock',
  GATE = 'gate',
  DOOR = 'door',
  WINDOW = 'window',
  CUSTOM = 'custom'
}

export enum ActuatorState {
  OFF = 'off',
  ON = 'on',
  RUNNING = 'running',
  STOPPED = 'stopped',
  ERROR = 'error',
  MAINTENANCE = 'maintenance',
  CALIBRATING = 'calibrating'
}

export enum SystemType {
  GATEWAY = 'gateway',
  CONTROLLER = 'controller',
  SENSOR_HUB = 'sensor_hub',
  ACTUATOR_HUB = 'actuator_hub',
  EDGE_COMPUTER = 'edge_computer',
  CLOUD_SERVICE = 'cloud_service',
  MOBILE_APP = 'mobile_app',
  WEB_DASHBOARD = 'web_dashboard'
}

export enum SystemStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  STARTING = 'starting',
  STOPPING = 'stopping',
  ERROR = 'error',
  MAINTENANCE = 'maintenance',
  UPDATING = 'updating',
  CALIBRATING = 'calibrating'
}

export enum EnvironmentalType {
  WEATHER = 'weather',
  AIR_QUALITY = 'air_quality',
  WATER_QUALITY = 'water_quality',
  SOIL_QUALITY = 'soil_quality',
  NOISE_POLLUTION = 'noise_pollution',
  LIGHT_POLLUTION = 'light_pollution',
  RADIATION = 'radiation',
  CHEMICAL = 'chemical',
  BIOLOGICAL = 'biological'
}

export enum EventType {
  SYSTEM = 'system',
  SECURITY = 'security',
  MAINTENANCE = 'maintenance',
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info',
  DEBUG = 'debug',
  USER_ACTION = 'user_action',
  AUTOMATION = 'automation',
  ALERT = 'alert'
}

export enum EventSeverity {
  DEBUG = 'debug',
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical'
}

export enum AlertType {
  THRESHOLD_EXCEEDED = 'threshold_exceeded',
  THRESHOLD_BELOW = 'threshold_below',
  RATE_OF_CHANGE = 'rate_of_change',
  ANOMALY_DETECTED = 'anomaly_detected',
  DEVICE_OFFLINE = 'device_offline',
  DATA_QUALITY = 'data_quality',
  SYSTEM_ERROR = 'system_error',
  MAINTENANCE_DUE = 'maintenance_due',
  BATTERY_LOW = 'battery_low',
  SIGNAL_WEAK = 'signal_weak'
}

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
  EXPIRED = 'expired',
  SUPPRESSED = 'suppressed'
}

export enum AlertOperator {
  GREATER_THAN = 'gt',
  GREATER_THAN_EQUAL = 'gte',
  LESS_THAN = 'lt',
  LESS_THAN_EQUAL = 'lte',
  EQUAL = 'eq',
  NOT_EQUAL = 'ne',
  BETWEEN = 'between',
  NOT_BETWEEN = 'not_between'
}

export enum AggregationType {
  COUNT = 'count',
  SUM = 'sum',
  MEAN = 'mean',
  MIN = 'min',
  MAX = 'max',
  STDDEV = 'stddev',
  VARIANCE = 'variance',
  PERCENTILE_25 = 'p25',
  PERCENTILE_50 = 'p50',
  PERCENTILE_75 = 'p75',
  PERCENTILE_95 = 'p95',
  PERCENTILE_99 = 'p99',
  FIRST = 'first',
  LAST = 'last'
}

export enum FilterOperator {
  EQUALS = 'eq',
  NOT_EQUALS = 'ne',
  GREATER_THAN = 'gt',
  GREATER_THAN_EQUAL = 'gte',
  LESS_THAN = 'lt',
  LESS_THAN_EQUAL = 'lte',
  IN = 'in',
  NOT_IN = 'nin',
  CONTAINS = 'contains',
  NOT_CONTAINS = 'ncontains',
  STARTS_WITH = 'startswith',
  ENDS_WITH = 'endswith',
  REGEX = 'regex',
  EXISTS = 'exists',
  NOT_EXISTS = 'nexists'
}

export enum AnomalyType {
  SPIKE = 'spike',
  DROP = 'drop',
  TREND_CHANGE = 'trend_change',
  SEASONAL_ANOMALY = 'seasonal_anomaly',
  OUTLIER = 'outlier',
  PATTERN_CHANGE = 'pattern_change',
  MISSING_DATA = 'missing_data',
  DUPLICATE_DATA = 'duplicate_data'
}

export enum AnomalySeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum TransformationOperation {
  SCALE = 'scale',
  OFFSET = 'offset',
  CONVERT_UNIT = 'convert_unit',
  CALCULATE_DERIVATIVE = 'calculate_derivative',
  CALCULATE_INTEGRAL = 'calculate_integral',
  APPLY_FILTER = 'apply_filter',
  INTERPOLATE = 'interpolate',
  AGGREGATE = 'aggregate',
  CUSTOM_FORMULA = 'custom_formula'
}

// Utility interfaces
export interface GeoLocation {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
  timestamp?: Date;
}

export interface CalibrationInfo {
  calibratedAt: Date;
  calibrationFactor: number;
  offset: number;
  validUntil: Date;
  calibrationMethod: string;
  technician: string;
}

export interface EncryptionInfo {
  algorithm: string;
  keyId: string;
  iv?: string;
  tag?: string;
  encrypted: boolean;
}

// InfluxDB specific interfaces
export interface InfluxDBPoint {
  measurement: string;
  tags: Record<string, string>;
  fields: Record<string, any>;
  timestamp: Date | number;
}

export interface InfluxDBQuery {
  query: string;
  params?: Record<string, any>;
  timeout?: number;
}

export interface InfluxDBWriteOptions {
  precision?: 'ns' | 'u' | 'ms' | 's' | 'm' | 'h';
  consistency?: 'one' | 'quorum' | 'all' | 'any';
  retentionPolicy?: string;
  database?: string;
}

// MQTT specific interfaces
export interface MQTTConfig {
  broker: string;
  port: number;
  clientId: string;
  username?: string;
  password?: string;
  keepalive: number;
  reconnectPeriod: number;
  connectTimeout: number;
  qos: number;
  retain: boolean;
  clean: boolean;
  will?: {
    topic: string;
    payload: string;
    qos: number;
    retain: boolean;
  };
}

export interface MQTTSubscription {
  topic: string;
  qos: number;
  callback: (message: MQTTTelemetryMessage) => void;
}

// Redis specific interfaces
export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
  keyPrefix: string;
  retryDelayOnFailover: number;
  maxRetriesPerRequest: number;
  enableReadyCheck: boolean;
  maxMemoryPolicy: string;
}

export interface CacheEntry<T> {
  key: string;
  value: T;
  ttl: number;
  createdAt: Date;
  accessedAt: Date;
  accessCount: number;
}

// Queue specific interfaces
export interface QueueConfig {
  redis: RedisConfig;
  prefix: string;
  defaultJobOptions: {
    removeOnComplete: number;
    removeOnFail: number;
    attempts: number;
    backoff: {
      type: 'exponential' | 'fixed';
      delay: number;
    };
  };
}

export interface QueueJob<T = any> {
  id: string;
  name: string;
  data: T;
  opts: any;
  progress: number;
  delay: number;
  timestamp: number;
  processedOn: number;
  finishedOn: number;
  failedReason?: string;
  stacktrace?: string[];
}

// Performance monitoring interfaces
export interface PerformanceMetrics {
  timestamp: Date;
  ingestionRate: number;
  processingLatency: number;
  queueDepth: number;
  memoryUsage: number;
  cpuUsage: number;
  activeConnections: number;
  databaseConnections: number;
  cacheHitRate: number;
  errorRate: number;
}

export interface LoadBalancerConfig {
  enabled: boolean;
  strategy: 'round-robin' | 'least-connections' | 'ip-hash' | 'weighted';
  healthCheck: {
    enabled: boolean;
    interval: number;
    timeout: number;
    unhealthyThreshold: number;
    healthyThreshold: number;
  };
  instances: Array<{
    host: string;
    port: number;
    weight: number;
    health: 'healthy' | 'unhealthy' | 'unknown';
  }>;
}

export interface CircuitBreakerConfig {
  enabled: boolean;
  failureThreshold: number;
  recoveryTimeout: number;
  expectedErrors: string[];
  monitorInterval: number;
}

export interface RateLimiterConfig {
  enabled: boolean;
  windowMs: number;
  maxRequests: number;
  skipSuccessfulRequests: boolean;
  skipFailedRequests: boolean;
  keyGenerator: (req: any) => string;
  handler: (req: any, res: any) => void;
}
