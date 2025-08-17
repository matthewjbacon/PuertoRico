/**
 * EdgeConnect IoT Platform - Test Setup
 * Global test configuration and utilities for Jest
 */

import { config } from 'dotenv';

// Load test environment variables
config({ path: '.env.test' });

// Global test timeout
jest.setTimeout(30000);

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  // Uncomment to suppress console.log during tests
  // log: jest.fn(),
  // debug: jest.fn(),
  // info: jest.fn(),
  // warn: jest.fn(),
  // error: jest.fn(),
};

// Global test utilities
global.testUtils = {
  // Generate mock UUIDs for testing
  generateMockId: () => `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  
  // Generate mock timestamps
  generateMockTimestamp: () => new Date('2024-01-01T00:00:00.000Z'),
  
  // Generate mock device data
  generateMockDevice: (overrides = {}) => ({
    id: global.testUtils.generateMockId(),
    deviceId: 'TEST_DEVICE_001',
    name: 'Test Device',
    type: 'medical_sensor',
    vertical: 'medical_logistics',
    status: 'provisioning',
    location: {
      latitude: 40.7128,
      longitude: -74.0060,
      altitude: 10,
      accuracy: 5,
      timestamp: global.testUtils.generateMockTimestamp(),
    },
    metadata: {
      manufacturer: 'Test Manufacturer',
      model: 'TM-1000',
      serialNumber: 'SN123456789',
      installationDate: global.testUtils.generateMockTimestamp(),
      maintenanceSchedule: {
        lastMaintenance: global.testUtils.generateMockTimestamp(),
        nextMaintenance: global.testUtils.generateMockTimestamp(),
        maintenanceInterval: 86400,
        maintenanceType: 'preventive',
      },
      regulatoryCompliance: [],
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
    lastSeen: global.testUtils.generateMockTimestamp(),
    firmwareVersion: '1.0.0',
    hardwareVersion: '1.0.0',
    tenantId: 'test-tenant-id',
    createdAt: global.testUtils.generateMockTimestamp(),
    updatedAt: global.testUtils.generateMockTimestamp(),
    isActive: true,
    version: 1,
    ...overrides,
  }),
  
  // Generate mock telemetry data
  generateMockTelemetry: (overrides = {}) => ({
    id: global.testUtils.generateMockId(),
    deviceId: 'test-device-id',
    timestamp: global.testUtils.generateMockTimestamp(),
    dataType: 'temperature',
    value: 4.2,
    unit: 'celsius',
    quality: 'excellent',
    location: {
      latitude: 40.7128,
      longitude: -74.0060,
      timestamp: global.testUtils.generateMockTimestamp(),
    },
    metadata: {},
    createdAt: global.testUtils.generateMockTimestamp(),
    updatedAt: global.testUtils.generateMockTimestamp(),
    isActive: true,
    version: 1,
    ...overrides,
  }),
  
  // Generate mock user data
  generateMockUser: (overrides = {}) => ({
    id: global.testUtils.generateMockId(),
    username: 'testuser',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    role: 'operator',
    permissions: ['device:read', 'telemetry:read'],
    tenantId: 'test-tenant-id',
    lastLogin: global.testUtils.generateMockTimestamp(),
    isActive: true,
    passwordHash: 'hashed_password',
    mfaEnabled: false,
    createdAt: global.testUtils.generateMockTimestamp(),
    updatedAt: global.testUtils.generateMockTimestamp(),
    version: 1,
    ...overrides,
  }),
  
  // Generate mock tenant data
  generateMockTenant: (overrides = {}) => ({
    id: global.testUtils.generateMockId(),
    name: 'Test Tenant',
    domain: 'test.example.com',
    verticals: ['medical_logistics'],
    maxDevices: 1000,
    maxUsers: 100,
    features: ['device_management', 'telemetry', 'analytics'],
    settings: {
      timezone: 'UTC',
      dateFormat: 'YYYY-MM-DD',
      language: 'en',
      notifications: {
        email: true,
        sms: false,
        push: true,
        webhook: false,
      },
      compliance: {
        fdaReporting: true,
        epaReporting: false,
        whoReporting: true,
        dataRetentionDays: 2555,
        auditLogging: true,
      },
    },
    createdAt: global.testUtils.generateMockTimestamp(),
    updatedAt: global.testUtils.generateMockTimestamp(),
    isActive: true,
    version: 1,
    ...overrides,
  }),
  
  // Wait for a specified amount of time
  wait: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Generate random number within range
  randomNumber: (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min,
  
  // Generate random string
  randomString: (length: number) => Math.random().toString(36).substring(2, length + 2),
  
  // Generate random boolean
  randomBoolean: () => Math.random() > 0.5,
  
  // Generate random array element
  randomElement: <T>(array: T[]): T => array[Math.floor(Math.random() * array.length)],
  
  // Generate random subset of array
  randomSubset: <T>(array: T[], count: number): T[] => {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  },
};

// Extend global types
declare global {
  namespace NodeJS {
    interface Global {
      testUtils: {
        generateMockId: () => string;
        generateMockTimestamp: () => Date;
        generateMockDevice: (overrides?: any) => any;
        generateMockTelemetry: (overrides?: any) => any;
        generateMockUser: (overrides?: any) => any;
        generateMockTenant: (overrides?: any) => any;
        wait: (ms: number) => Promise<void>;
        randomNumber: (min: number, max: number) => number;
        randomString: (length: number) => string;
        randomBoolean: () => boolean;
        randomElement: <T>(array: T[]) => T;
        randomSubset: <T>(array: T[], count: number) => T[];
      };
    }
  }
}

// Export for use in tests
export default global.testUtils;
