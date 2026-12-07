module.exports = {
  networks: {
    // Ganache desktop (Quickstart). If you use Ganache CLI, change port to 8545.
    development: { host: "127.0.0.1", port: 7545, network_id: "*" }
  },
  compilers: {
    solc: { version: "0.8.19", settings: { evmVersion: "paris" } }
  }
};
