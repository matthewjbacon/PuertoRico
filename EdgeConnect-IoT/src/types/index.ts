/**
 * EdgeConnect IoT Platform - Core Type Definitions
 * Comprehensive interfaces for device management, telemetry, and vertical-specific functionality
 */

// ============================================================================
// CORE PLATFORM TYPES
// ============================================================================

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  version: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: Date;
  requestId: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// ============================================================================
// DEVICE MANAGEMENT TYPES
// ============================================================================

export enum DeviceType {
  MEDICAL_SENSOR = 'medical_sensor',
  AGRICULTURE_SENSOR = 'agriculture_sensor',
  INFRASTRUCTURE_SENSOR = 'infrastructure_sensor',
  GATEWAY = 'gateway',
  EDGE_COMPUTER = 'edge_computer'
}

export enum DeviceStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  MAINTENANCE = 'maintenance',
  ERROR = 'error',
  PROVISIONING = 'provisioning'
}

export enum DeviceVertical {
  MEDICAL_LOGISTICS = 'medical_logistics',
  PRECISION_AGRICULTURE = 'precision_agriculture',
  CRITICAL_INFRASTRUCTURE = 'critical_infrastructure'
}

export interface Device extends BaseEntity {
  deviceId: string;
  name: string;
  type: DeviceType;
  vertical: DeviceVertical;
  status: DeviceStatus;
  location: GeoLocation;
  metadata: DeviceMetadata;
  capabilities: DeviceCapability[];
  lastSeen: Date;
  firmwareVersion: string;
  hardwareVersion: string;
  tenantId: string;
  parentDeviceId?: string;
  meshNetworkId?: string;
}

export interface DeviceMetadata {
  manufacturer: string;
  model: string;
  serialNumber: string;
  installationDate: Date;
  maintenanceSchedule: MaintenanceSchedule;
  regulatoryCompliance: RegulatoryCompliance[];
  customFields: Record<string, any>;
}

export interface DeviceCapability {
  name: string;
  version: string;
  parameters: Record<string, any>;
  isEnabled: boolean;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
  timestamp: Date;
}

export interface MaintenanceSchedule {
  lastMaintenance: Date;
  nextMaintenance: Date;
  maintenanceInterval: number; // in seconds
  maintenanceType: string;
}

export interface RegulatoryCompliance {
  standard: string;
  version: string;
  certificationDate: Date;
  expiryDate: Date;
  status: 'active' | 'expired' | 'pending';
}

// ============================================================================
// TELEMETRY TYPES
// ============================================================================

export interface TelemetryData extends BaseEntity {
  deviceId: string;
  timestamp: Date;
  dataType: string;
  value: number | string | boolean | object;
  unit?: string;
  quality: DataQuality;
  location?: GeoLocation;
  metadata?: Record<string, any>;
}

export enum DataQuality {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
  UNKNOWN = 'unknown'
}

export interface TelemetryBatch {
  deviceId: string;
  timestamp: Date;
  dataPoints: TelemetryData[];
  batchSize: number;
  compressionRatio?: number;
}

// ============================================================================
// MEDICAL LOGISTICS TYPES
// ============================================================================

export interface MedicalDevice extends Device {
  type: DeviceType.MEDICAL_SENSOR;
  vertical: DeviceVertical.MEDICAL_LOGISTICS;
  medicalCapabilities: MedicalCapability[];
  temperatureThresholds: TemperatureThresholds;
  chainOfCustody: ChainOfCustody[];
}

export interface MedicalCapability {
  type: 'temperature_monitoring' | 'humidity_monitoring' | 'location_tracking' | 'vibration_monitoring';
  accuracy: number;
  range: {
    min: number;
    max: number;
    unit: string;
  };
}

export interface TemperatureThresholds {
  criticalMin: number;
  criticalMax: number;
  warningMin: number;
  warningMax: number;
  unit: string;
}

export interface ChainOfCustody {
  timestamp: Date;
  location: GeoLocation;
  handler: string;
  handlerId: string;
  action: string;
  notes?: string;
}

export interface MedicalAlert {
  id: string;
  deviceId: string;
  alertType: 'temperature_violation' | 'chain_of_custody_breach' | 'device_failure';
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  resolved: boolean;
  resolvedAt?: Date;
}

// ============================================================================
// PRECISION AGRICULTURE TYPES
// ============================================================================

export interface AgricultureDevice extends Device {
  type: DeviceType.AGRICULTURE_SENSOR;
  vertical: DeviceVertical.PRECISION_AGRICULTURE;
  agricultureCapabilities: AgricultureCapability[];
  soilConditions: SoilConditions;
  equipmentMonitoring: EquipmentMonitoring;
}

export interface AgricultureCapability {
  type: 'soil_moisture' | 'soil_ph' | 'soil_temperature' | 'air_temperature' | 'humidity' | 'light_intensity';
  accuracy: number;
  range: {
    min: number;
    max: number;
    unit: string;
  };
}

export interface SoilConditions {
  moisture: number;
  ph: number;
  temperature: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  organicMatter: number;
}

