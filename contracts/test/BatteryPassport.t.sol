
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Test.sol";
import "../src/BatteryPassport.sol";

contract BatteryPassportTest is Test {

    BatteryPassport public passport;

    address manufacturer = address(0x1234);
    address unauthorized = address(0x5678);

    bytes32 dataHash = keccak256("battery-metadata");

    function setUp() public {
        vm.warp(1760000000);
        passport = new BatteryPassport();
        passport.authorizeManufacturer(manufacturer);
    }

    function registerBattery() internal returns (bytes32) {
        vm.prank(manufacturer);

        return passport.registerBattery(
            "BAT-2026-001",
            "Demo Manufacturer",
            "LFP",
            75000,
            block.timestamp,
            "ipfs://demo-battery",
            dataHash
        );
    }

    function testOwner() public {
        assertEq(passport.owner(), address(this));
    }

    function testInitialBatteryCount() public {
        assertEq(passport.totalBatteries(), 0);
    }

    function testManufacturerAuthorization() public {
        assertTrue(
            passport.authorizedManufacturers(manufacturer)
        );
    }

    function testRegisterBattery() public {
        registerBattery();
        assertEq(passport.totalBatteries(), 1);
    }

    function testReadBattery() public {
        bytes32 id = registerBattery();

        BatteryPassport.Battery memory battery =
            passport.getBattery(id);

        assertEq(battery.serialNumber, "BAT-2026-001");
        assertEq(battery.capacityWh, 75000);
        assertEq(battery.chemistry, "LFP");
        assertTrue(battery.exists);
    }

    function testVerifyBattery() public {
        bytes32 id = registerBattery();
        assertTrue(passport.verifyBattery(id, dataHash));
    }

    function testInvalidHash() public {
        bytes32 id = registerBattery();

        assertFalse(
            passport.verifyBattery(
                id,
                keccak256("modified-data")
            )
        );
    }

    function testDuplicateRegistration() public {
        registerBattery();

        vm.expectRevert("Already registered");
        registerBattery();
    }

    function testUnauthorizedRegistration() public {
        vm.expectRevert("Not authorized");
        vm.prank(unauthorized);

        passport.registerBattery(
            "BAT-002",
            "Unknown",
            "LFP",
            75000,
            block.timestamp,
            "ipfs://demo",
            dataHash
        );
    }

    function testRevokeManufacturer() public {
        passport.revokeManufacturer(manufacturer);

        assertFalse(
            passport.authorizedManufacturers(manufacturer)
        );

        vm.expectRevert("Not authorized");
        registerBattery();
    }

    function testInvalidCapacity() public {
        vm.expectRevert("Invalid capacity");
        vm.prank(manufacturer);

        passport.registerBattery(
            "BAT-003",
            "Demo Manufacturer",
            "LFP",
            0,
            block.timestamp,
            "ipfs://demo",
            dataHash
        );
    }

    function testUnauthorizedAdmin() public {
        vm.expectRevert("Not owner");
        vm.prank(unauthorized);

        passport.authorizeManufacturer(unauthorized);
    }

    function testBatteryNotFound() public {
        vm.expectRevert("Battery not found");
        passport.getBattery(bytes32(uint256(999)));
    }
}
