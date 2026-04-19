# MicroSvc 🏢

[![npm version](https://badge.fury.io/js/microsvc.svg)](https://badge.fury.io/js/microsvc)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/example/microsvc)
[![Code Coverage](https://img.shields.io/badge/coverage-85%25-green)](https://codecov.io/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

> A lightweight, flexible microservices framework for Node.js with built-in service discovery, registry, and API gateway capabilities.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#-features)
  - [Service Module](#service-module)
  - [Service Registry](#service-registry)
  - [API Gateway](#api-gateway)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Usage Examples](#usage-examples)
  - [Basic Service Creation](#basic-service-creation)
  - [Service Registry](#service-registry-1)
  - [Service Discovery](#service-discovery)
  - [API Gateway Setup](#api-gateway-setup)
  - [Inter-service Communication](#inter-service-communication)
  - [Middleware Usage](#middleware-usage)
  - [Health Checks](#health-checks)
- [API Reference](#api-reference)
  - [Service Class](#service-class)
  - [Registry Class](#registry-class)
  - [Gateway Class](#gateway-class)
- [Configuration](#configuration)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Overview

MicroSvc is a modern microservices framework designed for simplicity and scalability. It provides three core components that work together seamlessly:

1. **Service** - The building block for your microservice
2. **Registry** - Centralized service discovery and registration
3. **Gateway** - API routing and request handling

Whether you're building a small distributed system or a large-scale enterprise application, MicroSvc provides the tools you need to get started quickly while remaining flexible enough to grow with your requirements.

### Why MicroSvc?

- **Zero Dependencies** - No external service registry required
- **TypeScript First** - Full type safety out of the box
- **Lightweight** - Minimal overhead, maximum performance
- **Extensible** - Easy to customize and extend
- **Production Ready** - Built-in health checks, logging, and error handling

## 🌟 Features

### Service Module

The Service module is the fundamental building block of your microservices architecture. Each service encapsulates business logic and exposes methods that can be called remotely.

**Key Capabilities:**
- **Method Handlers** - Register handlers for different operations (GET, POST, PUT, DELETE)
- **Middleware Support** - Add pre/post processing logic to service calls
- **Error Handling** - Built-in error handling with custom error classes
- **Request/Response Validation** - Validate incoming data before processing
- **Event Emitter** - Listen to service lifecycle events
- **Metrics** - Built-in request counting and timing metrics

```typescript
const userService = new Service('users');

// Register method handlers
userService.handle('get', async (id: string) => {
  return { id, name: 'John Doe', email: 'john@example.com' };
});

userService.handle('create', async (data: CreateUserDto) => {
  const user = await db.users.create(data);
  return user;
});
```

### Service Registry

The Registry provides a centralized mechanism for service discovery. Instead of hardcoding service URLs, services register themselves with the registry, and clients can discover them dynamically.

**Key Capabilities:**
- **Self-Registration** - Services register automatically on startup
- **Health Monitoring** - Track service health and availability
- **Load Balancing** - Round-robin and random distribution strategies
- **Circuit Breaker** - Automatic failover when services become unavailable
- **Caching** - Local cache with configurable TTL
- **Watcher** - Real-time notifications when services join/leave

```typescript
const registry = new Registry({
  heartbeatInterval: 30000,  // Health check interval (ms)
  ttl: 60000,                 // Service registration TTL (ms)
  strategy: 'round-robin'      // Load balancing strategy
});

// Register a service
registry.register(userService);

// Register with metadata
registry.register(orderService, {
  version: '1.0.0',
  metadata: { region: 'us-east', capacity: 100 }
});
```

### API Gateway

The Gateway acts as the single entry point for all client requests. It routes requests to appropriate services based on configuration and provides middleware, rate limiting, and authentication.

**Key Capabilities:**
- **Dynamic Routing** - Configure routes programmatically or via config file
- **Middleware Stack** - Authentication, logging, rate limiting, CORS
- **Request Transformation** - Transform requests/responses on the fly
- **Response Caching** - Cache responses with configurable TTL
- **Rate Limiting** - Protect services from overload
- **SSL/TLS Termination** - Secure connections out of the box
- **WebSocket Support** - Real-time communication channels

```typescript
const gateway = new Gateway(registry, {
  port: 3000,
  host: '0.0.0.0',
  cors: {
    origin: '*',
    credentials: true
  },
  rateLimit: {
    windowMs: 60000,
    max: 100
  }
});

// Add middleware
gateway.use(async (req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  await authenticate(req);
  next();
});

// Attach services
gateway.use(userService);
gateway.use(orderService);
gateway.use(productService);

// Start listening
await gateway.listen();
```

## Installation

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn or pnpm

### Using npm

```bash
npm install microsvc
```

### Using yarn

```bash
yarn add microsvc
```

### Using pnpm

```bash
pnpm add microsvc
```

### TypeScript Setup

For TypeScript projects, types are included automatically. Ensure your `tsconfig.json` includes:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "strict": true
  }
}
```

## Quick Start

Here's a complete example that demonstrates all three core components working together:

```typescript
import { Service, Registry, Gateway } from 'microsvc';

// 1. Create services
const userService = new Service('users');
userService.handle('get', async (id: string) => ({
  id,
  name: 'John Doe',
  email: 'john@example.com'
}));

const orderService = new Service('orders');
orderService.handle('get', async (id: string) => ({
  id,
  userId: 'user-123',
  items: [{ productId: 'prod-1', quantity: 2 }],
  total: 99.99
}));

// 2. Create registry and register services
const registry = new Registry();
registry.register(userService);
registry.register(orderService);

// 3. Create gateway and attach services
const gateway = new Gateway(registry);
gateway.use(userService);
gateway.use(orderService);

// 4. Start the gateway
await gateway.listen(3000);
console.log('Gateway running on http://localhost:3000');
```

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              Clients                                     │
│                    (Web, Mobile, IoT, CLI)                              │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ HTTP/HTTPS/WebSocket
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         API Gateway                                      │
│  ┌───────────┐  ┌─────────────┐  ┌───────────┐  ┌──────────────────┐   │
│  │  Router   │  │ Middleware  │  │ Rate Limit│  │ Auth/Validation  │   │
│  └───────────┘  └─────────────┘  └───────────┘  └──────────────────┘   │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    │    Service Registry      │
                    │  ┌─────────────────┐    │
                    │  │  Service Map    │    │
                    │  │  Health Monitor │    │
                    │  │  Load Balancer  │    │
                    │  └─────────────────┘    │
                    └────────────┬────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
│  User Service   │   │  Order Service  │   │ Product Service │
│  ─────────────  │   │  ─────────────  │   │  ─────────────  │
│  Port: 3001     │   │  Port: 3002     │   │  Port: 3003     │
│  /users/*       │   │  /orders/*      │   │  /products/*    │
└─────────────────┘   └─────────────────┘   └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    │      Data Layer         │
                    │  ┌─────┐ ┌─────────┐   │
                    │  │ DB  │ │ Cache   │   │
                    │  └─────┘ └─────────┘   │
                    └────────────────────────┘
```

### Request Flow

```
Client Request
      │
      ▼
┌─────────────┐
│   Gateway   │ ←─ Middleware Chain (Auth, Log, Rate Limit)
└──────┬──────┘
       │ Route
       ▼
┌─────────────┐
│  Registry   │ ←─ Service Discovery
└──────┬──────┘
       │ Lookup
       ▼
┌─────────────┐
│   Service   │ ←─ Business Logic
└──────┬──────┘
       │ Response
       ▼
┌─────────────┐
│   Gateway   │ ←─ Response Transform
└──────┬──────┘
       │
       ▼
 Client Response
```

### Directory Structure

```
microsvc/
├── src/
│   ├── index.ts          # Main entry point
│   ├── service/          # Service module
│   │   ├── Service.ts
│   │   ├── handlers.ts
│   │   └── middleware.ts
│   ├── registry/         # Registry module
│   │   ├── Registry.ts
│   │   ├── discovery.ts
│   │   └── health.ts
│   └── gateway/          # Gateway module
│       ├── Gateway.ts
│       ├── router.ts
│       └── middleware/
├── package.json
└── README.md
```

## Usage Examples

### Basic Service Creation

Create a simple service with multiple handlers:

```typescript
import { Service } from 'microsvc';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

// Create a product service
const productService = new Service<Product>('products', {
  version: '1.0.0',
  description: 'Product catalog management'
});

// GET - Retrieve a product by ID
productService.handle('get', async (id: string) => {
  const product = await database.products.findById(id);
  if (!product) {
    throw new Error('Product not found');
  }
  return product;
});

// GET - List all products with pagination
productService.handle('list', async (params: { page: number; limit: number }) => {
  const { page = 1, limit = 10 } = params;
  const products = await database.products.findAll({
    offset: (page - 1) * limit,
    limit
  });
  const total = await database.products.count();
  return { products, total, page, limit };
});

// POST - Create a new product
productService.handle('create', async (data: Omit<Product, 'id'>) => {
  const product = await database.products.create(data);
  return product;
});

// PUT - Update an existing product
productService.handle('update', async ({ id, ...data }: Partial<Product> & { id: string }) => {
  const product = await database.products.update(id, data);
  return product;
});

// DELETE - Remove a product
productService.handle('delete', async (id: string) => {
  await database.products.delete(id);
  return { success: true, id };
});
```

### Service Registry

Register services with the central registry for discovery:

```typescript
import { Registry, Service } from 'microsvc';

// Initialize registry with options
const registry = new Registry({
  // Health check interval in milliseconds
  heartbeatInterval: 30000,
  
  // How long to wait before removing unresponsive services
  ttl: 60000,
  
  // Load balancing strategy: 'round-robin' | 'random' | 'least-connections'
  strategy: 'round-robin',
  
  // Enable local caching
  cache: {
    enabled: true,
    ttl: 5000,
    maxSize: 100
  }
});

// Register multiple services
const services = [userService, orderService, productService];

for (const service of services) {
  registry.register(service, {
    // Service version for API versioning
    version: '1.0.0',
    
    // Custom metadata for routing decisions
    metadata: {
      region: 'us-east-1',
      environment: 'production',
      tier: 'backend'
    },
    
    // Health check endpoint
    healthCheck: async () => {
      return { healthy: true, latency: Date.now() };
    }
  });
}

// Event listeners for service lifecycle
registry.on('service:registered', (service) => {
  console.log(`Service registered: ${service.name}`);
});

registry.on('service:unregistered', (service) => {
  console.log(`Service unregistered: ${service.name}`);
});

registry.on('service:healthy', ({ service, latency }) => {
  console.log(`Service ${service.name} is healthy (latency: ${latency}ms)`);
});

registry.on('service:unhealthy', ({ service, error }) => {
  console.error(`Service ${service.name} is unhealthy:`, error);
});
```

### Service Discovery

Discover and call services dynamically:

```typescript
import { Registry } from 'microsvc';

const registry = new Registry();

// Discover a service by name
const userServiceInstance = registry.discover('users');

if (userServiceInstance) {
  // Call a method on the discovered service
  const user = await userServiceInstance.call('get', 'user-123');
  console.log('Found user:', user);
}

// Discover with version constraint
const v1Service = registry.discover('users', { version: '1.0.0' });
const latestService = registry.discover('users', { latest: true });

// Discover with metadata filtering
const usEastServices = registry.discover('users', {
  metadata: { region: 'us-east-1' }
});

// Get all healthy instances of a service
const allUsersServices = registry.discover('users', { healthy: true });
console.log(`Found ${allUsersServices.length} healthy user service instances`);

// Direct lookup without caching
const serviceInfo = registry.lookup('users');
console.log('Service info:', {
  name: serviceInfo.name,
  url: serviceInfo.url,
  healthy: serviceInfo.healthy,
  instances: serviceInfo.instances
});
```

### API Gateway Setup

Configure a production-ready gateway:

```typescript
import { Gateway, Registry, Service } from 'microsvc';
import { authMiddleware } from './middleware/auth';
import { loggingMiddleware } from './middleware/logging';

// Create registry
const registry = new Registry();

// Register services
registry.register(userService);
registry.register(orderService);
registry.register(productService);

// Create gateway with comprehensive configuration
const gateway = new Gateway(registry, {
  // Server configuration
  port: process.env.PORT || 3000,
  host: '0.0.0.0',
  ssl: {
    enabled: process.env.NODE_ENV === 'production',
    cert: fs.readFileSync('./certs/server.crt'),
    key: fs.readFileSync('./certs/server.key')
  },
  
  // CORS configuration
  cors: {
    origin: ['https://example.com', 'https://app.example.com'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
  },
  
  // Rate limiting
  rateLimit: {
    windowMs: 60000,           // 1 minute window
    max: 100,                  // 100 requests per window
    message: 'Too many requests',
    standardHeaders: true,
    legacyHeaders: false
  },
  
  // Request timeout
  timeout: 30000,
  
  // Compression
  compression: {
    enabled: true,
    level: 6
  }
});

// Add global middleware
gateway.use(loggingMiddleware);
gateway.use(authMiddleware);

// Add routes with specific middleware
gateway.route('/api/public/*', publicHandler, { rateLimit: { max: 1000 } });
gateway.route('/api/admin/*', adminHandler, { auth: true, rateLimit: { max: 50 } });

// Attach services with path prefixes
gateway.use(userService, { prefix: '/api/v1/users' });
gateway.use(orderService, { prefix: '/api/v1/orders' });
gateway.use(productService, { prefix: '/api/v1/products' });

// Health check endpoint
gateway.get('/health', async (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: registry.getStats()
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await gateway.close();
  process.exit(0);
});

// Start the gateway
await gateway.listen();
console.log(`Gateway listening on port ${gateway.port}`);
```

### Inter-service Communication

Call other services from within your service:

```typescript
import { Service, Registry } from 'microsvc';

const registry = new Registry();
const userService = new Service('users');
const orderService = new Service('orders');

// Register both services
registry.register(userService);
registry.register(orderService);

// In order service, call user service
orderService.handle('create', async (data: CreateOrderDto) => {
  // Validate user exists
  const user = await registry.discover('users').call('get', data.userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Create order
  const order = await database.orders.create({
    userId: data.userId,
    items: data.items,
    total: calculateTotal(data.items)
  });
  
  // Notify user service about new order
  try {
    await registry.discover('notifications').call('send', {
      userId: data.userId,
      type: 'order_created',
      orderId: order.id
    });
  } catch (error) {
    console.error('Failed to send notification:', error);
    // Continue anyway - notification failure shouldn't fail the order
  }
  
  return order;
});
```

### Middleware Usage

Add custom middleware to services:

```typescript
import { Service, Middleware } from 'microsvc';

// Define middleware
const loggingMiddleware: Middleware = async (req, res, next) => {
  const start = Date.now();
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  
  await next();
  
  const duration = Date.now() - start;
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
};

const validationMiddleware: Middleware = async (req, res, next) => {
  const { error } = userSchema.validate(req.body);
  
  if (error) {
    res.status(400).json({ error: error.details[0].message });
    return;
  }
  
  await next();
};

const authMiddleware: Middleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    res.status(401).json({ error: 'Authorization required' });
    return;
  }
  
  try {
    const user = await verifyToken(token);
    req.user = user;
    await next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Apply middleware to service
userService.use(loggingMiddleware);
userService.use(validationMiddleware);
userService.use(authMiddleware);

// Apply to specific methods only
userService.handle('update', updateHandler, { 
  middleware: [authMiddleware] 
});
```

### Health Checks

Implement comprehensive health checks:

```typescript
import { Service, HealthCheck } from 'microsvc';

const userService = new Service('users');

// Simple health check
userService.healthCheck = async () => {
  return {
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  };
};

// Detailed health check with dependencies
userService.detailedHealthCheck = async () => {
  const checks = {
    database: await checkDatabase(),
    cache: await checkCache(),
    external: await checkExternalServices()
  };
  
  const isHealthy = Object.values(checks).every(c => c.healthy);
  
  return {
    status: isHealthy ? 'healthy' : 'unhealthy',
    checks,
    timestamp: new Date().toISOString()
  };
};

async function checkDatabase(): Promise<HealthCheck> {
  try {
    await database.query('SELECT 1');
    return { healthy: true, latency: await measureLatency() };
  } catch (error) {
    return { healthy: false, error: error.message };
  }
}

async function checkCache(): Promise<HealthCheck> {
  try {
    await redis.ping();
    return { healthy: true, latency: await measureLatency() };
  } catch (error) {
    return { healthy: false, error: error.message };
  }
}
```

## API Reference

### Service Class

```typescript
import { Service } from 'microsvc';

new Service<T>(name: string, options?: ServiceOptions): Service
```

#### Constructor Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | `string` | Yes | Unique service identifier |
| `options` | `ServiceOptions` | No | Configuration options |

#### ServiceOptions

```typescript
interface ServiceOptions {
  version?: string;           // Service version
  description?: string;      // Service description
  port?: number;              // Service port (if standalone)
  host?: string;              // Service host
  timeout?: number;           // Request timeout in ms
  retries?: number;           // Number of retries on failure
}
```

#### Methods

##### `handle(method: string, handler: Handler): void`

Register a method handler.

```typescript
service.handle('get', async (id: string) => {
  return { id, name: 'Example' };
});
```

##### `use(middleware: Middleware): void`

Add middleware to the service.

```typescript
service.use(async (req, res, next) => {
  console.log('Processing request');
  await next();
});
```

##### `call(method: string, ...args: any[]): Promise<any>`

Call a method on another service.

```typescript
const result = await service.call('get', '123');
```

##### `healthCheck(): Promise<HealthStatus>`

Define the health check logic.

```typescript
service.healthCheck = async () => {
  return { status: 'healthy' };
};
```

### Registry Class

```typescript
import { Registry } from 'microsvc';

new Registry(options?: RegistryOptions): Registry
```

#### Constructor Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `options` | `RegistryOptions` | No | Configuration options |

#### RegistryOptions

```typescript
interface RegistryOptions {
  heartbeatInterval?: number;  // Health check interval (ms)
  ttl?: number;                 // Service TTL (ms)
  strategy?: 'round-robin' | 'random' | 'least-connections';
  cache?: {
    enabled: boolean;
    ttl: number;
    maxSize: number;
  };
}
```

#### Methods

##### `register(service: Service, metadata?: ServiceMetadata): void`

Register a service with the registry.

```typescript
registry.register(myService, {
  version: '1.0.0',
  metadata: { region: 'us-east' }
});
```

##### `discover(name: string, filter?: DiscoverFilter): Service | null`

Discover a service by name.

```typescript
const service = registry.discover('users', { version: '1.0.0' });
```

##### `lookup(name: string): ServiceInfo | null`

Get service information without discovery logic.

```typescript
const info = registry.lookup('users');
```

##### `unregister(service: Service): void`

Remove a service from the registry.

```typescript
registry.unregister(myService);
```

### Gateway Class

```typescript
import { Gateway } from 'microsvc';

new Gateway(registry: Registry, options?: GatewayOptions): Gateway
```

#### Constructor Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `registry` | `Registry` | Yes | Service registry instance |
| `options` | `GatewayOptions` | No | Gateway configuration |

#### GatewayOptions

```typescript
interface GatewayOptions {
  port?: number;              // Listen port
  host?: string;               // Listen host
  ssl?: SSLConfig;            // SSL configuration
  cors?: CORSConfig;           // CORS settings
  rateLimit?: RateLimitConfig; // Rate limiting
  timeout?: number;           // Request timeout
  compression?: CompressionConfig;
}
```

#### Methods

##### `use(service: Service, options?: RouteOptions): void`

Attach a service to the gateway.

```typescript
gateway.use(myService, { prefix: '/api/v1' });
```

##### `route(path: string, handler: Handler, options?: RouteOptions): void`

Add a custom route.

```typescript
gateway.route('/health', healthHandler);
```

##### `listen(port?: number): Promise<void>`

Start the gateway.

```typescript
await gateway.listen(3000);
```

##### `close(): Promise<void>`

Gracefully shutdown the gateway.

```typescript
await gateway.close();
```

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Gateway listen port |
| `HOST` | `0.0.0.0` | Gateway listen host |
| `NODE_ENV` | `development` | Environment mode |
| `LOG_LEVEL` | `info` | Logging level |
| `REGISTRY_URL` | `memory` | Registry backend URL |
| `CACHE_URL` | `memory` | Cache backend URL |

### Example Configuration File

```typescript
// config.ts
export const config = {
  gateway: {
    port: parseInt(process.env.PORT || '3000'),
    host: '0.0.0.0',
    cors: {
      origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
      credentials: true
    }
  },
  
  registry: {
    heartbeatInterval: 30000,
    ttl: 60000,
    strategy: 'round-robin' as const
  },
  
  services: {
    users: {
      url: process.env.USERS_SERVICE_URL,
      timeout: 5000
    },
    orders: {
      url: process.env.ORDERS_SERVICE_URL,
      timeout: 10000
    }
  }
};
```

## Best Practices

### 1. Service Design

- **Single Responsibility** - Each service should handle one domain
- ** Stateless** - Avoid storing state in services
- **Idempotency** - Make operations idempotent where possible
- **Versioning** - Version your APIs from the start

### 2. Error Handling

```typescript
// Always handle errors gracefully
service.handle('get', async (id: string) => {
  try {
    const item = await database.findById(id);
    if (!item) {
      throw new NotFoundError('Item not found');
    }
    return item;
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error; // Re-throw known errors
    }
    // Log and transform unknown errors
    logger.error('Unexpected error:', error);
    throw new InternalError('An unexpected error occurred');
  }
});
```

### 3. Circuit Breaker Pattern

```typescript
import { CircuitBreaker } from 'microsvc/utils';

const breaker = new CircuitBreaker({
  timeout: 5000,
  errorThreshold: 50,
  resetTimeout: 30000
});

service.handle('externalCall', async (data) => {
  return breaker.execute(() => externalService.call(data));
});
```

### 4. Logging

```typescript
import { logger } from 'microsvc/utils';

service.handle('create', async (data) => {
  logger.info('Creating resource', { data });
  const result = await database.create(data);
  logger.info('Resource created', { id: result.id });
  return result;
});
```

## Troubleshooting

### Common Issues

**Service not discovered**

```typescript
// Ensure the service is registered before discovery
registry.register(myService);

// Check if service exists
const service = registry.discover('my-service');
if (!service) {
  console.error('Service not found. Registered services:', registry.list());
}
```

**Gateway timeout errors**

```typescript
// Increase timeout in service options
const service = new Service('slow-service', {
  timeout: 60000  // 60 seconds
});
```

**Memory leaks with long-running services**

```typescript
// Implement proper cleanup
service.on('close', async () => {
  await database.disconnect();
  await cache.close();
});
```

### Debug Mode

Enable debug logging:

```bash
DEBUG=microsvc:* npm start
```

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Setup

```bash
# Clone the repository
git clone https://github.com/example/microsvc.git
cd microsvc

# Install dependencies
npm install

# Run tests
npm test

# Build
npm run build
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ by the MicroSvc team
</p>
