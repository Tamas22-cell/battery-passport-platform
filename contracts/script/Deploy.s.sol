// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Script.sol";
import "../src/BatteryPassport.sol";

contract DeployBatteryPassport is Script {

    function run() external returns (BatteryPassport) {

        vm.startBroadcast();

        BatteryPassport passport = new BatteryPassport();

        vm.stopBroadcast();

        console2.log(
            "BatteryPassport deployed at:",
            address(passport)
        );

        return passport;
    }
}