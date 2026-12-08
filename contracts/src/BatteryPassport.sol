
 // SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract BatteryPassport {

    address public owner;

    struct Battery {
        string serialNumber;
        string manufacturer;
        string chemistry;
        uint256 capacityWh;
        uint256 manufacturedAt;
        string metadataURI;
        bytes32 dataHash;
        bool exists;
    }

    mapping(bytes32 => Battery) private batteries;
    mapping(address => bool) public authorizedManufacturers;

    uint256 public totalBatteries;

    event ManufacturerAuthorized(address indexed manufacturer);
    event ManufacturerRevoked(address indexed manufacturer);

    event BatteryRegistered(
        bytes32 indexed batteryId,
        address indexed registeredBy
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier onlyManufacturer() {
        require(
            authorizedManufacturers[msg.sender],
            "Not authorized"
        );
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedManufacturers[msg.sender] = true;
    }

    function authorizeManufacturer(
        address manufacturer
    ) external onlyOwner {
        require(manufacturer != address(0), "Invalid address");
        authorizedManufacturers[manufacturer] = true;
        emit ManufacturerAuthorized(manufacturer);
    }

    function revokeManufacturer(
        address manufacturer
    ) external onlyOwner {
        authorizedManufacturers[manufacturer] = false;
        emit ManufacturerRevoked(manufacturer);
    }

    function registerBattery(
        string calldata serialNumber,
        string calldata manufacturer,
        string calldata chemistry,
        uint256 capacityWh,
        uint256 manufacturedAt,
        string calldata metadataURI,
        bytes32 dataHash
    ) external onlyManufacturer returns (bytes32) {

        require(bytes(serialNumber).length > 0, "Empty serial");
        require(capacityWh > 0, "Invalid capacity");
        require(dataHash != bytes32(0), "Invalid hash");
        require(
            manufacturedAt > 0 &&
            manufacturedAt <= block.timestamp,
            "Invalid date"
        );

        bytes32 batteryId = keccak256(
            abi.encode(msg.sender, serialNumber)
        );

        require(!batteries[batteryId].exists, "Already registered");

        batteries[batteryId] = Battery({
            serialNumber: serialNumber,
            manufacturer: manufacturer,
            chemistry: chemistry,
            capacityWh: capacityWh,
            manufacturedAt: manufacturedAt,
            metadataURI: metadataURI,
            dataHash: dataHash,
            exists: true
        });

        totalBatteries++;

        emit BatteryRegistered(batteryId, msg.sender);

        return batteryId;
    }

    function getBattery(
        bytes32 batteryId
    ) external view returns (Battery memory) {
        require(batteries[batteryId].exists, "Battery not found");
        return batteries[batteryId];
    }

    function verifyBattery(
        bytes32 batteryId,
        bytes32 dataHash
    ) external view returns (bool) {
        return batteries[batteryId].exists &&
               batteries[batteryId].dataHash == dataHash;
    }
}

