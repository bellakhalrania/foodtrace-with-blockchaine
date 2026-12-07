// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract FoodTrace {
    address public owner;
    enum Role { None, Farmer, Transporter, Factory, Retailer }

    struct Product {
    uint id; string name; string origin;
    string harvestDate; address farmer; uint createdAt;
    string imageUrl;
}
    struct Step {
        address actor; Role role; string description; string data; uint timestamp;
    }
    struct Certification {
        string name; string issuer; string ipfsHash; address addedBy; uint timestamp;
    }
    struct QualityTest {
        string testName; string result; address addedBy; uint timestamp;
    }

   

    uint public productCount;
    mapping(address => Role) public roles;
    mapping(uint => Product) private products;
    mapping(uint => Step[]) private steps;
    mapping(uint => Certification[]) private certs;
    mapping(uint => QualityTest[]) private tests;

    event RoleAssigned(address indexed user, Role role);
    event ProductCreated(uint indexed id, string name, address farmer);
    event StepAdded(uint indexed id, address actor, Role role, string description);
    event CertificationAdded(uint indexed id, string name, string issuer);
    event QualityTestAdded(uint indexed id, string testName, string result);

    modifier onlyOwner() { require(msg.sender == owner, "Only owner"); _; }
    modifier onlyRole(Role r) { require(roles[msg.sender] == r, "Wrong role"); _; }
    modifier productExists(uint id) { require(id > 0 && id <= productCount, "No such product"); _; }

    constructor() { owner = msg.sender; }

    function assignRole(address user, Role role) external onlyOwner {
        roles[user] = role;
        emit RoleAssigned(user, role);
    }

    // FARMER
    function createProduct(string memory name, string memory origin, string memory harvestDate, string memory imageUrl)
    external onlyRole(Role.Farmer) returns (uint)
{
    productCount++;
    products[productCount] = Product(productCount, name, origin, harvestDate, msg.sender, block.timestamp, imageUrl);
    steps[productCount].push(Step(msg.sender, Role.Farmer, "Harvested", origin, block.timestamp));
    emit ProductCreated(productCount, name, msg.sender);
    return productCount;
}

    // TRANSPORTER, FACTORY, RETAILER
    function addStep(uint id, string memory description, string memory data)
        external productExists(id)
    {
        Role r = roles[msg.sender];
        require(r == Role.Transporter || r == Role.Factory || r == Role.Retailer, "Not allowed");
        steps[id].push(Step(msg.sender, r, description, data, block.timestamp));
        emit StepAdded(id, msg.sender, r, description);
    }

    // FARMER or FACTORY
    function addCertification(uint id, string memory name, string memory issuer, string memory ipfsHash)
        external productExists(id)
    {
        Role r = roles[msg.sender];
        require(r == Role.Farmer || r == Role.Factory, "Not allowed");
        certs[id].push(Certification(name, issuer, ipfsHash, msg.sender, block.timestamp));
        emit CertificationAdded(id, name, issuer);
    }

    // FACTORY or RETAILER
    function addQualityTest(uint id, string memory testName, string memory result)
        external productExists(id)
    {
        Role r = roles[msg.sender];
        require(r == Role.Factory || r == Role.Retailer, "Not allowed");
        tests[id].push(QualityTest(testName, result, msg.sender, block.timestamp));
        emit QualityTestAdded(id, testName, result);
    }

    // CONSUMER (free read calls)
    function getProduct(uint id) external view productExists(id) returns (Product memory) { return products[id]; }
    function getSteps(uint id) external view productExists(id) returns (Step[] memory) { return steps[id]; }
    function getCertifications(uint id) external view productExists(id) returns (Certification[] memory) { return certs[id]; }
    function getQualityTests(uint id) external view productExists(id) returns (QualityTest[] memory) { return tests[id]; }
}
