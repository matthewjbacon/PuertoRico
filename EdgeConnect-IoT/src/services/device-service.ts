/**
 * EdgeConnect IoT Platform - Device Management Service
 * Comprehensive device management with CRUD operations, provisioning, and vertical-specific functionality
 */

import { v4 as uuidv4 } from 'uuid';
import * as Joi from 'joi';
import { 
  Device, 
  DeviceType, 
  DeviceStatus, 
  DeviceVertical, 
  MedicalDevice, 
  AgricultureDevice, 
  InfrastructureDevice,
  EdgeConnectError,
  ApiResponse,
  PaginatedResponse,
  DeepPartial
} from '@/types';
import { logger } from '@/utils/logger';
import { config } from '@/config';

/**
 * Device creation validation schema
 */
const deviceCreateSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  type: Joi.string().valid(...Object.values(DeviceType)).required(),
  vertical: Joi.string().valid(...Object.values(DeviceVertical)).required(),
  location: Joi.object({
    latitude: Joi.number().min(-90).max(90).required(),
    longitude: Joi.number().min(-180).max(180).required(),
    altitude: Joi.number().optional(),
    accuracy: Joi.number().positive().optional(),
  }).required(),
  metadata: Joi.object({
    manufacturer: Joi.string().required(),
    model: Joi.string().required(),
    serialNumber: Joi.string().required(),
    installationDate: Joi.date().iso().required(),
    maintenanceSchedule: Joi.object({
      maintenanceInterval: Joi.number().positive().required(),
      maintenanceType: Joi.string().required(),
    }).required(),
    regulatoryCompliance: Joi.array().items(Joi.object({
      standard: Joi.string().required(),
      version: Joi.string().required(),
      certificationDate: Joi.date().iso().required(),
      expiryDate: Joi.date().iso().required(),
    })).optional(),
    customFields: Joi.object().optional(),
  }).required(),
  capabilities: Joi.array().items(Joi.object({
    name: Joi.string().required(),
    version: Joi.string().required(),
    parameters: Joi.object().optional(),
    isEnabled: Joi.boolean().default(true),
  })).min(1).required(),
  firmwareVersion: Joi.string().required(),
  hardwareVersion: Joi.string().required(),
  tenantId: Joi.string().uuid().required(),
  parentDeviceId: Joi.string().uuid().optional(),
  meshNetworkId: Joi.string().uuid().optional(),
});

/**
 * Device update validation schema
 */
const deviceUpdateSchema = Joi.object({
  name: Joi.string().min(1).max(100).optional(),
  status: Joi.string().valid(...Object.values(DeviceStatus)).optional(),
  location: Joi.object({
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional(),
    altitude: Joi.number().optional(),
    accuracy: Joi.number().positive().optional(),
  }).optional(),
  metadata: Joi.object({
    manufacturer: Joi.string().optional(),
    model: Joi.string().optional(),
    serialNumber: Joi.string().optional(),
    installationDate: Joi.date().iso().optional(),
    maintenanceSchedule: Joi.object({
      lastMaintenance: Joi.date().iso().optional(),
      nextMaintenance: Joi.date().iso().optional(),
      maintenanceInterval: Joi.number().positive().optional(),
      maintenanceType: Joi.string().optional(),
    }).optional(),
    regulatoryCompliance: Joi.array().items(Joi.object({
      standard: Joi.string().required(),
      version: Joi.string().required(),
      certificationDate: Joi.date().iso().required(),
      expiryDate: Joi.date().iso().required(),
      status: Joi.string().valid('active', 'expired', 'pending').required(),
    })).optional(),
    customFields: Joi.object().optional(),
  }).optional(),
  capabilities: Joi.array().items(Joi.object({
    name: Joi.string().required(),
    version: Joi.string().required(),
    parameters: Joi.object().optional(),
    isEnabled: Joi.boolean().optional(),
  })).optional(),
  firmwareVersion: Joi.string().optional(),
  hardwareVersion: Joi.string().optional(),
  parentDeviceId: Joi.string().uuid().optional(),
  meshNetworkId: Joi.string().uuid().optional(),
});

/**
 * Device query validation schema
 */
