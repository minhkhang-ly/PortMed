const getHealthStatus = (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'PortMed Backend API',
    projectCode: 'QL03-W',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
};

module.exports = {
  getHealthStatus,
};
