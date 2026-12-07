let web3, contract, account;
const ROLE_NAMES = ["None", "Farmer", "Transporter", "Factory", "Retailer"];
const val = (id) => document.getElementById(id).value.trim();
const setStatus = (m) => (document.getElementById("status").innerText = m);

async function connect() {
  if (!window.ethereum) return alert("Install MetaMask");
  try {
    const accs = await ethereum.request({ method: "eth_requestAccounts" });
    account = accs[0];
    web3 = new Web3(window.ethereum);
    const art = await (await fetch("FoodTrace.json")).json();
    contract = new web3.eth.Contract(art.abi, CONFIG.CONTRACT_ADDRESS);
    document.getElementById("acc").innerText = account;
    await showRole();
  } catch (e) { setStatus("Connect error: " + e.message); }
}

async function showRole() {
  try {
    const r = await contract.methods.roles(account).call();
    document.getElementById("roleInfo").innerText = "Role of this account: " + ROLE_NAMES[Number(r)];
    const canQR = [1, 3].includes(Number(r));   // 1 = Farmer, 3 = Factory
    document.getElementById("qrBox").style.display = canQR ? "block" : "none";
  } catch (e) {
    document.getElementById("roleInfo").innerText =
      "Could not read contract. Check CONTRACT_ADDRESS in config.js and the MetaMask network.";
  }
}

// MetaMask account switch -> refresh
if (window.ethereum) {
  ethereum.on("accountsChanged", (accs) => {
    account = accs[0];
    document.getElementById("acc").innerText = account || "";
    if (contract && account) showRole();
  });
  ethereum.on("chainChanged", () => location.reload());
}

async function send(promiseFn, okMsg) {
  if (!contract) return setStatus("Click Connect MetaMask first.");
  try {
    setStatus("Waiting for MetaMask confirmation...");
    const receipt = await promiseFn();
    setStatus(okMsg(receipt));
  } catch (e) { setStatus("Error: " + (e.message || e)); }
}

const createProduct = () => send(
  () => contract.methods.createProduct(val("pName"), val("pOrigin"), val("pDate"), val("pImg")).send({ from: account }),
  (r) => {
    const id = r.events.ProductCreated.returnValues.id;
    document.getElementById("qId").value = id;
    makeQR();
    return "Product created! ID = " + id + ". QR generated below.";
  });

const addStep = () => send(
  () => contract.methods.addStep(val("sId"), val("sDesc"), val("sData")).send({ from: account }),
  () => "Step added");

const addCert = () => send(
  () => contract.methods.addCertification(val("cId"), val("cName"), val("cIssuer"), val("cHash")).send({ from: account }),
  () => "Certification added");

const addTest = () => send(
  () => contract.methods.addQualityTest(val("tId"), val("tName"), val("tRes")).send({ from: account }),
  () => "Test added");

function makeQR() {
  try {
    const id = val("qId");
    if (!id) return setStatus("Enter a product ID first.");
    if (typeof QRCode === "undefined") return setStatus("QR library not loaded: check that src/qrcode.min.js exists.");
    const url = `${CONFIG.CONSUMER_URL}?id=${encodeURIComponent(id)}`;
    QRCode.toCanvas(document.getElementById("qr"), url, { width: 256 }, (err) => {
      if (err) setStatus("QR error: " + err.message);
    });
    const a = document.getElementById("qrLink");
    a.textContent = "";
    const link = document.createElement("a");
    link.href = url; link.target = "_blank"; link.textContent = url;
    a.appendChild(link);
  } catch (e) { setStatus("QR error: " + e.message); }
}