const deviceQuerySchema = Joi.object({
  page: Joi.number().min(1).default(1),
  limit: Joi.number().min(1).max(100).default(20),
  type: Joi.string().valid(...Object.values(DeviceType)).optional(),
  vertical: Joi.string().valid(...Object.values(DeviceVertical)).optional(),
  status: Joi.string().valid(...Object.values(DeviceStatus)).optional(),
  tenantId: Joi.string().uuid().optional(),
  search: Joi.string().min(1).max(100).optional(),
  sortBy: Joi.string().valid('name', 'createdAt', 'lastSeen', 'status').default('createdAt'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

/**
 * Device Management Service
 * Handles all device-related operations including CRUD, provisioning, and monitoring
 */
export class DeviceService {
  private logger = logger.child('device-service');
  private devices: Map<string, Device> = new Map(); // In-memory storage for demo

  constructor() {
    this.logger.info('Device service initialized');
  }

  /**
   * Create a new device
   * @param deviceData - Device creation data
   * @param userId - User creating the device
   */
  public async createDevice(deviceData: any, userId: string): Promise<ApiResponse<Device>> {
    const startTime = Date.now();
    
    try {
      this.logger.info('Creating new device', { userId, deviceData: { name: deviceData.name, type: deviceData.type } });

      // Validate input data
      const { error, value } = deviceCreateSchema.validate(deviceData);
      if (error) {
        throw new EdgeConnectError(
          `Device validation failed: ${error.message}`,
          'DEVICE_VALIDATION_ERROR',
          400,
          error.details
        );
      }

      // Check if device with same serial number already exists
      const existingDevice = await this.findDeviceBySerialNumber(value.metadata.serialNumber);
      if (existingDevice) {
        throw new EdgeConnectError(
          `Device with serial number ${value.metadata.serialNumber} already exists`,
          'DEVICE_DUPLICATE_SERIAL',
          409
        );
      }

      // Create device object
      const device: Device = {
        id: uuidv4(),
        deviceId: this.generateDeviceId(value.type, value.vertical),
        ...value,
        status: DeviceStatus.PROVISIONING,
        lastSeen: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        version: 1,
      };

      // Add vertical-specific properties
      const enrichedDevice = await this.enrichDeviceWithVerticalData(device);

      // Store device
      this.devices.set(device.id, enrichedDevice);

      // Best-effort persist to Postgres for telemetry correlation
      await this.persistDevice(enrichedDevice).catch((e) => this.logger.warn('DB persist failed (non-fatal)', { error: (e as Error).message }));

      // Log device creation
      this.logger.deviceInfo('Device created successfully', device.id, {
        deviceType: device.type,
        vertical: device.vertical,
        tenantId: device.tenantId,
      });

      // Emit device created event (for real-time updates)
      this.emitDeviceEvent('device:created', enrichedDevice);

      const duration = Date.now() - startTime;
      this.logger.performance('Device creation', duration, { deviceId: device.id });

      return {
        success: true,
        data: enrichedDevice,
        message: 'Device created successfully',
        timestamp: new Date(),
        requestId: uuidv4(),
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error('Failed to create device', error, { duration, userId, deviceData });
      
      if (error instanceof EdgeConnectError) {
        throw error;
      }

      throw new EdgeConnectError(
        `Failed to create device: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'DEVICE_CREATION_ERROR',
        500,
        error
      );
    }
  }

  /**
   * Get device by ID
   * @param deviceId - Device identifier
   * @param userId - User requesting the device
   */
  public async getDeviceById(deviceId: string, userId: string): Promise<ApiResponse<Device>> {
    try {
      this.logger.debug('Getting device by ID', { deviceId, userId });

      const device = this.devices.get(deviceId);
      if (!device) {
        throw new EdgeConnectError(
          `Device with ID ${deviceId} not found`,
          'DEVICE_NOT_FOUND',
          404
        );
      }

      // Check if user has access to this device (tenant-based access control)
      if (!this.hasDeviceAccess(userId, device)) {
        throw new EdgeConnectError(
          'Access denied to device',
          'DEVICE_ACCESS_DENIED',
          403
        );
      }

      return {
        success: true,
        data: device,
        timestamp: new Date(),
        requestId: uuidv4(),
      };
    } catch (error) {
      this.logger.error('Failed to get device by ID', error, { deviceId, userId });
      
      if (error instanceof EdgeConnectError) {
        throw error;
      }

      throw new EdgeConnectError(
        `Failed to get device: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'DEVICE_RETRIEVAL_ERROR',
        500,
        error
      );
    }
  }

  /**
   * Get devices with pagination and filtering
   * @param query - Query parameters
   * @param userId - User requesting the devices
   */
  public async getDevices(query: any, userId: string): Promise<PaginatedResponse<Device>> {
    try {
      this.logger.debug('Getting devices with query', { query, userId });

      // Validate query parameters
      const { error, value } = deviceQuerySchema.validate(query);
      if (error) {
        throw new EdgeConnectError(
          `Query validation failed: ${error.message}`,
          'QUERY_VALIDATION_ERROR',
          400,
          error.details
        );
      }

      // Filter devices based on query parameters
      let filteredDevices = Array.from(this.devices.values());

      // Apply filters
      if (value.type) {
        filteredDevices = filteredDevices.filter(d => d.type === value.type);
      }

      if (value.vertical) {
        filteredDevices = filteredDevices.filter(d => d.vertical === value.vertical);
      }

      if (value.status) {
        filteredDevices = filteredDevices.filter(d => d.status === value.status);
      }

      if (value.tenantId) {
        filteredDevices = filteredDevices.filter(d => d.tenantId === value.tenantId);
      }

      if (value.search) {
        const searchLower = value.search.toLowerCase();
        filteredDevices = filteredDevices.filter(d => 
          d.name.toLowerCase().includes(searchLower) ||
          d.deviceId.toLowerCase().includes(searchLower) ||
          d.metadata.serialNumber.toLowerCase().includes(searchLower)
        );
      }

      // Apply sorting
      filteredDevices.sort((a, b) => {
        const aValue = a[value.sortBy as keyof Device];
        const bValue = b[value.sortBy as keyof Device];
        
        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return value.sortOrder === 'asc' 
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }
        
        if (aValue instanceof Date && bValue instanceof Date) {
          return value.sortOrder === 'asc' 
            ? aValue.getTime() - bValue.getTime()
            : bValue.getTime() - aValue.getTime();
        }
        
        return 0;
      });

      // Apply pagination
      const total = filteredDevices.length;
      const totalPages = Math.ceil(total / value.limit);
      const startIndex = (value.page - 1) * value.limit;
      const endIndex = startIndex + value.limit;
      const paginatedDevices = filteredDevices.slice(startIndex, endIndex);

      return {
        success: true,
        data: paginatedDevices,
        timestamp: new Date(),
        requestId: uuidv4(),
        pagination: {
          page: value.page,
          limit: value.limit,
          total,
          totalPages,
          hasNext: value.page < totalPages,
          hasPrev: value.page > 1,
        },
      };
    } catch (error) {
      this.logger.error('Failed to get devices', error, { query, userId });
      
      if (error instanceof EdgeConnectError) {
        throw error;
      }

      throw new EdgeConnectError(
        `Failed to get devices: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'DEVICE_RETRIEVAL_ERROR',
        500,
        error
      );
    }
  }

  /**
   * Update device
   * @param deviceId - Device identifier
   * @param updateData - Device update data
   * @param userId - User updating the device
   */
  public async updateDevice(deviceId: string, updateData: any, userId: string): Promise<ApiResponse<Device>> {
    const startTime = Date.now();
    
    try {
      this.logger.info('Updating device', { deviceId, userId, updateData });

      // Validate update data
      const { error, value } = deviceUpdateSchema.validate(updateData);
      if (error) {
        throw new EdgeConnectError(
          `Update validation failed: ${error.message}`,
          'DEVICE_UPDATE_VALIDATION_ERROR',
          400,
          error.details
        );
      }

      // Get existing device
      const existingDevice = this.devices.get(deviceId);
      if (!existingDevice) {
        throw new EdgeConnectError(
          `Device with ID ${deviceId} not found`,
          'DEVICE_NOT_FOUND',
          404
        );
      }

      // Check access control
      if (!this.hasDeviceAccess(userId, existingDevice)) {
        throw new EdgeConnectError(
          'Access denied to device',
          'DEVICE_ACCESS_DENIED',
          403
        );
      }

      // Update device
      const updatedDevice: Device = {
        ...existingDevice,
        ...value,
        updatedAt: new Date(),
        version: existingDevice.version + 1,
      };

      // Update lastSeen if status is being updated to online
      if (value.status === DeviceStatus.ONLINE) {
        updatedDevice.lastSeen = new Date();
      }

      // Store updated device
      this.devices.set(deviceId, updatedDevice);

      // Best-effort persist update
      await this.updatePersistedDevice(updatedDevice).catch((e) => this.logger.warn('DB update failed (non-fatal)', { error: (e as Error).message }));

      // Log device update
      this.logger.deviceInfo('Device updated successfully', deviceId, {
        updatedFields: Object.keys(value),
        userId,
      });

      // Emit device updated event
      this.emitDeviceEvent('device:updated', updatedDevice);

      const duration = Date.now() - startTime;
      this.logger.performance('Device update', duration, { deviceId });

      return {
        success: true,
        data: updatedDevice,
        message: 'Device updated successfully',
        timestamp: new Date(),
        requestId: uuidv4(),
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error('Failed to update device', error, { duration, deviceId, userId });
      
      if (error instanceof EdgeConnectError) {
        throw error;
      }

      throw new EdgeConnectError(
        `Failed to update device: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'DEVICE_UPDATE_ERROR',
        500,
        error
      );
    }
  }

  /**
   * Delete device
   * @param deviceId - Device identifier
   * @param userId - User deleting the device
   */
  public async deleteDevice(deviceId: string, userId: string): Promise<ApiResponse<void>> {
    try {
      this.logger.info('Deleting device', { deviceId, userId });

      // Get existing device
      const existingDevice = this.devices.get(deviceId);
      if (!existingDevice) {
        throw new EdgeConnectError(
          `Device with ID ${deviceId} not found`,
          'DEVICE_NOT_FOUND',
          404
        );
      }

      // Check access control
      if (!this.hasDeviceAccess(userId, existingDevice)) {
        throw new EdgeConnectError(
          'Access denied to device',
          'DEVICE_ACCESS_DENIED',
          403
        );
      }

      // Soft delete - mark as inactive
      const deletedDevice: Device = {
        ...existingDevice,
        isActive: false,
        updatedAt: new Date(),
        version: existingDevice.version + 1,
      };

      this.devices.set(deviceId, deletedDevice);

      await this.softDeletePersistedDevice(deletedDevice.id).catch((e) => this.logger.warn('DB soft delete failed (non-fatal)', { error: (e as Error).message }));

      // Log device deletion
      this.logger.deviceInfo('Device deleted successfully', deviceId, { userId });

      // Emit device deleted event
      this.emitDeviceEvent('device:deleted', deletedDevice);

      return {
        success: true,
        message: 'Device deleted successfully',
        timestamp: new Date(),
        requestId: uuidv4(),
      };
    } catch (error) {
      this.logger.error('Failed to delete device', error, { deviceId, userId });
      
      if (error instanceof EdgeConnectError) {
        throw error;
      }

      throw new EdgeConnectError(
        `Failed to delete device: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'DEVICE_DELETION_ERROR',
        500,
        error
      );
    }
  }

  /**
   * Update device status
   * @param deviceId - Device identifier
   * @param status - New status
   * @param metadata - Additional metadata
   */
  public async updateDeviceStatus(deviceId: string, status: DeviceStatus, metadata?: Record<string, any>): Promise<void> {
    try {
      const device = this.devices.get(deviceId);
      if (!device) {
        throw new EdgeConnectError(
          `Device with ID ${deviceId} not found`,
          'DEVICE_NOT_FOUND',
          404
        );
      }

      // Update status and lastSeen
      device.status = status;
      device.lastSeen = new Date();
      device.updatedAt = new Date();
      device.version += 1;

      // Store updated device
      this.devices.set(deviceId, device);

      // Log status update
      this.logger.deviceInfo('Device status updated', deviceId, {
        status,
        metadata,
      });

      // Emit status change event
      this.emitDeviceEvent('device:status_changed', device);
    } catch (error) {
      this.logger.deviceError('Failed to update device status', deviceId, error);
      throw error;
    }
  }

  /**
   * Get device statistics
   * @param tenantId - Tenant identifier
   */
  public async getDeviceStatistics(tenantId: string): Promise<any> {
    try {
      const tenantDevices = Array.from(this.devices.values()).filter(d => d.tenantId === tenantId);
      
      const stats = {
        total: tenantDevices.length,
        byStatus: {} as Record<DeviceStatus, number>,
        byType: {} as Record<DeviceType, number>,
        byVertical: {} as Record<DeviceVertical, number>,
        onlineCount: 0,
        offlineCount: 0,
        maintenanceCount: 0,
        errorCount: 0,
      };

      // Count by status
      tenantDevices.forEach(device => {
        stats.byStatus[device.status] = (stats.byStatus[device.status] || 0) + 1;
        stats.byType[device.type] = (stats.byType[device.type] || 0) + 1;
        stats.byVertical[device.vertical] = (stats.byVertical[device.vertical] || 0) + 1;
      });

      // Calculate specific counts
      stats.onlineCount = stats.byStatus[DeviceStatus.ONLINE] || 0;
      stats.offlineCount = stats.byStatus[DeviceStatus.OFFLINE] || 0;
      stats.maintenanceCount = stats.byStatus[DeviceStatus.MAINTENANCE] || 0;
      stats.errorCount = stats.byStatus[DeviceStatus.ERROR] || 0;

      return stats;
    } catch (error) {
      this.logger.error('Failed to get device statistics', error, { tenantId });
      throw error;
    }
  }

  /**
   * Find device by serial number
   * @param serialNumber - Device serial number
   */
  private async findDeviceBySerialNumber(serialNumber: string): Promise<Device | null> {
    for (const device of this.devices.values()) {
      if (device.metadata.serialNumber === serialNumber) {
        return device;
      }
    }
    return null;
  }

  /**
   * Generate unique device ID
   * @param type - Device type
   * @param vertical - Device vertical
   */
  private generateDeviceId(type: DeviceType, vertical: DeviceVertical): string {
    const prefix = `${vertical.substring(0, 3).toUpperCase()}_${type.substring(0, 3).toUpperCase()}`;
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}_${timestamp}_${random}`.toUpperCase();
  }

  /**
   * Enrich device with vertical-specific data
   * @param device - Base device object
   */
  private async enrichDeviceWithVerticalData(device: Device): Promise<Device> {
    switch (device.vertical) {
      case DeviceVertical.MEDICAL_LOGISTICS:
        return this.enrichMedicalDevice(device);
      case DeviceVertical.PRECISION_AGRICULTURE:
        return this.enrichAgricultureDevice(device);
      case DeviceVertical.CRITICAL_INFRASTRUCTURE:
        return this.enrichInfrastructureDevice(device);
      default:
        return device;
    }
  }

  /**
   * Enrich medical device with specific properties
   * @param device - Base device object
   */
  private enrichMedicalDevice(device: Device): MedicalDevice {
    const medicalDevice = device as MedicalDevice;
    
    medicalDevice.medicalCapabilities = device.capabilities
      .filter(cap => ['temperature_monitoring', 'humidity_monitoring', 'location_tracking', 'vibration_monitoring'].includes(cap.name))
      .map(cap => ({
        type: cap.name as any,
        accuracy: 0.1, // Default accuracy
        range: { min: -40, max: 80, unit: '°C' }, // Default range
      }));

    medicalDevice.temperatureThresholds = {
      criticalMin: config.get<number>('medical.tempThresholdMin'),
      criticalMax: config.get<number>('medical.tempThresholdMax'),
      warningMin: config.get<number>('medical.tempThresholdMin') + 1,
      warningMax: config.get<number>('medical.tempThresholdMax') - 1,
      unit: '°C',
    };

    medicalDevice.chainOfCustody = [];

    return medicalDevice;
  }

  /**
   * Enrich agriculture device with specific properties
   * @param device - Base device object
   */
  private enrichAgricultureDevice(device: Device): AgricultureDevice {
    const agricultureDevice = device as AgricultureDevice;
    
    agricultureDevice.agricultureCapabilities = device.capabilities
      .filter(cap => ['soil_moisture', 'soil_ph', 'soil_temperature', 'air_temperature', 'humidity', 'light_intensity'].includes(cap.name))
      .map(cap => ({
        type: cap.name as any,
        accuracy: 0.05, // Default accuracy
        range: { min: 0, max: 100, unit: '%' }, // Default range
      }));

    agricultureDevice.soilConditions = {
      moisture: 0.5,
      ph: 6.5,
      temperature: 20,
      nitrogen: 0,
      phosphorus: 0,
      potassium: 0,
      organicMatter: 0,
    };

    agricultureDevice.equipmentMonitoring = {
      equipmentId: '',
      equipmentType: '',
      lastMaintenance: new Date(),
      nextMaintenance: new Date(Date.now() + config.get<number>('agriculture.equipmentMaintenanceInterval') * 1000),
      operatingHours: 0,
      performanceMetrics: {},
    };

    return agricultureDevice;
  }

  /**
   * Enrich infrastructure device with specific properties
   * @param device - Base device object
   */
  private enrichInfrastructureDevice(device: Device): InfrastructureDevice {
    const infrastructureDevice = device as InfrastructureDevice;
    
    infrastructureDevice.infrastructureCapabilities = device.capabilities
      .filter(cap => ['voltage_monitoring', 'current_monitoring', 'power_factor', 'frequency_monitoring', 'temperature_monitoring', 'pressure_monitoring'].includes(cap.name))
      .map(cap => ({
        type: cap.name as any,
        accuracy: 0.01, // Default accuracy
        range: { min: 0, max: 1000, unit: 'V' }, // Default range
      }));

    infrastructureDevice.safetyMetrics = {
      safetyScore: 1.0,
      riskLevel: 'low',
      lastInspection: new Date(),
      nextInspection: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      complianceStatus: 'compliant',
    };

    infrastructureDevice.regulatoryReporting = {
      agency: 'EPA',
      reportType: 'monthly',
      frequency: 'monthly',
      lastReported: new Date(),
      nextReportDue: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      complianceStatus: 'compliant',
    };

    return infrastructureDevice;
  }

  /**
   * Check if user has access to device
   * @param userId - User identifier
   * @param device - Device object
   */
  private hasDeviceAccess(userId: string, device: Device): boolean {
    // TODO: Implement proper access control based on user roles and permissions
    // For now, allow access if user belongs to the same tenant
    return true; // Simplified for demo
  }

  /**
   * Emit device event for real-time updates
   * @param event - Event name
   * @param device - Device data
   */
  private emitDeviceEvent(event: string, device: Device): void {
    // Emit via internal realtime bus; server will bridge to Socket.io/MQTT
    try {
      const { realtime } = require('@/server/realtime');
      switch (event) {
        case 'device:created':
        case 'device:updated':
        case 'device:deleted':
        case 'device:status_changed':
          realtime.publish({ type: event, device });
          break;
        default:
          break;
      }
    } catch (e) {
      // Fallback to log if realtime not available (e.g., in tests)
      this.logger.debug('Realtime bridge unavailable; event logged only', { event, deviceId: device.id });
    }
    this.logger.debug('Device event emitted', { event, deviceId: device.id });
  }

  private async persistDevice(device: Device): Promise<void> {
    try {
      const { Pool } = await import('pg');
      const { config } = await import('@/config');
      const pg = config.get<any>('database.postgres');
      const pool = new Pool({
        host: pg.host,
        port: pg.port,
        database: pg.database,
        user: pg.username,
        password: pg.password,
        ssl: pg.ssl ? { rejectUnauthorized: false } : undefined,
        max: pg.pool?.max ?? 5,
      });
      await pool.query(
        `INSERT INTO devices (
          id, device_id, name, type, vertical, status, tenant_id, metadata, capabilities, location,
          last_seen, firmware_version, hardware_version, is_active, version
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15
        ) ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          status = EXCLUDED.status,
          metadata = EXCLUDED.metadata,
          capabilities = EXCLUDED.capabilities,
          location = EXCLUDED.location,
          last_seen = EXCLUDED.last_seen,
          firmware_version = EXCLUDED.firmware_version,
          hardware_version = EXCLUDED.hardware_version,
          is_active = EXCLUDED.is_active,
          version = EXCLUDED.version,
          updated_at = NOW()
        `,
        [
          device.id,
          device.deviceId,
          device.name,
          device.type,
          device.vertical,
          device.status,
          device.tenantId,
          JSON.stringify(device.metadata),
          JSON.stringify(device.capabilities),
          JSON.stringify(device.location),
          device.lastSeen,
          device.firmwareVersion,
          device.hardwareVersion,
          device.isActive,
          device.version,
        ]
      );
      await pool.end();
    } catch (error) {
      throw error;
    }
  }

  private async updatePersistedDevice(device: Device): Promise<void> {
    return this.persistDevice(device);
  }

  private async softDeletePersistedDevice(id: string): Promise<void> {
    try {
      const { Pool } = await import('pg');
      const { config } = await import('@/config');
      const pg = config.get<any>('database.postgres');
      const pool = new Pool({
        host: pg.host,
        port: pg.port,
        database: pg.database,
        user: pg.username,
        password: pg.password,
        ssl: pg.ssl ? { rejectUnauthorized: false } : undefined,
        max: pg.pool?.max ?? 5,
      });
      await pool.query('UPDATE devices SET is_active = FALSE, updated_at = NOW() WHERE id = $1', [id]);
      await pool.end();
    } catch (error) {
      throw error;
    }
  }
}

// Export device service instance
export const deviceService = new DeviceService();

// Export device service class for testing
export default DeviceService;
