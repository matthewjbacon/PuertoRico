/**
 * EdgeConnect IoT Platform - Medical Logistics Types
 * Comprehensive interfaces for medical delivery tracking and compliance
 */

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

// Medical Delivery Core Types
export interface MedicalDelivery extends BaseEntity {
  deliveryId: string;
  tenantId: string;
  sourceFacility: MedicalFacility;
  destinationFacility: MedicalFacility;
  payload: MedicalPayload;
  deliveryType: DeliveryType;
  priority: DeliveryPriority;
  status: DeliveryStatus;
  assignedVehicle: DeliveryVehicle;
  route: DeliveryRoute;
  estimatedDeliveryTime: Date;
  actualDeliveryTime?: Date;
  temperatureRequirements: TemperatureRequirements;
  chainOfCustody: ChainOfCustodyEntry[];
  exceptions: DeliveryException[];
  complianceReports: ComplianceReport[];
  emergencyProtocols: EmergencyProtocol[];
  metadata: Record<string, any>;
}

export interface MedicalFacility {
  id: string;
  name: string;
  type: FacilityType;
  address: Address;
  contactPerson: ContactPerson;
  phone: string;
  email: string;
  operatingHours: OperatingHours;
  specialRequirements: string[];
  certifications: Certification[];
  location: GeoLocation;
  metadata: Record<string, any>;
}

export interface MedicalPayload {
  id: string;
  type: PayloadType;
  description: string;
  quantity: number;
  unit: string;
  weight: number;
  volume: number;
  temperatureSensitive: boolean;
  temperatureRange: {
    min: number;
    max: number;
    unit: 'celsius' | 'fahrenheit';
  };
  fragility: FragilityLevel;
  expirationDate: Date;
  lotNumber: string;
  serialNumbers: string[];
  regulatoryRequirements: RegulatoryRequirement[];
  specialHandling: string[];
  insuranceValue: number;
  metadata: Record<string, any>;
}

export interface DeliveryVehicle {
  id: string;
  type: VehicleType;
  model: string;
  licensePlate: string;
  capacity: {
    weight: number;
    volume: number;
    temperatureControlled: boolean;
  };
  equipment: VehicleEquipment[];
  currentLocation: GeoLocation;
  status: VehicleStatus;
  driver: Driver;
  maintenanceHistory: MaintenanceRecord[];
  certifications: VehicleCertification[];
  insurance: InsuranceInfo;
  metadata: Record<string, any>;
}

export interface Driver {
  id: string;
  name: string;
  licenseNumber: string;
  licenseType: string;
  medicalCertification: MedicalCertification;
  training: DriverTraining[];
  experience: number; // years
  currentStatus: DriverStatus;
  contactInfo: ContactInfo;
  emergencyContact: EmergencyContact;
  metadata: Record<string, any>;
}

export interface DeliveryRoute {
  id: string;
  waypoints: RouteWaypoint[];
  totalDistance: number; // kilometers
  estimatedDuration: number; // minutes
  trafficConditions: TrafficCondition[];
  weatherConditions: WeatherCondition[];
  restrictions: RouteRestriction[];
  alternatives: AlternativeRoute[];
  optimizationFactors: RouteOptimizationFactor[];
  metadata: Record<string, any>;
}

export interface RouteWaypoint {
  id: string;
  location: GeoLocation;
  type: WaypointType;
  estimatedArrival: Date;
  actualArrival?: Date;
  estimatedDeparture: Date;
  actualDeparture?: Date;
  activities: WaypointActivity[];
  metadata: Record<string, any>;
}

// Temperature Monitoring Types
export interface TemperatureLog extends BaseEntity {
  deliveryId: string;
  sensorId: string;
  timestamp: Date;
  temperature: number;
  unit: 'celsius' | 'fahrenheit';
  location: GeoLocation;
  humidity?: number;
  pressure?: number;
  batteryLevel?: number;
  signalStrength?: number;
  quality: DataQuality;
  metadata: Record<string, any>;
}

export interface TemperatureRequirements {
  id: string;
  temperatureRange: {
    min: number;
    max: number;
    unit: 'celsius' | 'fahrenheit';
  };
  criticalThresholds: {
    warning: number;
    critical: number;
    emergency: number;
  };
  monitoringFrequency: number; // seconds
  alertChannels: AlertChannel[];
  escalationPolicy: EscalationPolicy;
  metadata: Record<string, any>;
}

