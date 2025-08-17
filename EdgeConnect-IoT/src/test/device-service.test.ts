/**
 * EdgeConnect IoT Platform - Device Service Tests
 * Comprehensive test coverage for device management functionality
 */

import { DeviceService } from '@/services/device-service';
import { DeviceType, DeviceVertical, DeviceStatus, EdgeConnectError } from '@/types';

// Mock logger
jest.mock('@/utils/logger', () => ({
  logger: {
    child: jest.fn(() => ({
      info: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
      warn: jest.fn(),
      deviceInfo: jest.fn(),
      deviceError: jest.fn(),
      performance: jest.fn(),
    })),
  },
}));

// Mock config
jest.mock('@/config', () => ({
  config: {
    get: jest.fn((key: string) => {
      const configValues: Record<string, any> = {
        'medical.tempThresholdMin': 2,
        'medical.tempThresholdMax': 8,
        'agriculture.equipmentMaintenanceInterval': 86400,
      };
      return configValues[key];
    }),
  },
}));

describe('DeviceService', () => {
  let deviceService: DeviceService;
  const mockUserId = 'test-user-id';
  const mockTenantId = 'test-tenant-id';

  beforeEach(() => {
    deviceService = new DeviceService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createDevice', () => {
    const validDeviceData = {
      name: 'Test Medical Device',
      type: DeviceType.MEDICAL_SENSOR,
      vertical: DeviceVertical.MEDICAL_LOGISTICS,
      location: {
        latitude: 40.7128,
        longitude: -74.0060,
        altitude: 10,
        accuracy: 5,
      },
      metadata: {
        manufacturer: 'Test Manufacturer',
        model: 'TM-1000',
        serialNumber: 'SN123456789',
        installationDate: new Date('2024-01-01'),
        maintenanceSchedule: {
          maintenanceInterval: 86400,
          maintenanceType: 'preventive',
        },
        regulatoryCompliance: [
          {
            standard: 'FDA',
            version: '1.0',
            certificationDate: new Date('2024-01-01'),
            expiryDate: new Date('2025-01-01'),
          },
        ],
        customFields: {},
      },
      capabilities: [
        {
          name: 'temperature_monitoring',
          version: '1.0',
          parameters: { unit: 'celsius' },
          isEnabled: true,
        },
      ],
      firmwareVersion: '1.0.0',
      hardwareVersion: '1.0.0',
      tenantId: mockTenantId,
    };

    it('should create a medical device successfully', async () => {
      const result = await deviceService.createDevice(validDeviceData, mockUserId);

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data.name).toBe(validDeviceData.name);
      expect(result.data.type).toBe(DeviceType.MEDICAL_SENSOR);
      expect(result.data.vertical).toBe(DeviceVertical.MEDICAL_LOGISTICS);
      expect(result.data.status).toBe(DeviceStatus.PROVISIONING);
      expect(result.data.deviceId).toMatch(/^MED_MED_/);
      expect(result.data.medicalCapabilities).toBeDefined();
      expect(result.data.temperatureThresholds).toBeDefined();
    });

    it('should create an agriculture device successfully', async () => {
      const agricultureDeviceData = {
        ...validDeviceData,
        type: DeviceType.AGRICULTURE_SENSOR,
        vertical: DeviceVertical.PRECISION_AGRICULTURE,
        capabilities: [
          {
            name: 'soil_moisture',
            version: '1.0',
            parameters: { unit: 'percentage' },
            isEnabled: true,
          },
        ],
      };

      const result = await deviceService.createDevice(agricultureDeviceData, mockUserId);

      expect(result.success).toBe(true);
      expect(result.data.vertical).toBe(DeviceVertical.PRECISION_AGRICULTURE);
      expect(result.data.deviceId).toMatch(/^AGR_AGR_/);
      expect(result.data.agricultureCapabilities).toBeDefined();
      expect(result.data.soilConditions).toBeDefined();
    });

    it('should create an infrastructure device successfully', async () => {
      const infrastructureDeviceData = {
        ...validDeviceData,
        type: DeviceType.INFRASTRUCTURE_SENSOR,
        vertical: DeviceVertical.CRITICAL_INFRASTRUCTURE,
        capabilities: [
          {
            name: 'voltage_monitoring',
            version: '1.0',
            parameters: { unit: 'volts' },
            isEnabled: true,
          },
        ],
      };

      const result = await deviceService.createDevice(infrastructureDeviceData, mockUserId);

      expect(result.success).toBe(true);
      expect(result.data.vertical).toBe(DeviceVertical.CRITICAL_INFRASTRUCTURE);
      expect(result.data.deviceId).toMatch(/^INF_INF_/);
      expect(result.data.infrastructureCapabilities).toBeDefined();
      expect(result.data.safetyMetrics).toBeDefined();
    });

    it('should reject device with invalid type', async () => {
      const invalidDeviceData = {
        ...validDeviceData,
        type: 'invalid_type',
      };

      await expect(deviceService.createDevice(invalidDeviceData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });

    it('should reject device with invalid vertical', async () => {
      const invalidDeviceData = {
        ...validDeviceData,
        vertical: 'invalid_vertical',
      };

      await expect(deviceService.createDevice(invalidDeviceData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });

    it('should reject device with invalid location coordinates', async () => {
      const invalidDeviceData = {
        ...validDeviceData,
        location: {
          latitude: 100, // Invalid latitude
          longitude: -74.0060,
        },
      };

      await expect(deviceService.createDevice(invalidDeviceData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });

    it('should reject device with missing required fields', async () => {
      const invalidDeviceData = {
        name: 'Test Device',
        // Missing other required fields
      };

      await expect(deviceService.createDevice(invalidDeviceData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });

    it('should reject device with empty capabilities array', async () => {
      const invalidDeviceData = {
        ...validDeviceData,
        capabilities: [],
      };

      await expect(deviceService.createDevice(invalidDeviceData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });
  });

  describe('getDeviceById', () => {
    let createdDevice: any;

    beforeEach(async () => {
      const deviceData = {
        name: 'Test Device',
        type: DeviceType.MEDICAL_SENSOR,
        vertical: DeviceVertical.MEDICAL_LOGISTICS,
        location: { latitude: 40.7128, longitude: -74.0060 },
        metadata: {
          manufacturer: 'Test Manufacturer',
          model: 'TM-1000',
          serialNumber: 'SN123456789',
          installationDate: new Date('2024-01-01'),
          maintenanceSchedule: {
            maintenanceInterval: 86400,
            maintenanceType: 'preventive',
          },
          customFields: {},
        },
        capabilities: [
          {
            name: 'temperature_monitoring',
            version: '1.0',
            parameters: { unit: 'celsius' },
            isEnabled: true,
          },
        ],
        firmwareVersion: '1.0.0',
        hardwareVersion: '1.0.0',
        tenantId: mockTenantId,
      };

      const result = await deviceService.createDevice(deviceData, mockUserId);
      createdDevice = result.data;
    });

    it('should retrieve device by ID successfully', async () => {
      const result = await deviceService.getDeviceById(createdDevice.id, mockUserId);

      expect(result.success).toBe(true);
      expect(result.data.id).toBe(createdDevice.id);
      expect(result.data.name).toBe(createdDevice.name);
    });

    it('should throw error for non-existent device', async () => {
      const nonExistentId = 'non-existent-id';

      await expect(deviceService.getDeviceById(nonExistentId, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });

    it('should throw error for invalid device ID format', async () => {
      const invalidId = '';

      await expect(deviceService.getDeviceById(invalidId, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });
  });

  describe('getDevices', () => {
    beforeEach(async () => {
      // Create multiple devices for testing
      const deviceTypes = [
        { type: DeviceType.MEDICAL_SENSOR, vertical: DeviceVertical.MEDICAL_LOGISTICS },
        { type: DeviceType.AGRICULTURE_SENSOR, vertical: DeviceVertical.PRECISION_AGRICULTURE },
        { type: DeviceType.INFRASTRUCTURE_SENSOR, vertical: DeviceVertical.CRITICAL_INFRASTRUCTURE },
      ];

      for (let i = 0; i < deviceTypes.length; i++) {
        const deviceData = {
          name: `Test Device ${i + 1}`,
          type: deviceTypes[i].type,
          vertical: deviceTypes[i].vertical,
          location: { latitude: 40.7128 + i * 0.1, longitude: -74.0060 + i * 0.1 },
          metadata: {
            manufacturer: 'Test Manufacturer',
            model: `TM-${1000 + i}`,
            serialNumber: `SN12345678${i}`,
            installationDate: new Date('2024-01-01'),
            maintenanceSchedule: {
              maintenanceInterval: 86400,
              maintenanceType: 'preventive',
            },
            customFields: {},
          },
          capabilities: [
            {
              name: 'temperature_monitoring',
              version: '1.0',
              parameters: { unit: 'celsius' },
              isEnabled: true,
            },
          ],
          firmwareVersion: '1.0.0',
          hardwareVersion: '1.0.0',
          tenantId: mockTenantId,
        };

        await deviceService.createDevice(deviceData, mockUserId);
      }
    });

    it('should retrieve all devices with default pagination', async () => {
      const result = await deviceService.getDevices({}, mockUserId);

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(3);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(20);
      expect(result.pagination.total).toBe(3);
    });

    it('should filter devices by type', async () => {
      const result = await deviceService.getDevices(
        { type: DeviceType.MEDICAL_SENSOR },
        mockUserId
      );

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data[0].type).toBe(DeviceType.MEDICAL_SENSOR);
    });

    it('should filter devices by vertical', async () => {
      const result = await deviceService.getDevices(
        { vertical: DeviceVertical.PRECISION_AGRICULTURE },
        mockUserId
      );

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data[0].vertical).toBe(DeviceVertical.PRECISION_AGRICULTURE);
    });

    it('should filter devices by status', async () => {
      const result = await deviceService.getDevices(
        { status: DeviceStatus.PROVISIONING },
        mockUserId
      );

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(3);
      expect(result.data.every(d => d.status === DeviceStatus.PROVISIONING)).toBe(true);
    });

    it('should search devices by name', async () => {
      const result = await deviceService.getDevices(
        { search: 'Device 1' },
        mockUserId
      );

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data[0].name).toBe('Test Device 1');
    });

    it('should apply pagination correctly', async () => {
      const result = await deviceService.getDevices(
        { page: 1, limit: 2 },
        mockUserId
      );

      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(2);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(2);
      expect(result.pagination.total).toBe(3);
      expect(result.pagination.hasNext).toBe(true);
      expect(result.pagination.hasPrev).toBe(false);
    });

    it('should sort devices by name in ascending order', async () => {
      const result = await deviceService.getDevices(
        { sortBy: 'name', sortOrder: 'asc' },
        mockUserId
      );

      expect(result.success).toBe(true);
      expect(result.data[0].name).toBe('Test Device 1');
      expect(result.data[1].name).toBe('Test Device 2');
      expect(result.data[2].name).toBe('Test Device 3');
    });

    it('should reject invalid query parameters', async () => {
      const invalidQuery = { page: -1 };

      await expect(deviceService.getDevices(invalidQuery, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });
  });

  describe('updateDevice', () => {
    let createdDevice: any;

    beforeEach(async () => {
      const deviceData = {
        name: 'Test Device',
        type: DeviceType.MEDICAL_SENSOR,
        vertical: DeviceVertical.MEDICAL_LOGISTICS,
        location: { latitude: 40.7128, longitude: -74.0060 },
        metadata: {
          manufacturer: 'Test Manufacturer',
          model: 'TM-1000',
          serialNumber: 'SN123456789',
          installationDate: new Date('2024-01-01'),
          maintenanceSchedule: {
            maintenanceInterval: 86400,
            maintenanceType: 'preventive',
          },
          customFields: {},
        },
        capabilities: [
          {
            name: 'temperature_monitoring',
            version: '1.0',
            parameters: { unit: 'celsius' },
            isEnabled: true,
          },
        ],
        firmwareVersion: '1.0.0',
        hardwareVersion: '1.0.0',
        tenantId: mockTenantId,
      };

      const result = await deviceService.createDevice(deviceData, mockUserId);
      createdDevice = result.data;
    });

    it('should update device name successfully', async () => {
      const updateData = { name: 'Updated Device Name' };

      const result = await deviceService.updateDevice(createdDevice.id, updateData, mockUserId);

      expect(result.success).toBe(true);
      expect(result.data.name).toBe('Updated Device Name');
      expect(result.data.version).toBe(createdDevice.version + 1);
    });

    it('should update device status successfully', async () => {
      const updateData = { status: DeviceStatus.ONLINE };

      const result = await deviceService.updateDevice(createdDevice.id, updateData, mockUserId);

      expect(result.success).toBe(true);
      expect(result.data.status).toBe(DeviceStatus.ONLINE);
      expect(result.data.lastSeen).toBeInstanceOf(Date);
    });

    it('should update device location successfully', async () => {
      const updateData = {
        location: {
          latitude: 41.0,
          longitude: -75.0,
          altitude: 20,
        },
      };

      const result = await deviceService.updateDevice(createdDevice.id, updateData, mockUserId);

      expect(result.success).toBe(true);
      expect(result.data.location.latitude).toBe(41.0);
      expect(result.data.location.longitude).toBe(-75.0);
      expect(result.data.location.altitude).toBe(20);
    });

    it('should reject update with invalid status', async () => {
      const updateData = { status: 'invalid_status' };

      await expect(deviceService.updateDevice(createdDevice.id, updateData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });

    it('should reject update with invalid location coordinates', async () => {
      const updateData = {
        location: {
          latitude: 100, // Invalid latitude
          longitude: -74.0060,
        },
      };

      await expect(deviceService.updateDevice(createdDevice.id, updateData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });

    it('should throw error for non-existent device', async () => {
      const nonExistentId = 'non-existent-id';
      const updateData = { name: 'Updated Name' };

      await expect(deviceService.updateDevice(nonExistentId, updateData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });
  });

  describe('deleteDevice', () => {
    let createdDevice: any;

    beforeEach(async () => {
      const deviceData = {
        name: 'Test Device',
        type: DeviceType.MEDICAL_SENSOR,
        vertical: DeviceVertical.MEDICAL_LOGISTICS,
        location: { latitude: 40.7128, longitude: -74.0060 },
        metadata: {
          manufacturer: 'Test Manufacturer',
          model: 'TM-1000',
          serialNumber: 'SN123456789',
          installationDate: new Date('2024-01-01'),
          maintenanceSchedule: {
            maintenanceInterval: 86400,
            maintenanceType: 'preventive',
          },
          customFields: {},
        },
        capabilities: [
          {
            name: 'temperature_monitoring',
            version: '1.0',
            parameters: { unit: 'celsius' },
            isEnabled: true,
          },
        ],
        firmwareVersion: '1.0.0',
        hardwareVersion: '1.0.0',
        tenantId: mockTenantId,
      };

      const result = await deviceService.createDevice(deviceData, mockUserId);
      createdDevice = result.data;
    });

    it('should soft delete device successfully', async () => {
      const result = await deviceService.deleteDevice(createdDevice.id, mockUserId);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Device deleted successfully');

      // Verify device is marked as inactive
      const deletedDevice = await deviceService.getDeviceById(createdDevice.id, mockUserId);
      expect(deletedDevice.data.isActive).toBe(false);
    });

    it('should throw error for non-existent device', async () => {
      const nonExistentId = 'non-existent-id';

      await expect(deviceService.deleteDevice(nonExistentId, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });
  });

  describe('updateDeviceStatus', () => {
    let createdDevice: any;

    beforeEach(async () => {
      const deviceData = {
        name: 'Test Device',
        type: DeviceType.MEDICAL_SENSOR,
        vertical: DeviceVertical.MEDICAL_LOGISTICS,
        location: { latitude: 40.7128, longitude: -74.0060 },
        metadata: {
          manufacturer: 'Test Manufacturer',
          model: 'TM-1000',
          serialNumber: 'SN123456789',
          installationDate: new Date('2024-01-01'),
          maintenanceSchedule: {
            maintenanceInterval: 86400,
            maintenanceType: 'preventive',
          },
          customFields: {},
        },
        capabilities: [
          {
            name: 'temperature_monitoring',
            version: '1.0',
            parameters: { unit: 'celsius' },
            isEnabled: true,
          },
        ],
        firmwareVersion: '1.0.0',
        hardwareVersion: '1.0.0',
        tenantId: mockTenantId,
      };

      const result = await deviceService.createDevice(deviceData, mockUserId);
      createdDevice = result.data;
    });

    it('should update device status successfully', async () => {
      const newStatus = DeviceStatus.ONLINE;
      const metadata = { reason: 'Device came online' };

      await deviceService.updateDeviceStatus(createdDevice.id, newStatus, metadata);

      const updatedDevice = await deviceService.getDeviceById(createdDevice.id, mockUserId);
      expect(updatedDevice.data.status).toBe(newStatus);
      expect(updatedDevice.data.lastSeen).toBeInstanceOf(Date);
    });

    it('should throw error for non-existent device', async () => {
      const nonExistentId = 'non-existent-id';

      await expect(deviceService.updateDeviceStatus(nonExistentId, DeviceStatus.ONLINE))
        .rejects
        .toThrow(EdgeConnectError);
    });
  });

  describe('getDeviceStatistics', () => {
    beforeEach(async () => {
      // Create devices with different statuses
      const deviceConfigs = [
        { status: DeviceStatus.ONLINE, type: DeviceType.MEDICAL_SENSOR, vertical: DeviceVertical.MEDICAL_LOGISTICS },
        { status: DeviceStatus.OFFLINE, type: DeviceType.AGRICULTURE_SENSOR, vertical: DeviceVertical.PRECISION_AGRICULTURE },
        { status: DeviceStatus.MAINTENANCE, type: DeviceType.INFRASTRUCTURE_SENSOR, vertical: DeviceVertical.CRITICAL_INFRASTRUCTURE },
      ];

      for (let i = 0; i < deviceConfigs.length; i++) {
        const deviceData = {
          name: `Test Device ${i + 1}`,
          type: deviceConfigs[i].type,
          vertical: deviceConfigs[i].vertical,
          location: { latitude: 40.7128 + i * 0.1, longitude: -74.0060 + i * 0.1 },
          metadata: {
            manufacturer: 'Test Manufacturer',
            model: `TM-${1000 + i}`,
            serialNumber: `SN12345678${i}`,
            installationDate: new Date('2024-01-01'),
            maintenanceSchedule: {
              maintenanceInterval: 86400,
              maintenanceType: 'preventive',
            },
            customFields: {},
          },
          capabilities: [
            {
              name: 'temperature_monitoring',
              version: '1.0',
              parameters: { unit: 'celsius' },
              isEnabled: true,
            },
          ],
          firmwareVersion: '1.0.0',
          hardwareVersion: '1.0.0',
          tenantId: mockTenantId,
        };

        const result = await deviceService.createDevice(deviceData, mockUserId);
        
        // Update status to match config
        await deviceService.updateDeviceStatus(result.data.id, deviceConfigs[i].status);
      }
    });

    it('should return correct device statistics', async () => {
      const stats = await deviceService.getDeviceStatistics(mockTenantId);

      expect(stats.total).toBe(3);
      expect(stats.onlineCount).toBe(1);
      expect(stats.offlineCount).toBe(1);
      expect(stats.maintenanceCount).toBe(1);
      expect(stats.errorCount).toBe(0);
      expect(stats.byStatus[DeviceStatus.ONLINE]).toBe(1);
      expect(stats.byStatus[DeviceStatus.OFFLINE]).toBe(1);
      expect(stats.byStatus[DeviceStatus.MAINTENANCE]).toBe(1);
      expect(stats.byType[DeviceType.MEDICAL_SENSOR]).toBe(1);
      expect(stats.byType[DeviceType.AGRICULTURE_SENSOR]).toBe(1);
      expect(stats.byType[DeviceType.INFRASTRUCTURE_SENSOR]).toBe(1);
      expect(stats.byVertical[DeviceVertical.MEDICAL_LOGISTICS]).toBe(1);
      expect(stats.byVertical[DeviceVertical.PRECISION_AGRICULTURE]).toBe(1);
      expect(stats.byVertical[DeviceVertical.CRITICAL_INFRASTRUCTURE]).toBe(1);
    });
  });

  describe('edge cases and error handling', () => {
    it('should handle concurrent device creation with same serial number', async () => {
      const deviceData = {
        name: 'Test Device',
        type: DeviceType.MEDICAL_SENSOR,
        vertical: DeviceVertical.MEDICAL_LOGISTICS,
        location: { latitude: 40.7128, longitude: -74.0060 },
        metadata: {
          manufacturer: 'Test Manufacturer',
          model: 'TM-1000',
          serialNumber: 'SN123456789',
          installationDate: new Date('2024-01-01'),
          maintenanceSchedule: {
            maintenanceInterval: 86400,
            maintenanceType: 'preventive',
          },
          customFields: {},
        },
        capabilities: [
          {
            name: 'temperature_monitoring',
            version: '1.0',
            parameters: { unit: 'celsius' },
            isEnabled: true,
          },
        ],
        firmwareVersion: '1.0.0',
        hardwareVersion: '1.0.0',
        tenantId: mockTenantId,
      };

      // Create first device
      await deviceService.createDevice(deviceData, mockUserId);

      // Try to create second device with same serial number
      await expect(deviceService.createDevice(deviceData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });

    it('should handle very long device names', async () => {
      const deviceData = {
        name: 'A'.repeat(101), // Exceeds max length
        type: DeviceType.MEDICAL_SENSOR,
        vertical: DeviceVertical.MEDICAL_LOGISTICS,
        location: { latitude: 40.7128, longitude: -74.0060 },
        metadata: {
          manufacturer: 'Test Manufacturer',
          model: 'TM-1000',
          serialNumber: 'SN123456789',
          installationDate: new Date('2024-01-01'),
          maintenanceSchedule: {
            maintenanceInterval: 86400,
            maintenanceType: 'preventive',
          },
          customFields: {},
        },
        capabilities: [
          {
            name: 'temperature_monitoring',
            version: '1.0',
            parameters: { unit: 'celsius' },
            isEnabled: true,
          },
        ],
        firmwareVersion: '1.0.0',
        hardwareVersion: '1.0.0',
        tenantId: mockTenantId,
      };

      await expect(deviceService.createDevice(deviceData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });

    it('should handle empty device name', async () => {
      const deviceData = {
        name: '',
        type: DeviceType.MEDICAL_SENSOR,
        vertical: DeviceVertical.MEDICAL_LOGISTICS,
        location: { latitude: 40.7128, longitude: -74.0060 },
        metadata: {
          manufacturer: 'Test Manufacturer',
          model: 'TM-1000',
          serialNumber: 'SN123456789',
          installationDate: new Date('2024-01-01'),
          maintenanceSchedule: {
            maintenanceInterval: 86400,
            maintenanceType: 'preventive',
          },
          customFields: {},
        },
        capabilities: [
          {
            name: 'temperature_monitoring',
            version: '1.0',
            parameters: { unit: 'celsius' },
            isEnabled: true,
          },
        ],
        firmwareVersion: '1.0.0',
        hardwareVersion: '1.0.0',
        tenantId: mockTenantId,
      };

      await expect(deviceService.createDevice(deviceData, mockUserId))
        .rejects
        .toThrow(EdgeConnectError);
    });
  });
});
