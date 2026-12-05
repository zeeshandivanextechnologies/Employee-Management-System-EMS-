import app from './app';
import { env } from './config/env';

app.listen(env.port, () => {
  console.log(`EMS Backend running on http://localhost:${env.port} (${env.nodeEnv})`);
});