export interface EquipmentMonitoring {
  equipmentId: string;
  equipmentType: string;
  lastMaintenance: Date;
  nextMaintenance: Date;
  operatingHours: number;
  fuelLevel?: number;
  oilLevel?: number;
  performanceMetrics: Record<string, number>;
}

// ============================================================================
// CRITICAL INFRASTRUCTURE TYPES
// ============================================================================

export interface InfrastructureDevice extends Device {
  type: DeviceType.INFRASTRUCTURE_SENSOR;
  vertical: DeviceVertical.CRITICAL_INFRASTRUCTURE;
  infrastructureCapabilities: InfrastructureCapability[];
  safetyMetrics: SafetyMetrics;
  regulatoryReporting: RegulatoryReporting;
}

export interface InfrastructureCapability {
  type: 'voltage_monitoring' | 'current_monitoring' | 'power_factor' | 'frequency_monitoring' | 'temperature_monitoring' | 'pressure_monitoring';
  accuracy: number;
  range: {
    min: number;
    max: number;
    unit: string;
  };
}

export interface SafetyMetrics {
  safetyScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  lastInspection: Date;
  nextInspection: Date;
  complianceStatus: 'compliant' | 'non_compliant' | 'pending_review';
}

export interface RegulatoryReporting {
  agency: string;
  reportType: string;
  frequency: string;
  lastReported: Date;
  nextReportDue: Date;
  complianceStatus: 'compliant' | 'non_compliant' | 'pending';
}

// ============================================================================
// USER AND AUTHENTICATION TYPES
// ============================================================================

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  TENANT_ADMIN = 'tenant_admin',
  OPERATOR = 'operator',
  VIEWER = 'viewer',
  DEVICE = 'device'
}

export enum Permission {
  DEVICE_READ = 'device:read',
  DEVICE_WRITE = 'device:write',
  DEVICE_DELETE = 'device:delete',
  TELEMETRY_READ = 'telemetry:read',
  TELEMETRY_WRITE = 'telemetry:write',
  USER_MANAGE = 'user:manage',
  SYSTEM_CONFIG = 'system:config',
  REPORTS_VIEW = 'reports:view',
  REPORTS_GENERATE = 'reports:generate'
}

export interface User extends BaseEntity {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  permissions: Permission[];
  tenantId: string;
  lastLogin?: Date;
  isActive: boolean;
  passwordHash: string;
  mfaEnabled: boolean;
  mfaSecret?: string;
}

export interface Tenant extends BaseEntity {
  name: string;
  domain: string;
  verticals: DeviceVertical[];
  maxDevices: number;
  maxUsers: number;
  features: string[];
  settings: TenantSettings;
}

export interface TenantSettings {
  timezone: string;
  dateFormat: string;
  language: string;
  notifications: NotificationSettings;
  compliance: ComplianceSettings;
}

export interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  webhook: boolean;
  webhookUrl?: string;
}

export interface ComplianceSettings {
  fdaReporting: boolean;
  epaReporting: boolean;
  whoReporting: boolean;
  dataRetentionDays: number;
  auditLogging: boolean;
}

// ============================================================================
// REAL-TIME COMMUNICATION TYPES
// ============================================================================

export interface WebSocketMessage {
  type: string;
  payload: any;
  timestamp: Date;
  requestId?: string;
}

export interface MQTTMessage {
  topic: string;
  payload: Buffer | string;
  qos: number;
  retain: boolean;
  timestamp: Date;
}

export interface DeviceConnection {
  deviceId: string;
  connectionId: string;
  connectionType: 'websocket' | 'mqtt' | 'http';
  connectedAt: Date;
  lastActivity: Date;
  metadata: Record<string, any>;
}

// ============================================================================
// ERROR AND LOGGING TYPES
// ============================================================================

export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
  TRACE = 'trace'
}

export interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  message: string;
  context: string;
  metadata?: Record<string, any>;
  error?: Error;
  requestId?: string;
  userId?: string;
  deviceId?: string;
}

export class EdgeConnectError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'EdgeConnectError';
  }
}

// ============================================================================
// CONFIGURATION TYPES
// ============================================================================

export interface DatabaseConfig {
  postgres: {
    host: string;
    port: number;
    database: string;
    username: string;
    password: string;
    ssl: boolean;
    pool: {
      min: number;
      max: number;
      idleTimeoutMillis: number;
    };
  };
  influxdb: {
    url: string;
    token: string;
    org: string;
    bucket: string;
  };
  redis: {
    host: string;
    port: number;
    password?: string;
    db: number;
  };
}

export interface SecurityConfig {
  jwt: {
    secret: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
  bcrypt: {
    rounds: number;
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  cors: {
    origin: string | string[];
    credentials: boolean;
  };
}

export interface EdgeComputingConfig {
  cacheTTL: number;
  syncInterval: number;
  meshNetworkEnabled: boolean;
  edgeNodeTimeout: number;
  dataCompression: boolean;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequireFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type OptionalFields<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type EventHandler<T = any> = (data: T) => void | Promise<void>;

export type AsyncFunction<T = any, R = any> = (...args: T[]) => Promise<R>;
