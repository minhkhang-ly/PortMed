const app = require('./app');
const config = require('./config/env');
const { startMaintenance } = require('./services/maintenance.service');

app.listen(config.port, () => {
  startMaintenance();
  console.log(`[PortMed Backend] Server đang chạy tại http://localhost:${config.port}`);
  console.log(`[PortMed Backend] Health check: http://localhost:${config.port}/api/health`);
});
