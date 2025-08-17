/**
 * EdgeConnect IoT Platform - Configuration Service
 * Centralized configuration management with environment variable loading and validation
 */

import * as dotenv from 'dotenv';
import * as Joi from 'joi';
import { EdgeConnectError } from '@/types';
import { DatabaseConfig, SecurityConfig, EdgeComputingConfig } from '@/types';

// Load environment variables
dotenv.config();

// Configuration validation schema
const configSchema = Joi.object({
  // Server Configuration
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(3000),
  HOST: Joi.string().hostname().default('localhost'),
  API_VERSION: Joi.string().pattern(/^v\d+$/).default('v1'),

  // Database Configuration
  POSTGRES_HOST: Joi.string().hostname().required(),
  POSTGRES_PORT: Joi.number().port().default(5432),
  POSTGRES_DB: Joi.string().required(),
  POSTGRES_USER: Joi.string().required(),
  POSTGRES_PASSWORD: Joi.string().required(),
  POSTGRES_SSL: Joi.boolean().default(false),

  // InfluxDB Configuration
  INFLUXDB_URL: Joi.string().uri().required(),
  INFLUXDB_TOKEN: Joi.string().required(),
  INFLUXDB_ORG: Joi.string().required(),
  INFLUXDB_BUCKET: Joi.string().required(),

  // Redis Configuration
  REDIS_HOST: Joi.string().hostname().required(),
  REDIS_PORT: Joi.number().port().default(6379),
  REDIS_PASSWORD: Joi.string().optional(),
  REDIS_DB: Joi.number().min(0).max(15).default(0),

  // MQTT Configuration
  MQTT_BROKER_URL: Joi.string().uri().required(),
  MQTT_USERNAME: Joi.string().optional(),
  MQTT_PASSWORD: Joi.string().optional(),
  MQTT_CLIENT_ID: Joi.string().required(),

  // JWT Configuration
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default('24h'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

  // Security Configuration
  BCRYPT_ROUNDS: Joi.number().min(10).max(16).default(12),
  RATE_LIMIT_WINDOW_MS: Joi.number().positive().default(900000),
  RATE_LIMIT_MAX_REQUESTS: Joi.number().positive().default(100),
  CORS_ORIGIN: Joi.string().uri().default('http://localhost:3001'),

  // Logging Configuration
  LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'debug', 'trace').default('info'),
  LOG_FILE: Joi.string().default('logs/edgeconnect.log'),

  // Monitoring Configuration
  ENABLE_METRICS: Joi.boolean().default(true),
  METRICS_PORT: Joi.number().port().default(9090),

  // Edge Computing Configuration
  EDGE_CACHE_TTL: Joi.number().positive().default(300),
  EDGE_SYNC_INTERVAL: Joi.number().positive().default(60),
  MESH_NETWORK_ENABLED: Joi.boolean().default(true),

  // Medical Logistics Specific
  MEDICAL_TEMP_THRESHOLD_MIN: Joi.number().default(2),
  MEDICAL_TEMP_THRESHOLD_MAX: Joi.number().default(8),
  MEDICAL_ALERT_COOLDOWN: Joi.number().positive().default(300),

  // Precision Agriculture Specific
  AGRI_SOIL_MOISTURE_THRESHOLD: Joi.number().min(0).max(1).default(0.3),
  AGRI_EQUIPMENT_MAINTENANCE_INTERVAL: Joi.number().positive().default(86400),

  // Critical Infrastructure Specific
  INFRASTRUCTURE_SAFETY_THRESHOLD: Joi.number().min(0).max(1).default(0.8),
  INFRASTRUCTURE_ALERT_PRIORITY: Joi.string().valid('low', 'medium', 'high', 'critical').default('high'),

  // Regulatory Compliance
  ENABLE_FDA_REPORTING: Joi.boolean().default(true),
  ENABLE_EPA_REPORTING: Joi.boolean().default(true),
  ENABLE_WHO_REPORTING: Joi.boolean().default(true),
  COMPLIANCE_DATA_RETENTION_DAYS: Joi.number().positive().default(2555),
});

/**
 * Configuration interface for the EdgeConnect IoT platform
 */
export interface Config {
  // Server Configuration
  nodeEnv: string;
  port: number;
  host: string;
  apiVersion: string;

  // Database Configuration
  database: DatabaseConfig;

  // Security Configuration
  security: SecurityConfig;

  // MQTT Configuration
  mqtt: {
    brokerUrl: string;
    username?: string;
    password?: string;
    clientId: string;
  };

  // Edge Computing Configuration
  edgeComputing: EdgeComputingConfig;

  // Vertical-specific Configuration
  medical: {
    tempThresholdMin: number;
    tempThresholdMax: number;
    alertCooldown: number;
  };

  agriculture: {
    soilMoistureThreshold: number;
    equipmentMaintenanceInterval: number;
  };

  infrastructure: {
    safetyThreshold: number;
    alertPriority: string;
  };

  // Regulatory Compliance
  compliance: {
    fdaReporting: boolean;
    epaReporting: boolean;
    whoReporting: boolean;
    dataRetentionDays: number;
  };

  // Logging and Monitoring
  logging: {
    level: string;
    file: string;
  };

  monitoring: {
    enabled: boolean;
    port: number;
  };
}

/**
 * Configuration service class for managing platform configuration
 */
export class ConfigurationService {
  private static instance: ConfigurationService;
  private config: Config;

  private constructor() {
    this.config = this.loadConfiguration();
  }