export interface TemperatureExcursion {
  id: string;
  deliveryId: string;
  sensorId: string;
  timestamp: Date;
  temperature: number;
  threshold: number;
  severity: ExcursionSeverity;
  duration: number; // seconds
  impact: ExcursionImpact;
  actions: ExcursionAction[];
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
  metadata: Record<string, any>;
}

// Chain of Custody Types
export interface ChainOfCustodyEntry extends BaseEntity {
  deliveryId: string;
  sequenceNumber: number;
  fromEntity: CustodyEntity;
  toEntity: CustodyEntity;
  transferLocation: GeoLocation;
  transferTime: Date;
  transferMethod: TransferMethod;
  digitalSignature: DigitalSignature;
  witness?: Witness;
  notes: string;
  attachments: Attachment[];
  metadata: Record<string, any>;
}

export interface CustodyEntity {
  id: string;
  type: EntityType;
  name: string;
  contactPerson: ContactPerson;
  contactInfo: ContactInfo;
  location: GeoLocation;
  certifications: Certification[];
  metadata: Record<string, any>;
}

export interface DigitalSignature {
  id: string;
  signerId: string;
  signature: string;
  algorithm: string;
  timestamp: Date;
  certificate: CertificateInfo;
  verified: boolean;
  verifiedAt?: Date;
  verifiedBy?: string;
  metadata: Record<string, any>;
}

// Compliance and Regulatory Types
export interface ComplianceReport extends BaseEntity {
  id: string;
  deliveryId: string;
  reportType: ReportType;
  regulatoryBody: RegulatoryBody;
  template: ReportTemplate;
  generatedAt: Date;
  submittedAt?: Date;
  status: ReportStatus;
  content: ReportContent;
  attachments: Attachment[];
  digitalSignature: DigitalSignature;
  metadata: Record<string, any>;
}

export interface ReportTemplate {
  id: string;
  name: string;
  regulatoryBody: RegulatoryBody;
  version: string;
  sections: ReportSection[];
  requiredFields: string[];
  validationRules: ValidationRule[];
  metadata: Record<string, any>;
}

export interface RegulatoryRequirement {
  id: string;
  regulatoryBody: RegulatoryBody;
  standard: string;
  version: string;
  requirement: string;
  category: RequirementCategory;
  priority: RequirementPriority;
  applicableTo: string[];
  complianceCriteria: ComplianceCriteria[];
  metadata: Record<string, any>;
}

// Delivery Exception Types
export interface DeliveryException extends BaseEntity {
  id: string;
  deliveryId: string;
  type: ExceptionType;
  severity: ExceptionSeverity;
  description: string;
  location: GeoLocation;
  timestamp: Date;
  detectedBy: string;
  impact: ExceptionImpact;
  actions: ExceptionAction[];
  resolution: ExceptionResolution?;
  metadata: Record<string, any>;
}

export interface ExceptionAction {
  id: string;
  type: ActionType;
  description: string;
  assignedTo: string;
  assignedAt: Date;
  dueDate: Date;
  completedAt?: Date;
  status: ActionStatus;
  notes: string;
  metadata: Record<string, any>;
}

// Emergency Protocol Types
export interface EmergencyProtocol extends BaseEntity {
  id: string;
  deliveryId: string;
  type: EmergencyType;
  severity: EmergencySeverity;
  activatedAt: Date;
  activatedBy: string;
  deactivatedAt?: Date;
  deactivatedBy?: string;
  protocols: EmergencyStep[];
  contacts: EmergencyContact[];
  status: EmergencyStatus;
  metadata: Record<string, any>;
}

export interface EmergencyStep {
  id: string;
  sequence: number;
  action: string;
  responsible: string;
  timeframe: number; // minutes
  completed: boolean;
  completedAt?: Date;
  notes: string;
  metadata: Record<string, any>;
}

// Integration Types
export interface HospitalIntegration {
  id: string;
  hospitalId: string;
  systemType: IntegrationSystemType;
  endpoint: string;
  credentials: IntegrationCredentials;
  capabilities: IntegrationCapability[];
  status: IntegrationStatus;
  lastSync: Date;
  syncFrequency: number; // minutes
  metadata: Record<string, any>;
}

export interface WeatherIntegration {
  id: string;
  provider: WeatherProvider;
  apiKey: string;
  endpoint: string;
  capabilities: WeatherCapability[];
  rateLimit: RateLimit;
  status: IntegrationStatus;
  lastUpdate: Date;
  metadata: Record<string, any>;
}

