import { createApp } from '../server/src/index.js';

const app = createApp(process.env.VERCEL ? '/tmp/wellwith-store.db' : undefined);

export default app;