  /**
   * Get singleton instance of ConfigurationService
   */
  public static getInstance(): ConfigurationService {
    if (!ConfigurationService.instance) {
      ConfigurationService.instance = new ConfigurationService();
    }
    return ConfigurationService.instance;
  }

  /**
   * Get the complete configuration object
   */
  public getConfig(): Config {
    return this.config;
  }

  /**
   * Get a specific configuration value by key path
   * @param key - Configuration key path (e.g., 'database.postgres.host')
   */
  public get<T = any>(key: string): T {
    const keys = key.split('.');
    let value: any = this.config;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        throw new EdgeConnectError(
          `Configuration key '${key}' not found`,
          'CONFIG_KEY_NOT_FOUND',
          500
        );
      }
    }

    return value as T;
  }

  /**
   * Check if the platform is running in development mode
   */
  public isDevelopment(): boolean {
    return this.config.nodeEnv === 'development';
  }

  /**
   * Check if the platform is running in production mode
   */
  public isProduction(): boolean {
    return this.config.nodeEnv === 'production';
  }

  /**
   * Check if the platform is running in test mode
   */
  public isTest(): boolean {
    return this.config.nodeEnv === 'test';
  }

  /**
   * Load and validate configuration from environment variables
   */
  private loadConfiguration(): Config {
    try {
      // Validate environment variables
      const { error, value } = configSchema.validate(process.env, {
        allowUnknown: true,
        stripUnknown: true,
      });

      if (error) {
        throw new EdgeConnectError(
          `Configuration validation failed: ${error.message}`,
          'CONFIG_VALIDATION_ERROR',
          500,
          error.details
        );
      }

      // Build configuration object
      const config: Config = {
        nodeEnv: value.NODE_ENV,
        port: value.PORT,
        host: value.HOST,
        apiVersion: value.API_VERSION,

        database: {
          postgres: {
            host: value.POSTGRES_HOST,
            port: value.POSTGRES_PORT,
            database: value.POSTGRES_DB,
            username: value.POSTGRES_USER,
            password: value.POSTGRES_PASSWORD,
            ssl: value.POSTGRES_SSL,
            pool: {
              min: 2,
              max: 10,
              idleTimeoutMillis: 30000,
            },
          },
          influxdb: {
            url: value.INFLUXDB_URL,
            token: value.INFLUXDB_TOKEN,
            org: value.INFLUXDB_ORG,
            bucket: value.INFLUXDB_BUCKET,
          },
          redis: {
            host: value.REDIS_HOST,
            port: value.REDIS_PORT,
            password: value.REDIS_PASSWORD,
            db: value.REDIS_DB,
          },
        },

        security: {
          jwt: {
            secret: value.JWT_SECRET,
            expiresIn: value.JWT_EXPIRES_IN,
            refreshExpiresIn: value.JWT_REFRESH_EXPIRES_IN,
          },
          bcrypt: {
            rounds: value.BCRYPT_ROUNDS,
          },
          rateLimit: {
            windowMs: value.RATE_LIMIT_WINDOW_MS,
            maxRequests: value.RATE_LIMIT_MAX_REQUESTS,
          },
          cors: {
            origin: value.CORS_ORIGIN,
            credentials: true,
          },
        },

        mqtt: {
          brokerUrl: value.MQTT_BROKER_URL,
          username: value.MQTT_USERNAME,
          password: value.MQTT_PASSWORD,
          clientId: value.MQTT_CLIENT_ID,
        },

        edgeComputing: {
          cacheTTL: value.EDGE_CACHE_TTL,
          syncInterval: value.EDGE_SYNC_INTERVAL,
          meshNetworkEnabled: value.MESH_NETWORK_ENABLED,
          edgeNodeTimeout: 300,
          dataCompression: true,
        },

        medical: {
          tempThresholdMin: value.MEDICAL_TEMP_THRESHOLD_MIN,
          tempThresholdMax: value.MEDICAL_TEMP_THRESHOLD_MAX,
          alertCooldown: value.MEDICAL_ALERT_COOLDOWN,
        },

        agriculture: {
          soilMoistureThreshold: value.AGRI_SOIL_MOISTURE_THRESHOLD,
          equipmentMaintenanceInterval: value.AGRI_EQUIPMENT_MAINTENANCE_INTERVAL,
        },

        infrastructure: {
          safetyThreshold: value.INFRASTRUCTURE_SAFETY_THRESHOLD,
          alertPriority: value.INFRASTRUCTURE_ALERT_PRIORITY,
        },

        compliance: {
          fdaReporting: value.ENABLE_FDA_REPORTING,
          epaReporting: value.ENABLE_EPA_REPORTING,
          whoReporting: value.ENABLE_WHO_REPORTING,
          dataRetentionDays: value.COMPLIANCE_DATA_RETENTION_DAYS,
        },

        logging: {
          level: value.LOG_LEVEL,
          file: value.LOG_FILE,
        },

        monitoring: {
          enabled: value.ENABLE_METRICS,
          port: value.METRICS_PORT,
        },
      };

      return config;
    } catch (error) {
      if (error instanceof EdgeConnectError) {
        throw error;
      }

      throw new EdgeConnectError(
        `Failed to load configuration: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'CONFIG_LOAD_ERROR',
        500,
        error
      );
    }
  }

  /**
   * Reload configuration from environment variables
   * Useful for testing or dynamic configuration updates
   */
  public reload(): void {
    this.config = this.loadConfiguration();
  }
}

// Export singleton instance
export const config = ConfigurationService.getInstance();

// Export default configuration for direct imports
export default config;