// Enums
export enum DeliveryType {
  URGENT = 'urgent',
  SCHEDULED = 'scheduled',
  EMERGENCY = 'emergency',
  ROUTINE = 'routine',
  STAT = 'stat'
}

export enum DeliveryPriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
  ROUTINE = 'routine'
}

export enum DeliveryStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_TRANSIT = 'in_transit',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  RETURNED = 'returned'
}

export enum VehicleType {
  TRUCK = 'truck',
  VAN = 'van',
  DRONE = 'drone',
  MOTORCYCLE = 'motorcycle',
  BICYCLE = 'bicycle',
  ON_FOOT = 'on_foot',
  HELICOPTER = 'helicopter',
  PLANE = 'plane'
}

export enum VehicleStatus {
  AVAILABLE = 'available',
  IN_USE = 'in_use',
  MAINTENANCE = 'maintenance',
  OUT_OF_SERVICE = 'out_of_service',
  EMERGENCY = 'emergency'
}

export enum DriverStatus {
  AVAILABLE = 'available',
  ON_DELIVERY = 'on_delivery',
  OFF_DUTY = 'off_duty',
  TRAINING = 'training',
  SUSPENDED = 'suspended'
}

export enum FacilityType {
  HOSPITAL = 'hospital',
  CLINIC = 'clinic',
  LABORATORY = 'laboratory',
  PHARMACY = 'pharmacy',
  BLOOD_BANK = 'blood_bank',
  MEDICAL_CENTER = 'medical_center',
  EMERGENCY_ROOM = 'emergency_room',
  INTENSIVE_CARE = 'intensive_care'
}

export enum PayloadType {
  MEDICATION = 'medication',
  BLOOD = 'blood',
  ORGANS = 'organs',
  TISSUE = 'tissue',
  LAB_SAMPLES = 'lab_samples',
  MEDICAL_DEVICES = 'medical_devices',
  VACCINES = 'vaccines',
  EMERGENCY_SUPPLIES = 'emergency_supplies'
}

export enum FragilityLevel {
  NONE = 'none',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  EXTREME = 'extreme'
}

export enum WaypointType {
  PICKUP = 'pickup',
  DELIVERY = 'delivery',
  TRANSFER = 'transfer',
  REST_STOP = 'rest_stop',
  REFUEL = 'refuel',
  MAINTENANCE = 'maintenance',
  CUSTOMS = 'customs'
}

export enum DataQuality {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
  UNKNOWN = 'unknown'
}

export enum ExcursionSeverity {
  MINOR = 'minor',
  MODERATE = 'moderate',
  MAJOR = 'major',
  CRITICAL = 'critical',
  EMERGENCY = 'emergency'
}

export enum ExcursionImpact {
  NONE = 'none',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum EntityType {
  PERSON = 'person',
  FACILITY = 'facility',
  VEHICLE = 'vehicle',
  SYSTEM = 'system',
  ORGANIZATION = 'organization'
}

export enum TransferMethod {
  HAND_TO_HAND = 'hand_to_hand',
  VEHICLE_TRANSFER = 'vehicle_transfer',
  FACILITY_DROP_OFF = 'facility_drop_off',
  SECURE_LOCKER = 'secure_locker',
  DIGITAL_TRANSFER = 'digital_transfer'
}

export enum ReportType {
  FDA_SUBMISSION = 'fda_submission',
  WHO_COMPLIANCE = 'who_compliance',
  CHAIN_OF_CUSTODY = 'chain_of_custody',
  TEMPERATURE_MONITORING = 'temperature_monitoring',
  DELIVERY_SUMMARY = 'delivery_summary',
  INCIDENT_REPORT = 'incident_report'
}

export enum RegulatoryBody {
  FDA = 'fda',
  WHO = 'who',
  CDC = 'cdc',
  EMA = 'ema',
  HEALTH_CANADA = 'health_canada',
  LOCAL_REGULATORY = 'local_regulatory'
}

export enum ReportStatus {
  DRAFT = 'draft',
  GENERATED = 'generated',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  UNDER_REVIEW = 'under_review'
}

export enum RequirementCategory {
  TEMPERATURE_CONTROL = 'temperature_control',
  CHAIN_OF_CUSTODY = 'chain_of_custody',
  DOCUMENTATION = 'documentation',
  SAFETY = 'safety',
  QUALITY = 'quality',
  SECURITY = 'security'
}

export enum RequirementPriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

export enum ExceptionType {
  TEMPERATURE_EXCURSION = 'temperature_excursion',
  DELIVERY_DELAY = 'delivery_delay',
  ROUTE_DEVIATION = 'route_deviation',
  VEHICLE_FAILURE = 'vehicle_failure',
  WEATHER_IMPACT = 'weather_impact',
  TRAFFIC_DELAY = 'traffic_delay',
  SECURITY_INCIDENT = 'security_incident',
  MEDICAL_EMERGENCY = 'medical_emergency'
}

export enum ExceptionSeverity {
  MINOR = 'minor',
  MODERATE = 'moderate',
  MAJOR = 'major',
  CRITICAL = 'critical',
  EMERGENCY = 'emergency'
}

export enum ActionType {
  NOTIFICATION = 'notification',
  REROUTING = 'rerouting',
  BACKUP_VEHICLE = 'backup_vehicle',
  EMERGENCY_CONTACT = 'emergency_contact',
  QUALITY_ASSESSMENT = 'quality_assessment',
  DOCUMENTATION_UPDATE = 'documentation_update'
}

export enum ActionStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  OVERDUE = 'overdue'
}

