import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, SQLInputValue } from 'node:sqlite';
import {
  D1Database,
  D1PreparedStatement,
  D1Result,
  Env,
  handleApiRequest,
} from './functions/api/router';

interface BoundStatement {
  query: string;
  params: SQLInputValue[];
  executeAll: () => Record<string, unknown>[];
  executeFirst: () => Record<string, unknown> | null;
  executeRun: () => { changes: number; lastRowId: number };
}

function normalizeSqlParam(v: unknown): SQLInputValue {
  if (v === undefined || v === null) return null;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'number' || typeof v === 'string' || typeof v === 'bigint') return v;
  if (v instanceof Uint8Array) return v;
  return JSON.stringify(v);
}

function createSqliteD1Adapter(sqlite: DatabaseSync): D1Database {
  const makePrepared = (query: string, initialParams: SQLInputValue[] = []): BoundStatement => {
    const boundParams = [...initialParams];
    const runStatement = () => sqlite.prepare(query);

    return {
      query,
      params: boundParams,
      executeAll: () => runStatement().all(...boundParams) as Record<string, unknown>[],
      executeFirst: () =>
        (runStatement().get(...boundParams) as Record<string, unknown> | undefined) ?? null,
      executeRun: () => {
        const res = runStatement().run(...boundParams);
        return {
          changes: Number(res.changes ?? 0),
          lastRowId: Number(res.lastInsertRowid ?? 0),
        };
      },
    };
  };

  const wrapStatement = (stmt: BoundStatement): D1PreparedStatement => ({
    bind(...values: unknown[]) {
      return wrapStatement(makePrepared(stmt.query, values.map(normalizeSqlParam)));
    },
    async first<T = Record<string, unknown>>(colName?: string): Promise<T | null> {
      const row = stmt.executeFirst();
      if (!row) return null;
      if (colName) return (row[colName] as T) ?? null;
      return row as T;
    },
    async all<T = Record<string, unknown>>(): Promise<D1Result<T>> {
      const results = stmt.executeAll() as T[];
      return {
        results,
        success: true,
        meta: { changes: 0, duration: 0, last_row_id: 0 },
      };
    },
    async run(): Promise<D1Result> {
      const res = stmt.executeRun();
      return {
        results: [],
        success: true,
        meta: { changes: res.changes, duration: 0, last_row_id: res.lastRowId },
      };
    },
  });

  // Store internal runner reference so batch() can execute statements inside a transaction
  const internalMap = new WeakMap<D1PreparedStatement, BoundStatement>();

  const makeWrapped = (query: string, params: SQLInputValue[] = []): D1PreparedStatement => {
    const inner = makePrepared(query, params);
    const wrapped: D1PreparedStatement = {
      ...wrapStatement(inner),
      bind(...values: unknown[]) {
        return makeWrapped(query, values.map(normalizeSqlParam));
      },
    };
    internalMap.set(wrapped, inner);
    return wrapped;
  };

  return {
    prepare(query: string) {
      return makeWrapped(query, []);
    },
    async batch<T = Record<string, unknown>>(
      statements: D1PreparedStatement[]
    ): Promise<D1Result<T>[]> {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results: D1Result<T>[] = [];
        for (const s of statements) {
          const inner = internalMap.get(s);
          if (inner) {
            const isSelect = /^\s*select\b/i.test(inner.query);
            if (isSelect) {
              results.push({
                results: inner.executeAll() as T[],
                success: true,
                meta: { changes: 0, duration: 0, last_row_id: 0 },
              });
            } else {
              const info = inner.executeRun();
              results.push({
                results: [],
                success: true,
                meta: { changes: info.changes, duration: 0, last_row_id: info.lastRowId },
              });
            }
          } else {
            results.push(await s.all<T>());
          }
        }
        sqlite.exec('COMMIT');
        return results;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

export function initLocalD1Database(dbPath: string): D1Database {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec('PRAGMA foreign_keys = ON;');
  sqlite.exec('PRAGMA journal_mode = WAL;');

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS _local_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
  `);

  const migrationsDir = path.resolve(process.cwd(), 'migrations');
  if (fs.existsSync(migrationsDir)) {
    const files = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      const already = sqlite
        .prepare('SELECT name FROM _local_migrations WHERE name = ?')
        .get(file);
      if (already) continue;

      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        sqlite.exec(sql);
        sqlite.prepare('INSERT INTO _local_migrations (name) VALUES (?)').run(file);
        sqlite.exec('COMMIT');
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    }
  }

  return createSqliteD1Adapter(sqlite);
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const dbPath = path.resolve(process.cwd(), '.data/local-d1.sqlite');
  const localD1 = initLocalD1Database(dbPath);

  const env: Env = {
    DB: localD1,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
  };

  // Mount Cloudflare D1 API router under /api/*
  app.all('/api/*', express.raw({ type: '*/*', limit: '2mb' }), async (req, res) => {
    try {
      const protocol = req.protocol || 'http';
      const host = req.get('host') || `localhost:${port}`;
      const fullUrl = `${protocol}://${host}${req.originalUrl}`;

      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (Array.isArray(v)) {
          for (const item of v) headers.append(k, item);
        } else if (typeof v === 'string') {
          headers.set(k, v);
        }
      }

      const method = req.method.toUpperCase();
      const body =
        method === 'GET' || method === 'HEAD'
          ? undefined
          : Buffer.isBuffer(req.body)
          ? new Uint8Array(req.body)
          : undefined;

      const webReq = new Request(fullUrl, { method, headers, body });
      const webRes = await handleApiRequest(webReq, env);

      res.status(webRes.status);
      webRes.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });
      const buf = Buffer.from(await webRes.arrayBuffer());
      res.send(buf);
    } catch (err) {
      console.error('Local API error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ILA English Buzzer Racing running on http://0.0.0.0:${port}`);
  });
}

// Allow importing initLocalD1Database in verification tests without auto-starting port listener
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]).endsWith(`${path.sep}server.ts`);
if (isDirectRun) {
  startServer();
}
