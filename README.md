# Mini Blockchain Lab

Author: MANZI BAHIZI Bertin

A minimal blockchain in Node.js (no dependencies) that shows:
- blocks linked by SHA-256 hashes
- proof of work (hash must start with N zeros)
- chain validation
- a tamper test (changing block 2 breaks the chain)
- a Merkle root of several transactions (extension)
- mining time for difficulty 3, 4 and 5

## Run
```
node assignment.js
```
Requires Node.js 18 or newer.

## Files
- `blockchain.js` - Block and Blockchain classes (calculateHash, mine, addBlock, isChainValid)
- `merkle.js` - Merkle root (step 7, extension)
- `assignment.js` - runs steps 1-7 of the lab guide and prints the results
