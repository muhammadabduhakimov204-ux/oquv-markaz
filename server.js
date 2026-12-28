import { createApp } from './src/app.js';
import { initDb } from './src/db.js';

await initDb();
const port = process.env.PORT || 3000;
const app = await createApp();
app.listen(port, () => console.log(`http://localhost:${port}`));
if (!process.env.ADMIN_PASSWORD) console.warn('ADMIN_PASSWORD kiritilmagan: admin panel yopiq');
