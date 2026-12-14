import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fastifyStatic from '@fastify/static';
import { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import Fastify from 'fastify';
import { CounterPayloadSchema, CounterResponseSchema } from '@vamp/schemas';
import { createCounterStore } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// packages/backend/dist/server.js -> monorepo root is 3 levels up
const repoRoot = path.resolve(__dirname, '../../..');
const rootEnvPath = path.join(repoRoot, '.env');
const defaultDbPath = path.join(repoRoot, 'packages/backend/data/vamp.db');
const frontendDistDir = path.join(repoRoot, 'packages/frontend/dist');

// Load root .env if present (does not overwrite variables already set in the shell)
if (fs.existsSync(rootEnvPath)) {
  process.loadEnvFile(rootEnvPath);
}

const port = Number(process.env.API_PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';
const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : defaultDbPath;
const isProduction = process.env.NODE_ENV === 'production';

const store = createCounterStore(dbPath);
const app = Fastify({ logger: true }).withTypeProvider<TypeBoxTypeProvider>();

app.get('/api/count', {
    schema: {
      response: {
        200: CounterResponseSchema,
      },
    },
  },
  async () => {
    return { value: store.getCount() };
  },
);

app.post('/api/count', {
    schema: {
      body: CounterPayloadSchema,
      response: {
        200: CounterResponseSchema,
      },
    },
  },
  async (request) => {
    const saved = store.setCount(request.body.value);
    return { value: saved };
  },
);

if (isProduction && fs.existsSync(frontendDistDir)) {
  await app.register(fastifyStatic, {
    root: frontendDistDir,
  });

  app.setNotFoundHandler(async (request, reply) => {
    if (request.url.startsWith('/api')) {
      return reply.code(404).send({ message: 'Not Found' });
    }
    return reply.sendFile('index.html');
  });
}

app.addHook('onClose', async () => {
  store.close();
});

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  store.close();
  process.exit(1);
}