const fs = require("fs");
const path = require("path");
const FoodTrace = artifacts.require("FoodTrace");

module.exports = async function (deployer, network, accounts) {
  await deployer.deploy(FoodTrace);
  const ft = await FoodTrace.deployed();

  // Local Ganache only: auto-assign roles to accounts 1-4
  if (network === "development" || network === "test") {
    await ft.assignRole(accounts[1], 1); // Farmer
    await ft.assignRole(accounts[2], 2); // Transporter
    await ft.assignRole(accounts[3], 3); // Factory
    await ft.assignRole(accounts[4], 4); // Retailer
    console.log("Roles assigned: 1=Farmer 2=Transporter 3=Factory 4=Retailer");
  }

  if (network === "test" || process.argv.includes("test")) return;

  // Copy ABI + write contract address into the front-end
  const src = path.join(__dirname, "..", "src");
  const artifact = path.join(__dirname, "..", "build", "contracts", "FoodTrace.json");
  fs.copyFileSync(artifact, path.join(src, "FoodTrace.json"));

  const cfgPath = path.join(src, "config.js");
  let cfg = fs.readFileSync(cfgPath, "utf8");
  cfg = cfg.replace(/CONTRACT_ADDRESS:\s*"[^"]*"/, `CONTRACT_ADDRESS: "${ft.address}"`);
  fs.writeFileSync(cfgPath, cfg);
  console.log("\n>>> Front-end updated. Contract address:", ft.address);
};
