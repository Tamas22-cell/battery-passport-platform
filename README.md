# Battery Passport Platform

[![Battery Passport Platform — open live dashboard](docs/dashboard-cover.svg)](https://battery-passport-platform.vercel.app)

## Interactive 41-page Showcase

[![Interactive 41-page Showcase — open presentation](docs/showcase-cover.svg)](https://battery-passport-platform.vercel.app/showcase)

[Open the 41-page interactive showcase](https://battery-passport-platform.vercel.app/showcase)

Developed by Tamás Németh.

## Project Overview

A blockchain-based Digital Battery Passport platform
with automated metadata verification, technical compliance
assessment, decentralized storage and cloud synchronization.

The platform provides transparent and verifiable digital
battery identities using Ethereum smart contracts,
IPFS metadata storage and cryptographic verification.

## Live Demonstration

- Dashboard: https://battery-passport-platform.vercel.app
- Interactive 41-page showcase: https://battery-passport-platform.vercel.app/showcase
- [Architecture documentation](docs/ARCHITECTURE.md)
- API Documentation: https://battery-passport-platform-lpu4.onrender.com/docs
- GitHub: https://github.com/Tamas22-cell/battery-passport-platform

## Latest integrated modules

- [BMS Telemetry](https://battery-passport-platform.vercel.app/bms-telemetry): simulated cell telemetry and persistent 24-hour PostgreSQL history.
- [AI Battery Health Lab](https://battery-passport-platform.vercel.app/ai-battery-health): synthetic scikit-learn SOH and RUL prediction with held-out metrics.
- [Quantum Battery Optimization Lab](https://battery-passport-platform.vercel.app/quantum-battery): four-qubit QAOA simulation and exact classical benchmark.
- [Orbit monitoring](https://orbit-cloud-engineering.onrender.com/battery/): nine service checks and rule-based incident analysis.

The dashboard contains 15 modules. Simulation results do not establish physical battery accuracy, quantum advantage or industrial certification.

## Technology Stack

| Component | Technology |
|---|---|
| Blockchain | Ethereum Sepolia |
| Smart Contract | Solidity 0.8.28 |
| Development Framework | Foundry |
| Backend | Python / FastAPI |
| Blockchain Integration | Web3.py |
| Database | Neon PostgreSQL |
| ORM | SQLAlchemy |
| Decentralized Storage | IPFS / Pinata |
| Cryptography | SHA-256 |
| Frontend | Next.js |
| Programming Language | TypeScript |
| UI Framework | React / Tailwind CSS |
| Backend Hosting | Render |
| Frontend Hosting | Vercel |
| Version Control | GitHub |

## Core Features

- Blockchain-based battery registration
- Manufacturer authorization
- Unique digital battery identities
- Decentralized metadata storage
- Automated IPFS metadata verification
- SHA-256 cryptographic integrity checks
- Blockchain event monitoring
- Automatic PostgreSQL synchronization
- Persistent blockchain checkpoints
- Rule-based Battery Compliance Agent
- Public digital battery passports
- Dynamic QR code generation
- Mobile-accessible battery information
- REST API
- Cloud deployment

## System Architecture

    Authorized Manufacturer
              |
              v
    Ethereum Smart Contract
              |
              v
    Blockchain Event Listener
              |
              v
    IPFS Metadata Verification
              |
              v
    SHA-256 Hash Validation
              |
              v
    Neon PostgreSQL Database
              |
              v
    Battery Compliance Agent
              |
              v
    FastAPI REST API
              |
              v
    Next.js Dashboard
              |
              v
    Digital Passport / QR Code

## Smart Contract

Network: Ethereum Sepolia

Chain ID: 11155111

Contract address:

0x2ae40E226Ce85A96543e4d7FbC81b36189aAA61A

Blockchain Explorer:

https://sepolia.etherscan.io/address/0x2ae40E226Ce85A96543e4d7FbC81b36189aAA61A

### Smart Contract Functions

- registerBattery()
- getBattery()
- verifyBattery()
- totalBatteries()
- authorizeManufacturer()
- revokeManufacturer()
- authorizedManufacturers()
- owner()

### Smart Contract Security

- Owner-based access control
- Authorized manufacturer registration
- Unique battery identifiers
- Blockchain-backed metadata hashes
- Encrypted deployment wallet
- Unauthorized registration protection

## IPFS Metadata

Battery metadata is stored using IPFS and Pinata.

Each metadata document contains:

- Serial number
- Manufacturer
- Battery chemistry
- Battery capacity
- Manufacturing timestamp
- Schema version

The corresponding IPFS URI and SHA-256 hash
are permanently recorded on the blockchain.

## Automated Metadata Verification

The verification engine performs the following operations:

1. Retrieve the battery record from Ethereum.
2. Extract the registered IPFS URI.
3. Retrieve the metadata from IPFS.
4. Calculate its SHA-256 hash.
5. Compare it with the blockchain hash.
6. Update the PostgreSQL verification status.
7. Display the result in the digital passport.

The verification result confirms metadata integrity
against the blockchain record.

## Blockchain Event Listener

The Event Listener automatically monitors
BatteryRegistered events.

Features:

- Blockchain polling every 15 seconds
- Six-block confirmation threshold
- Batch-based blockchain processing
- Duplicate record detection
- PostgreSQL checkpoint persistence
- Automatic metadata verification
- Error handling and retry logic
- Restart recovery
- Single-run synchronization mode

The listener runs alongside FastAPI on Render.

## Battery Compliance Agent

The platform includes a rule-based technical
compliance assessment engine.

The agent performs 14 checks:

1. Battery ID availability
2. Serial number availability
3. Manufacturer availability
4. Battery chemistry availability
5. Capacity availability
6. Manufacturing timestamp availability
7. Metadata URI availability
8. Data hash availability
9. Capacity validation
10. Manufacturing date validation
11. IPFS URI validation
12. Hash format validation
13. Battery ID format validation
14. Metadata verification

Both active demonstration batteries achieved:

- Technical score: 100%
- Passed checks: 14/14
- Failed checks: 0
- Status: PASSED

These results represent internal technical checks,
not official European Union regulatory certification.

## Registered Battery Passports

| Battery | Chemistry | Capacity | Status |
|---|---|---|---|
| BAT-DEMO-002 | LFP | 75 kWh | Verified |
| BAT-DEMO-003 | LFP | 85 kWh | Verified |

Total active capacity: 160 kWh.

### Battery Passport 002

https://battery-passport-platform.vercel.app/battery/0x70fce3c006b501615123a7cd6451536c50fd47c1d30e8f43ed65bf522c6201b5

### Battery Passport 003

https://battery-passport-platform.vercel.app/battery/0x4c45099657e8c6a38d55156483a2c7ed53da6dda394f14dc478db457634a42bb

## REST API

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API information |
| GET | /health | System health |
| GET | /blockchain/status | Blockchain connection |
| GET | /batteries/count | Registered battery count |
| GET | /batteries/{id} | Digital battery passport |
| POST | /batteries/verify | Blockchain hash verification |
| POST | /batteries/{id}/verify-metadata | IPFS verification |
| POST | /batteries/register | Protected local registration |
| GET | /database/status | Database connection |
| GET | /database/batteries | Active battery records |
| POST | /ipfs/upload | Protected metadata upload |
| GET | /ipfs/metadata/{cid} | IPFS metadata retrieval |
| POST | /ipfs/verify | Metadata hash verification |
| GET | /compliance/status | Compliance Agent status |
| GET | /compliance/battery/{id} | Compliance assessment |

## Project Structure

    battery-passport-platform/
    |
    |-- contracts/
    |   |-- src/
    |   |   |-- BatteryPassport.sol
    |   |-- test/
    |   |   |-- BatteryPassport.t.sol
    |   |-- script/
    |
    |-- backend/
    |   |-- app/
    |   |   |-- main.py
    |   |   |-- database.py
    |   |   |-- models.py
    |   |   |-- sync.py
    |   |   |-- event_listener.py
    |   |   |-- ipfs_service.py
    |   |   |-- ipfs_routes.py
    |   |   |-- compliance_agent.py
    |   |   |-- compliance_routes.py
    |   |   |-- battery_passport_abi.json
    |   |-- requirements.txt
    |
    |-- frontend/
    |   |-- app/
    |   |-- package.json
    |
    |-- docs/
    |-- .github/
    |-- .env.example
    |-- .gitignore
    |-- start.sh
    |-- README.md

## Local Installation

Clone the repository:

    git clone https://github.com/Tamas22-cell/battery-passport-platform.git
    cd battery-passport-platform

Create a Python virtual environment:

    python -m venv .venv

Activate on Windows:

    .venv\Scripts\Activate.ps1

Install backend dependencies:

    pip install -r backend/requirements.txt

## Environment Configuration

Create a local .env file containing:

    RPC_URL=
    CONTRACT_ADDRESS=
    DATABASE_URL=
    BATTERY_API_KEY=
    PINATA_JWT=
    SYNC_START_BLOCK=

Never commit real credentials or private keys
to the GitHub repository.

## Run Backend

    python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000

Local API documentation:

http://127.0.0.1:8000/docs

## Run Frontend

    cd frontend
    npm install
    npm run dev

Local dashboard:

http://localhost:3000

## Run Event Listener

Continuous synchronization:

    python -m backend.app.event_listener

Single synchronization cycle:

    python -m backend.app.event_listener --once

## Smart Contract Testing

    cd contracts
    forge build
    forge test

## Frontend Production Build

    cd frontend
    npm run build

## Cloud Infrastructure

| Service | Purpose |
|---|---|
| Ethereum Sepolia | Blockchain infrastructure |
| Pinata | IPFS metadata storage |
| Neon | PostgreSQL database |
| Render | FastAPI and Event Listener |
| Vercel | Public frontend |
| GitHub | Source code management |

The Render service starts the backend and
Event Listener using the start.sh script.

## Verified Test Results

| Test | Result |
|---|---|
| Solidity tests | 13/13 passed |
| Smart contract deployment | Passed |
| Manufacturer authorization | Passed |
| Blockchain registration | Passed |
| IPFS upload | Passed |
| SHA-256 verification | Passed |
| PostgreSQL synchronization | Passed |
| Automatic event processing | Passed |
| Checkpoint persistence | Passed |
| Compliance assessment | 14/14 passed |
| Frontend production build | Passed |
| Public dashboard | Passed |
| Mobile QR code | Passed |

## Security

- Encrypted Foundry wallet keystore
- Manufacturer authorization
- API key authentication
- Environment variable configuration
- Restricted CORS configuration
- SHA-256 metadata verification
- Git exclusion of sensitive configuration
- Contract-specific database filtering
- Database checkpoint persistence

A preliminary Git security check was completed.
A comprehensive independent security audit
has not been performed.

## Current Limitations

- Ethereum Sepolia testnet environment.
- Demonstration battery data.
- Technical compliance is not legal certification.
- Render Free does not guarantee 24/7 execution.
- Synchronization resumes from the saved checkpoint.
- GitHub Actions synchronization is currently disabled.
- Production-grade monitoring and independent
  security auditing remain future improvements.

## Future Development

- Production blockchain deployment
- Extended regulatory data models
- Battery lifecycle tracking
- Recycling and sustainability records
- Manufacturer identity verification
- Advanced compliance assessment
- Enterprise integration
- Improved cloud monitoring
- Dedicated background worker infrastructure

## Project Status

Functional cloud-deployed MVP.

Blockchain registration, decentralized metadata storage,
automated verification, database synchronization,
technical compliance assessment and mobile-accessible
digital battery passports have been successfully tested.

## Author

Tamás Németh

Blockchain Engineering
Artificial Intelligence
Python Development
Smart Contracts
Cloud Infrastructure
Digital Identity Systems

GitHub:
https://github.com/Tamas22-cell

## Disclaimer

This project is an educational and technical
demonstration of blockchain-based Digital
Battery Passport infrastructure.

It does not represent an officially certified
EU Battery Passport solution.