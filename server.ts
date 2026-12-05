import express from 'express';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, execSync } from 'node:child_process';
import { createApiRouter } from './server/apiRouter.ts';

const PORT = Number(process.env.PORT) || 3000;
const BACKEND_HOST = '127.0.0.1';
const BACKEND_PORT = 8081;
const HAS_JAVA = hasCommand('java');

function hasCommand(cmd: string): boolean {
  try {
    execSync(`command -v ${cmd}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function isPortOpen(host: string, port: number, timeoutMs = 250): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function ensureJavaBackendRunning() {
  if (!HAS_JAVA) {
    console.log('[server.ts] Java runtime not installed in container; using embedded Express API backend.');
    return;
  }

  try {
    const dbUp = await isPortOpen('127.0.0.1', 3306);
    if (!dbUp && (hasCommand('mariadbd') || hasCommand('mysqld'))) {
      console.log('[server.ts] MariaDB not listening on 3306; starting mariadb...');
      try {
        execSync('mkdir -p /run/mysqld && chown mysql:mysql /run/mysqld && (service mariadb start || mariadbd --user=mysql --daemonize)', {
          stdio: 'ignore'
        });
      } catch (e) {
        console.warn('[server.ts] MariaDB start warning:', e);
      }
    }

    const backendUp = await isPortOpen(BACKEND_HOST, BACKEND_PORT);
    if (!backendUp) {
      const jarPath = path.resolve(process.cwd(), 'backend/target/bookshop-backend-1.0.0.jar');
      if (fs.existsSync(jarPath)) {
        console.log('[server.ts] Launching Spring Boot backend JAR on port 8081...');
        const logOut = fs.openSync('/tmp/bookshop-backend.log', 'a');
        const child = spawn('java', ['-jar', jarPath], {
          detached: true,
          stdio: ['ignore', logOut, logOut]
        });
        child.on('error', (err) => {
          console.warn('[server.ts] Spring Boot spawn error:', err.message);
        });
        child.unref();
      } else {
        console.warn('[server.ts] Spring Boot JAR not found at', jarPath);
      }
    }
  } catch (err) {
    console.error('[server.ts] Backend bootstrap error:', err);
  }
}

async function startServer() {
  const app = express();
  const embeddedApiRouter = createApiRouter();

  // Proxy /api/* to Spring Boot on 8081 when running; otherwise serve seamlessly via embedded Express API
  app.use('/api', async (req, res, next) => {
    const backendReachable = HAS_JAVA ? await isPortOpen(BACKEND_HOST, BACKEND_PORT, 200) : false;
    if (!backendReachable) {
      next();
      return;
    }

    const targetUrl = `/api${req.url}`;
    const proxyReq = http.request(
      {
        hostname: BACKEND_HOST,
        port: BACKEND_PORT,
        path: targetUrl,
        method: req.method,
        headers: {
          ...req.headers,
          host: `${BACKEND_HOST}:${BACKEND_PORT}`
        }
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res, { end: true });
      }
    );

    proxyReq.on('error', (err) => {
      console.warn('[server.ts] Spring Boot unreachable, falling back to embedded API:', err.message);
      if (!res.headersSent) {
        next();
      }
    });

    req.pipe(proxyReq, { end: true });
  }, embeddedApiRouter);

  const distDir = path.resolve(process.cwd(), 'dist');
  const useProdStatic =
    process.env.NODE_ENV === 'production' ||
    (!process.env.VITE_DEV && fs.existsSync(distDir));

  if (useProdStatic && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true'
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server.ts] Alexandria Books & Commerce running on http://0.0.0.0:${PORT}`);
    // Launch backend asynchronously after HTTP port is bound so health checks pass immediately
    void ensureJavaBackendRunning();
  });
}

startServer();
