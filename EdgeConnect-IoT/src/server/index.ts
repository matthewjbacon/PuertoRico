/**
 * EdgeConnect IoT Platform - Main Server
 * Express server with Socket.io integration, comprehensive middleware, and API routing
 */

import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { config } from '@/config';
import { logger } from '@/utils/logger';
import { EdgeConnectError } from '@/types';

/**
 * Main application class for EdgeConnect IoT platform
 */
export class EdgeConnectServer {
  private app: express.Application;
  private server: any;
  private io: SocketIOServer;
  private readonly port: number;
  private readonly host: string;
  private logger = logger.child('server');

  constructor() {
    this.port = config.get<number>('port');
    this.host = config.get<string>('host');
    this.app = express();
    this.server = createServer(this.app);
    this.io = new SocketIOServer(this.server, {
      cors: {
        origin: config.get<string>('security.cors.origin'),
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    });

    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeSocketHandlers();
    this.bridgeRealtimeToSocketIO();
    // Initialize OTA MQTT handlers
    try { require('@/handlers/otaUpdateHandler').initOTAHandlers(); } catch {}
    // Initialize schedulers
    try { require('@/server/scheduler').initUsageSchedulers(); } catch {}
    this.initializeErrorHandling();
  }

  /**
   * Initialize all middleware
   */
  private initializeMiddleware(): void {
    this.logger.info('Initializing middleware');

    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
    }));

    // CORS configuration
    this.app.use(cors({
      origin: config.get<string>('security.cors.origin'),
      credentials: config.get<boolean>('security.cors.credentials'),
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: config.get<number>('security.rateLimit.windowMs'),
      max: config.get<number>('security.rateLimit.maxRequests'),
      message: {
        error: 'Too many requests from this IP, please try again later.',
        code: 'RATE_LIMIT_EXCEEDED',
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use('/api/', limiter);

    // Compression
    this.app.use(compression());

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging middleware
    this.app.use(this.requestLogger.bind(this));

    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.get<string>('nodeEnv'),
        version: process.env.npm_package_version || '1.0.0',
      });
    });

    this.logger.info('Middleware initialized successfully');
  }

  /**
   * Initialize API routes
   */
  private initializeRoutes(): void {
    this.logger.info('Initializing API routes');

    // API version prefix
    const apiPrefix = `/api/${config.get<string>('apiVersion')}`;

    // Auth
    this.app.post(`${apiPrefix}/auth/login`, async (req, res) => {
      const { username } = req.body || {};
      const token = require('jsonwebtoken').sign({ sub: username || 'demo', role: 'operator' }, config.get<string>('security.jwt.secret'), { expiresIn: config.get<string>('security.jwt.expiresIn') });
      res.json({ success: true, token, timestamp: new Date(), requestId: req.headers['x-request-id'] || 'unknown' });
    });

    // Device management routes
    this.app.use(`${apiPrefix}/devices`, this.deviceRoutes());

    // Telemetry routes
    this.app.use(`${apiPrefix}/telemetry`, this.telemetryRoutes());

    // Demo routes
    this.app.use(`${apiPrefix}/demo`, ((): express.Router => {
      const { default: demoRoutesFactory } = require('@/routes/demo');
      return demoRoutesFactory(this.io);
    })());

    // Billing routes
    this.app.use(`${apiPrefix}/billing`, this.billingRoutes());

    // OTA routes
    this.app.use(`${apiPrefix}/ota`, this.otaRoutes());

    // Onboarding routes
    this.app.use(`${apiPrefix}/onboarding`, this.onboardingRoutes());

    // User management routes
    this.app.use(`${apiPrefix}/users`, this.userRoutes());

    // Tenant management routes
    this.app.use(`${apiPrefix}/tenants`, this.tenantRoutes());

    // Analytics and reporting routes
    this.app.use(`${apiPrefix}/analytics`, this.analyticsRoutes());

    // Regulatory compliance routes
    this.app.use(`${apiPrefix}/compliance`, this.complianceRoutes());

    // 404 handler for undefined routes
    this.app.use('*', (req, res) => {
      res.status(404).json({
        success: false,
        error: 'Route not found',
        message: `The requested route ${req.originalUrl} does not exist`,
        timestamp: new Date(),
        requestId: req.headers['x-request-id'] || 'unknown',
      });
    });

    this.logger.info('API routes initialized successfully');
  }

  /**
   * Device management routes
   */
  private deviceRoutes(): express.Router {
    const router = express.Router();

    // Get all devices with filtering and pagination
    router.get('/', async (req, res, next) => {
      try {
        const { deviceService } = await import('@/services/device-service');
        const userId = req.headers['x-user-id'] as string || 'anonymous';
        
        const result = await deviceService.getDevices(req.query, userId);
        res.json(result);
      } catch (error) {
        next(error);
      }
    });

    // Get device by ID
    router.get('/:id', async (req, res, next) => {
      try {
        const { deviceService } = await import('@/services/device-service');
        const userId = req.headers['x-user-id'] as string || 'anonymous';
        
        const result = await deviceService.getDeviceById(req.params.id, userId);
        res.json(result);
      } catch (error) {
        next(error);
      }
    });

    // Create new device
    router.post('/', async (req, res, next) => {
      try {
        const { deviceService } = await import('@/services/device-service');
        const userId = req.headers['x-user-id'] as string || 'anonymous';
        
        const result = await deviceService.createDevice(req.body, userId);
        res.status(201).json(result);
      } catch (error) {
        next(error);
      }
    });

    // Update device
    router.put('/:id', async (req, res, next) => {
      try {
        const { deviceService } = await import('@/services/device-service');
        const userId = req.headers['x-user-id'] as string || 'anonymous';
        
        const result = await deviceService.updateDevice(req.params.id, req.body, userId);
        res.json(result);
      } catch (error) {
        next(error);
      }
    });

    // Delete device
    router.delete('/:id', async (req, res, next) => {
      try {
        const { deviceService } = await import('@/services/device-service');
        const userId = req.headers['x-user-id'] as string || 'anonymous';
        
        const result = await deviceService.deleteDevice(req.params.id, userId);
        res.json(result);
      } catch (error) {
        next(error);
      }
    });

    // Get device statistics
    router.get('/:id/statistics', async (req, res, next) => {
      try {
        const { deviceService } = await import('@/services/device-service');
        const tenantId = req.headers['x-tenant-id'] as string || 'default';
        
        const stats = await deviceService.getDeviceStatistics(tenantId);
        res.json({
          success: true,
          data: stats,
          timestamp: new Date(),
          requestId: req.headers['x-request-id'] || 'unknown',
        });
      } catch (error) {
        next(error);
      }
    });

    return router;
  }

  /**
   * Telemetry routes
   */
  private telemetryRoutes(): express.Router {
    const router = express.Router();

    // Ingest telemetry data
    router.post('/ingest', async (req, res, next) => {
      try {
        const { telemetryService } = await import('@/services/telemetry-service');
        await telemetryService.ingest(req.body);
        res.status(200).json({
          success: true,
          message: 'Telemetry data ingested successfully',
          timestamp: new Date(),
          requestId: req.headers['x-request-id'] || 'unknown',
        });
      } catch (error) {
        next(error);
      }
    });

    // Get telemetry data for a device
    router.get('/device/:deviceId', async (req, res, next) => {
      try {
        const { telemetryService } = await import('@/services/telemetry-service');
        const data = await telemetryService.getByDevice(req.params.deviceId);
        res.status(200).json({
          success: true,
          data,
          message: 'Telemetry data retrieved successfully',
          timestamp: new Date(),
          requestId: req.headers['x-request-id'] || 'unknown',
        });
      } catch (error) {
        next(error);
      }
    });

    return router;
  }

  /**
   * User management routes
   */
  private userRoutes(): express.Router {
    const router = express.Router();

    // TODO: Implement user management endpoints
    router.get('/', (req, res) => {
      res.status(501).json({
        success: false,
        error: 'Not implemented',
        message: 'User management endpoints coming soon',
        timestamp: new Date(),
        requestId: req.headers['x-request-id'] || 'unknown',
      });
    });

    return router;
  }

  /**
   * Tenant management routes
   */
  private tenantRoutes(): express.Router {
    const router = express.Router();

    // TODO: Implement tenant management endpoints
    router.get('/', (req, res) => {
      res.status(501).json({
        success: false,
        error: 'Not implemented',
        message: 'Tenant management endpoints coming soon',
        timestamp: new Date(),
        requestId: req.headers['x-request-id'] || 'unknown',
      });
    });

    return router;
  }

  /**
   * Analytics and reporting routes
   */
  private analyticsRoutes(): express.Router {
    const router = express.Router();

    router.get('/predict/:deviceId', async (req, res, next) => {
      try {
        const { predictiveAnalyticsService } = await import('@/services/predictiveAnalytics');
        const result = await predictiveAnalyticsService.predictFailure(req.params.deviceId);
        res.json({ success: true, data: result, timestamp: new Date(), requestId: req.headers['x-request-id'] || 'unknown' });
      } catch (error) { next(error); }
    });

    return router;
  }

  /**
   * Billing routes
   */
  private billingRoutes(): express.Router {
    const router = express.Router();
    router.get('/usage/:tenantId', async (req, res, next) => {
      try {
        const { costMonitoringService } = await import('@/services/costMonitoring');
        const start = new Date(req.query.start as string || new Date(Date.now() - 30*24*60*60*1000));
        const end = new Date(req.query.end as string || new Date());
        const usage = await costMonitoringService.getUsage(req.params.tenantId, start, end);
        res.json({ success: true, data: usage, timestamp: new Date() });
      } catch (error) { next(error); }
    });

    router.get('/reports/:tenantId', async (req, res, next) => {
      try {
        const { costMonitoringService } = await import('@/services/costMonitoring');
        const month = (req.query.month as string) || new Date().toISOString().slice(0,7);
        const report = await costMonitoringService.generateReport(req.params.tenantId, month);
        res.json({ success: true, data: report, timestamp: new Date() });
      } catch (error) { next(error); }
    });

    router.get('/optimize/:tenantId', async (req, res, next) => {
      try {
        const { costMonitoringService } = await import('@/services/costMonitoring');
        const recs = await costMonitoringService.optimize(req.params.tenantId);
        res.json({ success: true, data: recs, timestamp: new Date() });
      } catch (error) { next(error); }
    });

    return router;
  }

  /**
   * OTA routes
   */
  private otaRoutes(): express.Router {
    const router = express.Router();
    router.post('/releases', async (req, res, next) => {
      try {
        const { otaUpdateService } = await import('@/services/otaUpdateService');
        const { version, deviceTypes, fileBase64, releaseNotes } = req.body || {};
        const buf = Buffer.from(fileBase64, 'base64');
        const rel = await otaUpdateService.createRelease(version, deviceTypes, buf, releaseNotes);
        res.status(201).json({ success: true, data: rel, timestamp: new Date() });
      } catch (error) { next(error); }
    });

    router.post('/jobs', async (req, res, next) => {
      try {
        const { otaUpdateService } = await import('@/services/otaUpdateService');
        const { deviceId, firmwareReleaseId } = req.body || {};
        const job = await otaUpdateService.scheduleUpdate(deviceId, firmwareReleaseId);
        res.status(201).json({ success: true, data: job, timestamp: new Date() });
      } catch (error) { next(error); }
    });
    return router;
  }

  /**
   * Onboarding routes (skeleton)
   */
  private onboardingRoutes(): express.Router {
    const router = express.Router();
    router.post('/parse-qr', (req, res) => {
      // Simulate parsing QR content
      const { qr } = req.body || {};
      res.json({ success: true, data: { serialNumber: 'SN-' + (qr || 'UNKNOWN'), model: 'EC-1000', capabilities: ['temperature_monitoring'] }, timestamp: new Date() });
    });
    return router;
  }

  /**
   * Regulatory compliance routes
   */
  private complianceRoutes(): express.Router {
    const router = express.Router();

    // TODO: Implement compliance endpoints
    router.get('/', (req, res) => {
      res.status(501).json({
        success: false,
        error: 'Not implemented',
        message: 'Compliance endpoints coming soon',
        timestamp: new Date(),
        requestId: req.headers['x-request-id'] || 'unknown',
      });
    });

    return router;
  }

  /**
   * Initialize Socket.io event handlers
   */
  private initializeSocketHandlers(): void {
    this.logger.info('Initializing Socket.io handlers');

    this.io.on('connection', (socket) => {
      this.logger.info('Client connected', { socketId: socket.id });

      // Handle device registration
      socket.on('device:register', (data) => {
        this.logger.info('Device registration request', { socketId: socket.id, deviceId: data.deviceId });
        
        // TODO: Implement device registration logic
        socket.emit('device:registered', {
          success: true,
          message: 'Device registered successfully',
          timestamp: new Date(),
        });
      });

      // Handle device telemetry
      socket.on('device:telemetry', (data) => {
        this.logger.telemetry('Device telemetry received', data.deviceId, 'socket', {
          socketId: socket.id,
          dataType: data.dataType,
          value: data.value,
        });

        // TODO: Process and store telemetry data
        socket.emit('telemetry:acknowledged', {
          success: true,
          message: 'Telemetry data received',
          timestamp: new Date(),
        });
      });

      // Handle device status updates
      socket.on('device:status', (data) => {
        this.logger.deviceInfo('Device status update', data.deviceId, {
          socketId: socket.id,
          status: data.status,
          metadata: data.metadata,
        });

        // TODO: Update device status in database
        socket.emit('status:acknowledged', {
          success: true,
          message: 'Status update received',
          timestamp: new Date(),
        });
      });

      // Demo & simulator events
      socket.on('demo:start', async (data) => {
        const { DeviceSimulatorService } = await import('@/services/deviceSimulator');
        const sim = new DeviceSimulatorService(this.io);
        const session = sim.createSession(data?.config, data?.devicesPerVertical ?? 3);
        socket.emit('demo:started', session);
      });

      socket.on('demo:scenario', async ({ sessionId, scenario }) => {
        const { DeviceSimulatorService } = await import('@/services/deviceSimulator');
        const sim = new DeviceSimulatorService(this.io);
        const ok = sim.triggerScenario(sessionId, scenario);
        socket.emit('demo:scenario_ack', { ok });
      });

      socket.on('simulator:start', async (data) => {
        const { DeviceSimulatorService } = await import('@/services/deviceSimulator');
        const sim = new DeviceSimulatorService(this.io);
        const session = sim.createSession(data?.config, data?.devicesPerVertical ?? 3);
        socket.emit('simulator:started', session);
      });

      socket.on('simulator:stop', async ({ sessionId }) => {
        const { DeviceSimulatorService } = await import('@/services/deviceSimulator');
        const sim = new DeviceSimulatorService(this.io);
        sim.stopSession(sessionId);
        socket.emit('simulator:stopped', { sessionId });
      });

      // Handle client disconnection
      socket.on('disconnect', (reason) => {
        this.logger.info('Client disconnected', { socketId: socket.id, reason });
      });

      // Handle errors
      socket.on('error', (error) => {
        this.logger.error('Socket error', error, { socketId: socket.id });
      });

      // OTA update events
      socket.on('ota:progress', async (data) => {
        try {
          const { otaUpdateService } = await import('@/services/otaUpdateService');
          await otaUpdateService.updateProgress(data.jobId, data.progress, data.status, data.errorMessage);
          socket.emit('ota:progress_ack', { ok: true });
        } catch { socket.emit('ota:progress_ack', { ok: false }); }
      });

      // Analytics events
      socket.on('analytics:predict', async ({ deviceId }) => {
        try {
          const { predictiveAnalyticsService } = await import('@/services/predictiveAnalytics');
          const result = await predictiveAnalyticsService.predictFailure(deviceId);
          socket.emit('analytics:prediction', result);
        } catch (e) {
          socket.emit('analytics:prediction', { error: 'Failed to generate prediction' });
        }
      });
    });

    this.logger.info('Socket.io handlers initialized successfully');
  }

  /**
   * Bridge internal realtime events to Socket.io broadcasts
   */
  private bridgeRealtimeToSocketIO(): void {
    try {
      const { realtime } = require('@/server/realtime');
      realtime.on('device:created', (evt: any) => this.io.emit('device_update', { action: 'created', device: evt.device }));
      realtime.on('device:updated', (evt: any) => this.io.emit('device_update', { action: 'updated', device: evt.device }));
      realtime.on('device:deleted', (evt: any) => this.io.emit('device_update', { action: 'deleted', device: evt.device }));
      realtime.on('device:status_changed', (evt: any) => this.io.emit('status_change', { deviceId: evt.device.id, status: evt.device.status }));
      this.logger.info('Realtime bridge to Socket.io enabled');
    } catch (error) {
      this.logger.warn('Realtime bridge not available');
    }
  }

  /**
   * Initialize error handling middleware
   */
  private initializeErrorHandling(): void {
    this.logger.info('Initializing error handling');

    // Global error handler
    this.app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      this.logger.error('Unhandled error', error, {
        url: req.url,
        method: req.method,
        requestId: req.headers['x-request-id'] || 'unknown',
      });

      if (error instanceof EdgeConnectError) {
        return res.status(error.statusCode).json({
          success: false,
          error: error.code,
          message: error.message,
          details: error.details,
          timestamp: new Date(),
          requestId: req.headers['x-request-id'] || 'unknown',
        });
      }

      // Default error response
      res.status(500).json({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
        timestamp: new Date(),
        requestId: req.headers['x-request-id'] || 'unknown',
      });
    });

    this.logger.info('Error handling initialized successfully');
  }

  /**
   * Request logging middleware
   */
  private requestLogger(req: express.Request, res: express.Response, next: express.NextFunction): void {
    const startTime = Date.now();
    const requestId = req.headers['x-request-id'] || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Add request ID to headers
    req.headers['x-request-id'] = requestId;
    res.setHeader('x-request-id', requestId);

    // Log request
    this.logger.info('HTTP Request', {
      method: req.method,
      url: req.url,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      requestId,
    });

    // Log response
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      this.logger.info('HTTP Response', {
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        duration,
        requestId,
      });
    });

    next();
  }

  /**
   * Start the server
   */
  public async start(): Promise<void> {
    try {
      await new Promise<void>((resolve, reject) => {
        this.server.listen(this.port, this.host, () => {
          this.logger.info('EdgeConnect IoT server started successfully', {
            host: this.host,
            port: this.port,
            environment: config.get<string>('nodeEnv'),
            apiVersion: config.get<string>('apiVersion'),
          });
          resolve();
        });

        this.server.on('error', (error: any) => {
          this.logger.error('Failed to start server', error);
          reject(error);
        });
      });

      // Graceful shutdown handling
      this.setupGracefulShutdown();
    } catch (error) {
      this.logger.error('Failed to start EdgeConnect IoT server', error);
      process.exit(1);
    }
  }

  /**
   * Setup graceful shutdown handling
   */
  private setupGracefulShutdown(): void {
    const gracefulShutdown = async (signal: string) => {
      this.logger.info(`Received ${signal}, starting graceful shutdown`);

      try {
        // Close HTTP server
        await new Promise<void>((resolve) => {
          this.server.close(() => {
            this.logger.info('HTTP server closed');
            resolve();
          });
        });

        // Close Socket.io server
        this.io.close(() => {
          this.logger.info('Socket.io server closed');
        });

        // Close logger
        await this.logger.close();

        this.logger.info('Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        this.logger.error('Error during graceful shutdown', error);
        process.exit(1);
      }
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      this.logger.error('Uncaught exception', error);
      gracefulShutdown('uncaughtException');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      this.logger.error('Unhandled promise rejection', reason, { promise });
      gracefulShutdown('unhandledRejection');
    });
  }

  /**
   * Get the Express app instance
   */
  public getApp(): express.Application {
    return this.app;
  }

  /**
   * Get the Socket.io instance
   */
  public getIO(): SocketIOServer {
    return this.io;
  }

  /**
   * Get the HTTP server instance
   */
  public getServer(): any {
    return this.server;
  }
}

// Create and start server if this file is run directly
if (require.main === module) {
  const server = new EdgeConnectServer();
  server.start().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

export default EdgeConnectServer;
