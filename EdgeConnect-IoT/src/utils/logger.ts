/**
 * EdgeConnect IoT Platform - Logging Service
 * Winston-based logging with structured logging, performance optimization, and vertical-specific logging
 */

import * as winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { config } from '@/config';
import { LogLevel, LogEntry, EdgeConnectError } from '@/types';

/**
 * Custom Winston format for structured logging
 */
const structuredFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, context, metadata, error, requestId, userId, deviceId, ...rest }) => {
    const logObject = {
      timestamp,
      level: level.toUpperCase(),
      message,
      context,
      ...(metadata && { metadata }),
      ...(error && { error: error.stack || error.message }),
      ...(requestId && { requestId }),
      ...(userId && { userId }),
      ...(deviceId && { deviceId }),
      ...rest
    };

    return JSON.stringify(logObject);
  })
);

/**
 * Console format for development environment
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, context, ...rest }) => {
    const meta = Object.keys(rest).length ? ` ${JSON.stringify(rest)}` : '';
    return `${timestamp} [${level}] [${context}] ${message}${meta}`;
  })
);

/**
 * Logging service class for the EdgeConnect IoT platform
 */
export class LoggerService {
  private static instance: LoggerService;
  private logger: winston.Logger;
  private readonly context: string;

  private constructor(context: string = 'system') {
    this.context = context;
    this.logger = this.createLogger();
  }

  /**
   * Get singleton instance of LoggerService
   * @param context - Logging context (e.g., 'device-service', 'telemetry-service')
   */
  public static getInstance(context: string = 'system'): LoggerService {
    if (!LoggerService.instance) {
      LoggerService.instance = new LoggerService(context);
    }
    return LoggerService.instance;
  }

  /**
   * Create a new logger instance for a specific context
   * @param context - Logging context
   */
  public static createLogger(context: string): LoggerService {
    return new LoggerService(context);
  }

  /**
   * Create Winston logger with appropriate transports and formats
   */
  private createLogger(): winston.Logger {
    const transports: winston.transport[] = [];

    // Console transport for development
    if (config.isDevelopment()) {
      transports.push(
        new winston.transports.Console({
          level: config.get<LogLevel>('logging.level'),
          format: consoleFormat,
        })
      );
    }

    // File transport with rotation
    const logDir = 'logs';
    const logFile = config.get<string>('logging.file');
    
    // Ensure logs directory exists
    try {
      const fs = require('fs');
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
    } catch (error) {
      console.error('Failed to create logs directory:', error);
    }

    // Daily rotate file transport
    transports.push(
      new DailyRotateFile({
        filename: `${logDir}/${logFile.replace('.log', '')}-%DATE%.log`,
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '14d',
        level: config.get<LogLevel>('logging.level'),
        format: structuredFormat,
      })
    );

    // Error file transport
    transports.push(
      new DailyRotateFile({
        filename: `${logDir}/error-%DATE%.log`,
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '30d',
        level: 'error',
        format: structuredFormat,
      })
    );

    // Create logger
    const logger = winston.createLogger({
      level: config.get<LogLevel>('logging.level'),
      format: structuredFormat,
      transports,
      exitOnError: false,
    });

    // Handle uncaught exceptions and rejections
    logger.exceptions.handle(
      new DailyRotateFile({
        filename: `${logDir}/exceptions-%DATE%.log`,
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '30d',
        format: structuredFormat,
      })
    );

    logger.rejections.handle(
      new DailyRotateFile({
        filename: `${logDir}/rejections-%DATE%.log`,
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '30d',
        format: structuredFormat,
      })
    );

    return logger;
  }

  /**
   * Log an error message
   * @param message - Error message
   * @param error - Error object or additional context
   * @param metadata - Additional metadata
   */
  public error(message: string, error?: Error | any, metadata?: Record<string, any>): void {
    const logData: Partial<LogEntry> = {
      level: LogLevel.ERROR,
      message,
      context: this.context,
      timestamp: new Date(),
      ...(metadata && { metadata }),
    };

    if (error) {
      if (error instanceof Error) {
        logData.error = error;
      } else {
        logData.metadata = { ...metadata, error };
      }
    }

    this.logger.error(logData);
  }

  /**
   * Log a warning message
   * @param message - Warning message
   * @param metadata - Additional metadata
   */
  public warn(message: string, metadata?: Record<string, any>): void {
    this.logger.warn({
      level: LogLevel.WARN,
      message,
      context: this.context,
      timestamp: new Date(),
      ...(metadata && { metadata }),
    });
  }

  /**
   * Log an info message
   * @param message - Info message
   * @param metadata - Additional metadata
   */
  public info(message: string, metadata?: Record<string, any>): void {
    this.logger.info({
      level: LogLevel.INFO,
      message,
      context: this.context,
      timestamp: new Date(),
      ...(metadata && { metadata }),
    });
  }

