import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const webDir = fileURLToPath(new URL('../../dist/web', import.meta.url));

const server = createApp(webDir).listen(port, (error?: Error) => {
  if (error) throw error;
  console.log(`Hanasu is listening on port ${port}`);
});

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
