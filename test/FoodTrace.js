const FoodTrace = artifacts.require("FoodTrace");

contract("FoodTrace", (accounts) => {
  const [owner, farmer, transporter, factory, retailer, stranger] = accounts;
  let ft;

  before(async () => {
    ft = await FoodTrace.deployed();
    await ft.assignRole(farmer, 1);
    await ft.assignRole(transporter, 2);
    await ft.assignRole(factory, 3);
    await ft.assignRole(retailer, 4);
  });

  it("farmer creates a product", async () => {
    await ft.createProduct(
      "Organic Tomatoes", "Nabeul, Tunisia", "2026-12-01", "images/tomatoes.jpg",
      { from: farmer }
    );
    const p = await ft.getProduct(1);
    assert.equal(p.name, "Organic Tomatoes");
    assert.equal(p.imageUrl, "images/tomatoes.jpg");
  });

  it("transporter adds a step", async () => {
    await ft.addStep(1, "Transport", "Temp 6C, route Nabeul-Tunis", { from: transporter });
    const s = await ft.getSteps(1);
    assert.equal(s.length, 2);
  });

  it("factory adds a certification and a test", async () => {
    await ft.addCertification(1, "Organic", "Ecocert", "QmHash", { from: factory });
    await ft.addQualityTest(1, "Pesticides", "PASS", { from: factory });
    assert.equal((await ft.getCertifications(1)).length, 1);
    assert.equal((await ft.getQualityTests(1)).length, 1);
  });

  it("rejects a wrong role", async () => {
    try {
      await ft.createProduct("Fake", "X", "Y", "Z", { from: retailer });
      assert.fail("should have reverted");
    } catch (e) { assert.include(e.message, "Wrong role"); }
  });

  it("rejects non-owner assignRole", async () => {
    try {
      await ft.assignRole(stranger, 1, { from: stranger });
      assert.fail("should have reverted");
    } catch (e) { assert.include(e.message, "Only owner"); }
  });

  it("rejects a user without a role adding a step", async () => {
    try {
      await ft.addStep(1, "Hack", "x", { from: stranger });
      assert.fail("should have reverted");
    } catch (e) { assert.include(e.message, "Not allowed"); }
  });

  it("rejects a nonexistent product", async () => {
    try {
      await ft.getProduct(999);
      assert.fail("should have reverted");
    } catch (e) { assert.include(e.message, "No such product"); }
  });
});
