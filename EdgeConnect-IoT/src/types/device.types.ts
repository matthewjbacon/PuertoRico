/**
 * EdgeConnect IoT Platform - Device Registration Types
 * Comprehensive interfaces for device management and registration
 */

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface DeviceCertificate {
  id: string;
  deviceId: string;
  certificatePem: string;
  privateKeyPem: string;
  publicKeyPem: string;
  serialNumber: string;
  issuer: string;
  subject: string;
  validFrom: Date;
  validTo: Date;
  isRevoked: boolean;
  revokedAt?: Date;
  revokedBy?: string;
  revocationReason?: string;
  createdAt: Date;
}

export interface DeviceLocation {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

export interface DeviceCapability {
  id: string;
  name: string;
  version: string;
  description?: string;
  parameters?: Record<string, any>;
  isEnabled: boolean;
  lastUpdated: Date;
}

export interface DeviceMetadata {
  manufacturer: string;
  model: string;
  serialNumber: string;
  firmwareVersion: string;
  hardwareVersion: string;
  installationDate: Date;
  lastMaintenance?: Date;
  nextMaintenance?: Date;
  maintenanceInterval?: number;
  maintenanceType?: string;
  regulatoryCompliance?: RegulatoryCompliance[];
  customFields?: Record<string, any>;
}

export interface RegulatoryCompliance {
  standard: string;
  version: string;
  certificationDate: Date;
  expiryDate: Date;
  status: 'active' | 'expired' | 'pending' | 'revoked';
  certificateNumber?: string;
  issuingBody?: string;
}

export interface DeviceHeartbeat {
  id: string;
  deviceId: string;
  timestamp: Date;
  status: DeviceStatus;
  batteryLevel?: number;
  signalStrength?: number;
  temperature?: number;
  humidity?: number;
  pressure?: number;
  location?: DeviceLocation;
  errorCodes?: string[];
  metadata?: Record<string, any>;
}

export interface DeviceTag {
  id: string;
  name: string;
  value: string;
  color?: string;
  description?: string;
}

export interface DeviceGroup {
  id: string;
  name: string;
  description?: string;
  parentGroupId?: string;
  tenantId: string;
  tags?: DeviceTag[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface Device extends BaseEntity {
  name: string;
  type: DeviceType;
  vertical: DeviceVertical;
  status: DeviceStatus;
  tenantId: string;
  groupId?: string;
  location: DeviceLocation;
  metadata: DeviceMetadata;
  capabilities: DeviceCapability[];
  tags: DeviceTag[];
  certificates: DeviceCertificate[];
  parentDeviceId?: string;
  meshNetworkId?: string;
  lastHeartbeat?: Date;
  heartbeatInterval: number;
  isOnline: boolean;
  lastSeen?: Date;
  registrationDate: Date;
  deregistrationDate?: Date;
  deregistrationReason?: string;
}

export enum DeviceType {
  SENSOR = 'sensor',
  ACTUATOR = 'actuator',
  GATEWAY = 'gateway',
  CONTROLLER = 'controller',
  MONITOR = 'monitor',
  CAMERA = 'camera',
  DRONE = 'drone',
  ROBOT = 'robot',
  VEHICLE = 'vehicle',
  EQUIPMENT = 'equipment'
}

export enum DeviceVertical {
  MEDICAL_LOGISTICS = 'medical_logistics',
  PRECISION_AGRICULTURE = 'precision_agriculture',
  CRITICAL_INFRASTRUCTURE = 'critical_infrastructure',
  SMART_CITY = 'smart_city',
  INDUSTRIAL_IOT = 'industrial_iot',
  CONSUMER_IOT = 'consumer_iot'
}

export enum DeviceStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  MAINTENANCE = 'maintenance',
  ERROR = 'error',
  OFFLINE = 'offline',
  REGISTERING = 'registering',
  DEREGISTERED = 'deregistered'
}

export interface DeviceRegistrationRequest {
  name: string;
  type: DeviceType;
  vertical: DeviceVertical;
  tenantId: string;
  groupId?: string;
  location: DeviceLocation;
  metadata: DeviceMetadata;
  capabilities: DeviceCapability[];
  tags?: DeviceTag[];
  parentDeviceId?: string;
  meshNetworkId?: string;
  heartbeatInterval?: number;
}

export interface DeviceUpdateRequest {
  name?: string;
  location?: DeviceLocation;
  metadata?: Partial<DeviceMetadata>;
  capabilities?: DeviceCapability[];
  tags?: DeviceTag[];
  groupId?: string;
  heartbeatInterval?: number;
}

export interface DeviceQueryFilters {
  tenantId?: string;
  groupId?: string;
  type?: DeviceType;
  vertical?: DeviceVertical;
  status?: DeviceStatus;
  tags?: string[];
  location?: {
    latitude: number;
    longitude: number;
    radius: number; // in meters
  };
  lastSeenAfter?: Date;
  lastSeenBefore?: Date;
  hasErrors?: boolean;
  isOnline?: boolean;
}

export interface DeviceQueryOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  includeDeleted?: boolean;
}

export interface DeviceRegistrationResponse {
  success: boolean;
  device: Device;
  certificate: DeviceCertificate;
  message: string;
}

export interface DeviceListResponse {
  success: boolean;
  devices: Device[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface DeviceHeartbeatRequest {
  deviceId: string;
  status: DeviceStatus;
  batteryLevel?: number;
  signalStrength?: number;
  temperature?: number;
  humidity?: number;
  pressure?: number;
  location?: DeviceLocation;
  errorCodes?: string[];
  metadata?: Record<string, any>;
}

export interface CertificateRevocationRequest {
  deviceId: string;
  reason: string;
  revokedBy: string;
}

export interface DeviceDeregistrationRequest {
  reason: string;
  deregisteredBy: string;
  transferAssetsTo?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
  error?: string;
  errorCode?: string;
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

export interface AuditLogEntry {
  id: string;
  entityType: 'device' | 'certificate' | 'group';
  entityId: string;
  action: string;
  userId: string;
  tenantId: string;
  details: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

export interface RateLimitInfo {
  remaining: number;
  reset: number;
  limit: number;
}

export interface WebSocketMessage {
  type: string;
  payload: any;
  timestamp: Date;
  userId?: string;
  tenantId?: string;
}

export interface DeviceStatusChangeEvent {
  deviceId: string;
  oldStatus: DeviceStatus;
  newStatus: DeviceStatus;
  timestamp: Date;
  reason?: string;
  metadata?: Record<string, any>;
}

export interface CertificateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  expiryDate?: Date;
  issuer?: string;
  subject?: string;
}

export interface DeviceHealthMetrics {
  deviceId: string;
  uptime: number;
  lastHeartbeat: Date;
  heartbeatSuccessRate: number;
  averageResponseTime: number;
  errorCount: number;
  lastError?: string;
  lastErrorTime?: Date;
  batteryHealth?: number;
  signalQuality?: number;
  temperature?: number;
  humidity?: number;
  pressure?: number;
}
