import client from 'prom-client';

client.collectDefaultMetrics({ prefix: 'pokedex_' });

export function metricsMiddleware(req, res) {
res.set('Content-Type', client.register.contentType);
res.end(client.register.metrics());
}

export const promClient = client;