export enum EmergencyType {
  VEHICLE_FAILURE = 'vehicle_failure',
  MEDICAL_EMERGENCY = 'medical_emergency',
  SECURITY_THREAT = 'security_threat',
  NATURAL_DISASTER = 'natural_disaster',
  TRAFFIC_ACCIDENT = 'traffic_accident',
  WEATHER_EMERGENCY = 'weather_emergency'
}

export enum EmergencySeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
  CATASTROPHIC = 'catastrophic'
}

export enum EmergencyStatus {
  ACTIVE = 'active',
  RESOLVING = 'resolving',
  RESOLVED = 'resolved',
  ESCALATED = 'escalated'
}

export enum IntegrationSystemType {
  HOSPITAL_INFORMATION_SYSTEM = 'hospital_information_system',
  INVENTORY_MANAGEMENT = 'inventory_management',
  ELECTRONIC_HEALTH_RECORD = 'electronic_health_record',
  LABORATORY_INFORMATION_SYSTEM = 'laboratory_information_system',
  PHARMACY_SYSTEM = 'pharmacy_system'
}

export enum IntegrationStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ERROR = 'error',
  MAINTENANCE = 'maintenance',
  TESTING = 'testing'
}

export enum WeatherProvider {
  OPENWEATHER = 'openweather',
  WEATHERAPI = 'weatherapi',
  ACCUWEATHER = 'accuweather',
  NOAA = 'noaa',
  CUSTOM = 'custom'
}

// Utility Interfaces
export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  coordinates?: GeoLocation;
}

export interface ContactPerson {
  name: string;
  title: string;
  phone: string;
  email: string;
  availability: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  emergencyPhone?: string;
  pager?: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  priority: number;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
  timestamp?: Date;
}

export interface OperatingHours {
  monday: TimeRange;
  tuesday: TimeRange;
  wednesday: TimeRange;
  thursday: TimeRange;
  friday: TimeRange;
  saturday: TimeRange;
  sunday: TimeRange;
  holidays: HolidaySchedule[];
}

export interface TimeRange {
  open: string; // HH:MM
  close: string; // HH:MM
  closed: boolean;
}

export interface HolidaySchedule {
  date: Date;
  name: string;
  closed: boolean;
  specialHours?: TimeRange;
}

export interface Certification {
  type: string;
  issuer: string;
  issueDate: Date;
  expiryDate: Date;
  certificateNumber: string;
  status: 'active' | 'expired' | 'pending' | 'revoked';
}

export interface VehicleEquipment {
  type: string;
  model: string;
  status: 'operational' | 'maintenance' | 'failed';
  lastMaintenance: Date;
  nextMaintenance: Date;
}

export interface MaintenanceRecord {
  id: string;
  type: string;
  description: string;
  performedAt: Date;
  performedBy: string;
  cost: number;
  nextMaintenance: Date;
  notes: string;
}

export interface VehicleCertification {
  type: string;
  issuer: string;
  issueDate: Date;
  expiryDate: Date;
  status: 'active' | 'expired' | 'pending';
}

export interface InsuranceInfo {
  provider: string;
  policyNumber: string;
  coverage: number;
  expiryDate: Date;
  deductible: number;
}

export interface TrafficCondition {
  type: string;
  severity: 'low' | 'medium' | 'high';
  location: GeoLocation;
  description: string;
  estimatedDelay: number; // minutes
}