  /**
   * Log a debug message
   * @param message - Debug message
   * @param metadata - Additional metadata
   */
  public debug(message: string, metadata?: Record<string, any>): void {
    this.logger.debug({
      level: LogLevel.DEBUG,
      message,
      context: this.context,
      timestamp: new Date(),
      ...(metadata && { metadata }),
    });
  }

  /**
   * Log a trace message
   * @param message - Trace message
   * @param metadata - Additional metadata
   */
  public trace(message: string, metadata?: Record<string, any>): void {
    this.logger.silly({
      level: LogLevel.TRACE,
      message,
      context: this.context,
      timestamp: new Date(),
      ...(metadata && { metadata }),
    });
  }

  /**
   * Log device-specific information
   * @param message - Log message
   * @param deviceId - Device identifier
   * @param metadata - Additional metadata
   */
  public deviceInfo(message: string, deviceId: string, metadata?: Record<string, any>): void {
    this.info(message, {
      ...metadata,
      deviceId,
      logType: 'device',
    });
  }

  /**
   * Log device-specific error
   * @param message - Error message
   * @param deviceId - Device identifier
   * @param error - Error object
   * @param metadata - Additional metadata
   */
  public deviceError(message: string, deviceId: string, error?: Error, metadata?: Record<string, any>): void {
    this.error(message, error, {
      ...metadata,
      deviceId,
      logType: 'device',
    });
  }

  /**
   * Log telemetry data
   * @param message - Log message
   * @param deviceId - Device identifier
   * @param telemetryType - Type of telemetry data
   * @param metadata - Additional metadata
   */
  public telemetry(message: string, deviceId: string, telemetryType: string, metadata?: Record<string, any>): void {
    this.info(message, {
      ...metadata,
      deviceId,
      telemetryType,
      logType: 'telemetry',
    });
  }

  /**
   * Log security-related events
   * @param message - Security message
   * @param eventType - Type of security event
   * @param userId - User identifier
   * @param metadata - Additional metadata
   */
  public security(message: string, eventType: string, userId?: string, metadata?: Record<string, any>): void {
    this.warn(message, {
      ...metadata,
      userId,
      eventType,
      logType: 'security',
    });
  }

  /**
   * Log performance metrics
   * @param operation - Operation name
   * @param duration - Duration in milliseconds
   * @param metadata - Additional metadata
   */
  public performance(operation: string, duration: number, metadata?: Record<string, any>): void {
    this.info(`Performance: ${operation} completed in ${duration}ms`, {
      ...metadata,
      operation,
      duration,
      logType: 'performance',
    });
  }

  /**
   * Log regulatory compliance events
   * @param message - Compliance message
   * @param agency - Regulatory agency
   * @param complianceType - Type of compliance event
   * @param metadata - Additional metadata
   */
  public compliance(message: string, agency: string, complianceType: string, metadata?: Record<string, any>): void {
    this.info(message, {
      ...metadata,
      agency,
      complianceType,
      logType: 'compliance',
    });
  }

  /**
   * Log with request context
   * @param level - Log level
   * @param message - Log message
   * @param requestId - Request identifier
   * @param metadata - Additional metadata
   */
  public logWithRequest(
    level: LogLevel,
    message: string,
    requestId: string,
    metadata?: Record<string, any>
  ): void {
    const logData: Partial<LogEntry> = {
      level,
      message,
      context: this.context,
      timestamp: new Date(),
      requestId,
      ...(metadata && { metadata }),
    };

    switch (level) {
      case LogLevel.ERROR:
        this.logger.error(logData);
        break;
      case LogLevel.WARN:
        this.logger.warn(logData);
        break;
      case LogLevel.INFO:
        this.logger.info(logData);
        break;
      case LogLevel.DEBUG:
        this.logger.debug(logData);
        break;
      case LogLevel.TRACE:
        this.logger.silly(logData);
        break;
    }
  }

  /**
   * Create a child logger with additional context
   * @param additionalContext - Additional context to append
   */
  public child(additionalContext: string): LoggerService {
    const childLogger = new LoggerService(`${this.context}:${additionalContext}`);
    return childLogger;
  }

  /**
   * Get the underlying Winston logger
   */
  public getWinstonLogger(): winston.Logger {
    return this.logger;
  }

  /**
   * Close all transports and cleanup
   */
  public async close(): Promise<void> {
    return new Promise((resolve) => {
      this.logger.on('finish', resolve);
      this.logger.end();
    });
  }
}

// Export default logger instance
export const logger = LoggerService.getInstance();

// Export logger class for creating new instances
export default LoggerService;
