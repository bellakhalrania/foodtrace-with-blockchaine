# FoodTrace - Truffle + Ganache + MetaMask

## 1. Prerequisites
- Node 16 or 18, then: `npm install -g truffle`
- Ganache desktop (https://archive.trufflesuite.com/ganache/) and the MetaMask extension

## 2. Start Ganache
Create a **Quickstart** workspace. RPC server must be `HTTP://127.0.0.1:7545`.
Note the **Chain ID** in Ganache settings (1337 or 5777).

## 3. Compile, deploy, test
```
npm install
truffle compile
truffle migrate --reset     # deploys, assigns roles to accounts 1-4, updates src/config.js and src/FoodTrace.json
truffle test
```
Roles are assigned automatically: account 1 Farmer, 2 Transporter, 3 Factory, 4 Retailer.

## 4. MetaMask
1. Add network: RPC `http://127.0.0.1:7545`, Chain ID = the value from Ganache, symbol ETH.
2. In Ganache click the key icon on accounts 1-4 and import each private key into MetaMask.
   Rename them Farmer, Transporter, Factory, Retailer.

## 5. Run the app
```
npm start
```
Open http://localhost:3000/index.html

Demo:
1. Farmer account:  Connect, Create product (ID shows in the status line).
2. Transporter: add a step.
3. Factory: add a step, a certification, a quality test.
4. Retailer: add an "In store" step.
5. Generate the QR for the product ID, open the link (consumer.html).

Switching account in MetaMask updates the displayed role automatically.

## 6. QR on a phone (same Wi-Fi)
1. Find your PC IP (`ipconfig` / `ifconfig`).
2. Ganache Settings > Server > Hostname: choose 0.0.0.0 (or your IP), restart workspace.
3. Edit `src/config.js`:
   - RPC_URL: "http://YOUR_IP:7545"
   - CONSUMER_URL: "http://YOUR_IP:3000/consumer.html"
4. Allow ports 3000 and 7545 in your firewall. Phone must be on the same Wi-Fi.

## Troubleshooting
- Nonce too high in MetaMask after restarting Ganache: MetaMask > Settings > Advanced > Clear activity tab data.
- Consumer page "not found": wrong CONTRACT_ADDRESS, stale FoodTrace.json (rerun `truffle migrate --reset`), or wrong product ID. Check the browser console.
- "Wrong role"/"Not allowed": wrong MetaMask account selected.
- After every `truffle migrate --reset` the contract is new: old products disappear and QR codes for the old contract no longer work.
