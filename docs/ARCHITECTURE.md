# Battery Passport Platform — Architecture

**Author:** Tamás Németh | **Status:** Cloud-deployed testnet MVP | **API:** 1.3.0

## 1. System overview

The platform separates immutable battery identity from off-chain metadata and a queryable database projection.

```mermaid
flowchart TD
    M[Authorized manufacturer] -->|Metadata upload| P[IPFS / Pinata]
    M -->|Signed registration| E[Ethereum Sepolia]
    P -->|CID and SHA-256| M
    E -->|BatteryRegistered| L[Event listener]
    L -->|Read contract| E
    L -->|Index battery| D[(Neon PostgreSQL)]
    L -->|Fetch metadata bytes| P
    L -->|Persist hash verification| D
    D --> A[FastAPI on Render]
    E --> A
    A --> C[Rule-based compliance assessment]
    A --> F[Next.js on Vercel]
    C --> F
    F --> Q[Public passport / QR code]
```

## 2. Component inventory

| Layer | Implementation | Responsibility |
|---|---|---|
| Contract | contracts/src/BatteryPassport.sol | Registration, authorization, hash commitment |
| Backend | backend/app/main.py | REST API, blockchain reads and verification |
| Storage | backend/app/ipfs_service.py | Deterministic metadata serialization and Pinata upload |
| Indexer | backend/app/event_listener.py, sync.py | Event ingestion and database synchronization |
| Persistence | backend/app/database.py, models.py | SQLAlchemy / Neon PostgreSQL |
| Assessment | backend/app/compliance_agent.py | Fourteen deterministic technical checks |
| UI | frontend/app/page.tsx | Registry and service indicators |
| Runtime | start.sh | Uvicorn and background listener |

## 3. Blockchain and identity

Solidity 0.8.28; Sepolia chain ID 11155111. Contract address documented in README: `0x2ae40E226Ce85A96543e4d7FbC81b36189aAA61A`.

The deployer becomes owner and authorized manufacturer. Only the owner can authorize or revoke manufacturers. Registration requires an authorized sender, nonempty serial, positive capacity, nonzero hash and a valid historical manufacturing timestamp.

Battery ID is `keccak256(abi.encode(msg.sender, serialNumber))`. The ID is unique within the contract for the manufacturer wallet and serial pair. Registration emits BatteryRegistered with battery ID and sender. Records have no update or deletion method in the current contract. Manufacturer names are supplied strings, not independently verified legal identities.

## 4. Metadata and cryptography

Metadata schema 1.0 contains serial number, manufacturer, chemistry, capacity in Wh and Unix manufacturing timestamp. JSON is serialized with sorted keys, compact separators and UTF-8 encoding; SHA-256 commits to those bytes. Pinata uploads the public file and returns a CID. The contract stores the IPFS URI and hash.

Verification fetches the referenced IPFS bytes, computes SHA-256, compares with the contract commitment and updates exactly one matching database row scoped by chain, contract, battery ID, URI and hash. A match establishes byte integrity, not the truth of manufacturer claims or physical battery identity. Public metadata must not contain confidential or personal information.

## 5. Synchronization and persistence

The listener polls every 15 seconds, uses a six-block confirmation threshold and processes batches of up to 100 blocks. Each registration event triggers database synchronization followed by metadata verification. The checkpoint advances after a successful batch; exceptions trigger a retry. Invalid URI responses are handled separately. Restart resumes from the saved checkpoint plus one; initial start uses SYNC_START_BLOCK or a recent 100-block window.

The batteries table stores battery ID, serial, manufacturer, chemistry, capacity, timestamp, URI, hash, contract, chain, optional transaction hash, verification flag and creation time. The sync_checkpoints table uniquely identifies a chain/contract pair and records the last processed block.

The database is a derived projection, not the authoritative on-chain registry. Current battery_id uniqueness is global in the database; a multi-chain deployment should use a composite identity. Six confirmations reduce but do not eliminate reorganization risk. Deep reorg recovery and atomic batch/checkpoint handling require further engineering.

## 6. API and trust boundaries

| Endpoint group | Function |
|---|---|
| /health, /blockchain/status, /database/status | Service checks |
| /batteries/count, /batteries/{id} | Contract reads |
| /batteries/verify | Compare supplied hash with contract |
| /batteries/{id}/verify-metadata | Retrieve IPFS data and persist verification |
| /batteries/register | API-key-protected local Anvil registration only |
| /database/batteries | Indexed records for active chain and contract |
| /ipfs/* | Metadata operations |
| /compliance/* | Technical assessment |

The registration API explicitly rejects chain IDs other than 31337; Sepolia registrations use an authorized wallet outside that endpoint. X-API-Key authentication uses constant-time comparison and fails closed if missing configuration. CORS allows the listed local origins and production Vercel domain. CORS is not authentication. Public verification writes need rate limiting and abuse controls before production.

## 7. Technical compliance agent

Eight presence checks and six validation checks cover capacity, manufacturing date, URI format, hash format, battery ID format and metadata verification. Score equals passed checks divided by 14 times 100. PASSED requires all checks; otherwise REVIEW_REQUIRED. The agent is deterministic Python logic, not an LLM.

The MVP is not certified under EU battery legislation. A separate legal mapping, access policies, lifecycle information, sustainability data and independent assessment are needed before any regulatory compliance claim.

## 8. Frontend and deployment

The Next.js client uses NEXT_PUBLIC_API_URL and refreshes blockchain status, database status and the battery registry every 15 seconds. The README documents public passport pages and QR access. Render runs Uvicorn and the listener using start.sh; Vercel hosts the frontend; Neon stores the index; Pinata hosts metadata.

Configuration: RPC_URL, CONTRACT_ADDRESS, DATABASE_URL, BATTERY_API_KEY, PINATA_JWT, SYNC_START_BLOCK. Keep secrets server-side and out of Git. NEXT_PUBLIC_API_URL is public configuration.

Free-tier sleeping and the unsupervised background listener can interrupt indexing. An independent worker, heartbeat, alerts, structured logs, backup and recovery tests are recommended. The health endpoint alone does not establish listener health.

## 9. Verification strategy

Run `forge test` from contracts, `npm run build` from frontend and backend API smoke tests. Verify authorized and unauthorized registration, duplicate rejection, metadata tampering, missing IPFS content, checkpoint restart, database isolation and public passport links. README reports 13/13 Solidity tests and 14/14 technical checks on two demo records; these are historical project-reported results, not a new test execution.

## 10. References

- [Dashboard](https://battery-passport-platform.vercel.app)
- [OpenAPI](https://battery-passport-platform-lpu4.onrender.com/docs)
- [Sepolia contract](https://sepolia.etherscan.io/address/0x2ae40E226Ce85A96543e4d7FbC81b36189aAA61A)
- [Source repository](https://github.com/Tamas22-cell/battery-passport-platform)

Documentation based on repository source inspection. No independent audit or live deployment verification is implied.
