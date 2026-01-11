const { spawn } = require('child_process');
const path = require('path');

console.log('Starting AfroConnect Full Stack...');
console.log(`Domain: ${process.env.REPLIT_DEV_DOMAIN || 'localhost'}`);

const EXPO_PORT = 19123;

const env = {
  ...process.env,
  NODE_ENV: 'development',
  EXPO_PUBLIC_REPLIT_DOMAIN: process.env.REPLIT_DEV_DOMAIN || 'localhost:5000',
  EXPO_PUBLIC_API_URL: process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : undefined,
  EXPO_PORT: String(EXPO_PORT)
};

console.log('Starting backend on port 3000...');
const backend = spawn('node', ['server.js'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit',
  env: { ...env, NODE_ENV: 'development' }
});

backend.on('error', (err) => {
  console.error('Backend error:', err);
  process.exit(1);
});

setTimeout(() => {
  console.log(`Starting Expo on port ${EXPO_PORT}...`);
  const expo = spawn('npx', ['expo', 'start', '--web', '--port', String(EXPO_PORT)], {
    cwd: __dirname,
    stdio: 'inherit',
    env: {
      ...env,
      EXPO_PACKAGER_PROXY_URL: `https://${process.env.REPLIT_DEV_DOMAIN}`,
      REACT_NATIVE_PACKAGER_HOSTNAME: process.env.REPLIT_DEV_DOMAIN
    }
  });

  expo.on('error', (err) => {
    console.error('Expo error:', err);
  });

  setTimeout(() => {
    console.log('Starting gateway on port 5000...');
    const gateway = spawn('node', ['gateway.js'], {
      cwd: __dirname,
      stdio: 'inherit',
      env
    });

    gateway.on('error', (err) => {
      console.error('Gateway error:', err);
    });

    const cleanup = () => {
      console.log('\nShutting down...');
      backend.kill();
      expo.kill();
      gateway.kill();
      process.exit(0);
    };

    process.on('exit', cleanup);
    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);
  }, 5000);
}, 3000);
