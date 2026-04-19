export class Service { constructor(public name: string) {} async call(service: string, data: any) { return data; } }
export class Registry { register(svc: Service) {} discover(name: string) { return new Service(name); } }
export class Gateway { use(svc: Service) {} }
export default { Service, Registry, Gateway };
