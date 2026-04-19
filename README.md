# MicroSvc 🏢

**Microservices Framework** - Service discovery, communication, gateway.

## Features

- **📝 Service Registry** - Register and discover services
- **🔍 Service Discovery** - Find services by name
- **🚪 API Gateway** - Route requests
- **💬 Inter-service Calls** - Easy RPC

## Installation

```bash
npm install microsvc
```

## Usage

```typescript
import { Service, Registry, Gateway } from 'microsvc';

const registry = new Registry();

// Register services
const userService = new Service('users');
userService.handle('get', (id) => ({ id, name: 'John' }));

registry.register(userService);

// Discover
const svc = registry.discover('users');
const user = await svc.call('get', '123');

// Gateway
const gateway = new Gateway(registry);
gateway.use(userService);
gateway.listen(3000);
```

## Architecture

```
┌─────────────────────────────────────────┐
│              Gateway                    │
├─────────────────────────────────────────┤
│  Registry  │  Router  │  Middleware     │
└─────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────┐
│         Service Mesh                    │
├────────────┬────────────┬───────────────┤
│  Users     │  Orders    │  Products     │
└────────────┴────────────┴───────────────┘
```

## License

MIT