export interface WeatherCondition {
  type: string;
  severity: 'low' | 'medium' | 'high';
  location: GeoLocation;
  description: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  visibility: number;
}

export interface RouteRestriction {
  type: string;
  description: string;
  location: GeoLocation;
  impact: 'low' | 'medium' | 'high';
  alternativeRoute?: string;
}

export interface AlternativeRoute {
  id: string;
  waypoints: RouteWaypoint[];
  totalDistance: number;
  estimatedDuration: number;
  reason: string;
}

export interface RouteOptimizationFactor {
  factor: string;
  weight: number;
  description: string;
}

export interface WaypointActivity {
  type: string;
  description: string;
  duration: number; // minutes
  required: boolean;
}

export interface AlertChannel {
  type: 'email' | 'sms' | 'push' | 'webhook';
  destination: string;
  enabled: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface EscalationPolicy {
  levels: EscalationLevel[];
  timeout: number; // minutes
  maxEscalations: number;
}

export interface EscalationLevel {
  level: number;
  timeout: number; // minutes
  contacts: string[];
  actions: string[];
}

export interface ExcursionAction {
  type: string;
  description: string;
  assignedTo: string;
  dueDate: Date;
  completed: boolean;
  completedAt?: Date;
}

export interface Witness {
  name: string;
  title: string;
  organization: string;
  contactInfo: ContactInfo;
  signature: DigitalSignature;
}

export interface Attachment {
  id: string;
  type: string;
  filename: string;
  size: number;
  mimeType: string;
  url: string;
  uploadedAt: Date;
  uploadedBy: string;
}

export interface CertificateInfo {
  issuer: string;
  subject: string;
  serialNumber: string;
  validFrom: Date;
  validTo: Date;
  algorithm: string;
}

export interface ReportSection {
  id: string;
  name: string;
  type: 'text' | 'table' | 'chart' | 'attachment';
  required: boolean;
  content: any;
  validationRules: ValidationRule[];
}

export interface ValidationRule {
  field: string;
  rule: string;
  parameters: any[];
  message: string;
}

export interface ReportContent {
  sections: Record<string, any>;
  metadata: Record<string, any>;
  generatedAt: Date;
  version: string;
}

export interface ComplianceCriteria {
  criterion: string;
  requirement: string;
  verification: string;
  evidence: string[];
}

export interface ExceptionResolution {
  resolvedAt: Date;
  resolvedBy: string;
  resolution: string;
  actions: string[];
  lessonsLearned: string;
  preventiveMeasures: string[];
}

export interface IntegrationCredentials {
  apiKey: string;
  secretKey?: string;
  username?: string;
  password?: string;
  token?: string;
  certificate?: string;
}

export interface IntegrationCapability {
  name: string;
  description: string;
  enabled: boolean;
  lastUsed?: Date;
}

export interface WeatherCapability {
  name: string;
  description: string;
  enabled: boolean;
  updateFrequency: number; // minutes
}

export interface RateLimit {
  requestsPerMinute: number;
  requestsPerHour: number;
  requestsPerDay: number;
  currentUsage: number;
  resetTime: Date;
}

// API Request/Response Types
export interface CreateDeliveryRequest {
  sourceFacilityId: string;
  destinationFacilityId: string;
  payload: Partial<MedicalPayload>;
  deliveryType: DeliveryType;
  priority: DeliveryPriority;
  temperatureRequirements: Partial<TemperatureRequirements>;
  estimatedDeliveryTime: Date;
  specialInstructions?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateDeliveryStatusRequest {
  status: DeliveryStatus;
  location?: GeoLocation;
  notes?: string;
  metadata?: Record<string, any>;
}

export interface CustodyTransferRequest {
  fromEntityId: string;
  toEntityId: string;
  transferLocation: GeoLocation;
  transferMethod: TransferMethod;
  notes?: string;
  attachments?: Partial<Attachment>[];
}

export interface ReportExceptionRequest {
  type: ExceptionType;
  severity: ExceptionSeverity;
  description: string;
  location: GeoLocation;
  impact: ExceptionImpact;
  actions?: Partial<ExceptionAction>[];
}

export interface GenerateComplianceReportRequest {
  reportType: ReportType;
  regulatoryBody: RegulatoryBody;
  templateId: string;
  dateRange: {
    start: Date;
    end: Date;
  };
  filters?: Record<string, any>;
}

export interface DeliveryQueryRequest {
  tenantId: string;
  status?: DeliveryStatus[];
  priority?: DeliveryPriority[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  facilities?: string[];
  vehicleTypes?: VehicleType[];
  temperatureSensitive?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface DeliveryQueryResponse {
  success: boolean;
  deliveries: MedicalDelivery[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  metadata: {
    queryTime: number;
    totalDeliveries: number;
    statusBreakdown: Record<DeliveryStatus, number>;
    priorityBreakdown: Record<DeliveryPriority, number>;
  };
}

export interface TemperatureLogQueryRequest {
  deliveryId: string;
  startTime: Date;
  endTime: Date;
  sensorIds?: string[];
  aggregation?: string;
  interval?: string;
}

export interface TemperatureLogQueryResponse {
  success: boolean;
  logs: TemperatureLog[];
  aggregation?: {
    type: string;
    data: Array<{
      timestamp: Date;
      min: number;
      max: number;
      mean: number;
      count: number;
    }>;
  };
  metadata: {
    queryTime: number;
    totalLogs: number;
    timeRange: {
      start: Date;
      end: Date;
    };
  };
}

export interface ComplianceReportQueryRequest {
  tenantId: string;
  reportType?: ReportType[];
  regulatoryBody?: RegulatoryBody[];
  status?: ReportStatus[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  page?: number;
  limit?: number;
}

export interface ComplianceReportQueryResponse {
  success: boolean;
  reports: ComplianceReport[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  metadata: {
    queryTime: number;
    totalReports: number;
    statusBreakdown: Record<ReportStatus, number>;
    typeBreakdown: Record<ReportType, number>;
  };
}

// Real-time Tracking Types
export interface DeliveryTrackingUpdate {
  deliveryId: string;
  timestamp: Date;
  location: GeoLocation;
  status: DeliveryStatus;
  estimatedArrival: Date;
  currentSpeed: number;
  remainingDistance: number;
  nextWaypoint: RouteWaypoint;
  alerts: DeliveryAlert[];
  metadata: Record<string, any>;
}

export interface DeliveryAlert {
  id: string;
  type: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  acknowledgedAt?: Date;
  acknowledgedBy?: string;
}

// Emergency Protocol Types
export interface EmergencyActivationRequest {
  deliveryId: string;
  emergencyType: EmergencyType;
  severity: EmergencySeverity;
  description: string;
  location: GeoLocation;
  immediateActions: string[];
  contacts: string[];
}

export interface EmergencyResponse {
  success: boolean;
  emergencyId: string;
  activatedAt: Date;
  protocols: EmergencyStep[];
  contacts: EmergencyContact[];
  estimatedResolutionTime: number; // minutes
  backupPlans: string[];
  message: string;
}

// Integration Response Types
export interface HospitalInventoryResponse {
  success: boolean;
  inventory: HospitalInventoryItem[];
  lastUpdated: Date;
  syncStatus: 'success' | 'partial' | 'failed';
  errors?: string[];
}

export interface HospitalInventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  location: string;
  status: 'available' | 'low' | 'out_of_stock';
  lastUpdated: Date;
}

export interface WeatherResponse {
  success: boolean;
  weather: WeatherData;
  forecast: WeatherForecast[];
  alerts: WeatherAlert[];
  lastUpdated: Date;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  conditions: string;
  location: GeoLocation;
  timestamp: Date;
}

export interface WeatherForecast {
  timestamp: Date;
  temperature: number;
  humidity: number;
  conditions: string;
  precipitation: number;
  windSpeed: number;
}

export interface WeatherAlert {
  type: string;
  severity: string;
  description: string;
  startTime: Date;
  endTime: Date;
  affectedAreas: GeoLocation[];
}

// Performance and Monitoring Types
export interface MedicalLogisticsMetrics {
  timestamp: Date;
  totalDeliveries: number;
  activeDeliveries: number;
  completedDeliveries: number;
  failedDeliveries: number;
  averageDeliveryTime: number; // minutes
  temperatureExcursions: number;
  complianceScore: number; // percentage
  emergencyActivations: number;
  vehicleUtilization: number; // percentage
  customerSatisfaction: number; // rating
}

export interface DeliveryPerformanceMetrics {
  deliveryId: string;
  onTimeDelivery: boolean;
  actualDeliveryTime: Date;
  estimatedDeliveryTime: Date;
  timeDeviation: number; // minutes
  routeEfficiency: number; // percentage
  temperatureCompliance: number; // percentage
  customerRating?: number;
  feedback?: string;
}
