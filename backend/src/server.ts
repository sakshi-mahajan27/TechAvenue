// Backend entry point: creates the configured Express app and binds to the configured HTTP port.
import { createApp } from "./app.js";
import { env } from "./config/env.js";

const app = createApp();

// Start HTTP listener using validated port and runtime environment
app.listen(env.port, () => {
  console.log(
    `[backend] Server listening on http://localhost:${env.port} (${env.nodeEnv})`
  );
});
