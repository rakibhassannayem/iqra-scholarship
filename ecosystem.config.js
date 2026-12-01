// pm2 config for production.
// Binds Next.js to 127.0.0.1 so the app is only reachable through nginx,
// not directly on port 3000 from the internet.
//
// Usage on the server:
//   pm2 start ecosystem.config.js && pm2 save
// Safe deploy (don't build while the app is running):
//   git pull && npm ci && pm2 stop iqra && npm run build && pm2 start iqra
module.exports = {
  apps: [
    {
      name: "iqra",
      cwd: "/var/www/iqra-scholarship",
      script: "node_modules/next/dist/bin/next",
      args: "start -H 127.0.0.1 -p 3000",
      env: { NODE_ENV: "production" },
      max_restarts: 10,
      restart_delay: 5000,
    },
  ],
};
