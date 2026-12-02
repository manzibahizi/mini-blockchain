// blockchain.js - Block and Blockchain classes (follows the 1.7 lab guide)
const crypto = require("crypto");

class Block {
  // Step 1: index, timestamp, data, previousHash, nonce, hash
  constructor(index, data, previousHash = "") {
    this.index = index;
    this.timestamp = Date.now();
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  // Step 2: SHA-256 over all fields
  calculateHash() {
    return crypto
      .createHash("sha256")
      .update(this.index + this.previousHash + this.timestamp + JSON.stringify(this.data) + this.nonce)
      .digest("hex");
  }

  // Step 6: proof of work - find a nonce so the hash starts with "000" (difficulty 3)
  mine(difficulty) {
    const target = "0".repeat(difficulty);
    this.nonce = 0;
    this.hash = this.calculateHash(); // recalculate, so mining also works after data was changed
    while (!this.hash.startsWith(target)) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    return this.nonce;
  }
}

class Blockchain {
  // difficulty 0 = no proof of work (steps 1-5); 3, 4, 5 = proof of work (step 6)
  constructor(difficulty = 0) {
    this.difficulty = difficulty;
    const genesis = new Block(0, "Genesis block", "0"); // Step 3
    genesis.mine(difficulty);
    this.chain = [genesis];
  }

  latestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(data) {
    const block = new Block(this.chain.length, data, this.latestBlock().hash);
    block.mine(this.difficulty);
    this.chain.push(block);
    return block;
  }

  // Returns a text describing the first problem found, or null if the chain is fine
  findProblem() {
    const target = "0".repeat(this.difficulty);
    for (let i = 0; i < this.chain.length; i++) {
      const b = this.chain[i];
      if (b.hash !== b.calculateHash())
        return `block ${i}: stored hash does not match its contents`;
      if (!b.hash.startsWith(target))
        return `block ${i}: hash does not start with "${target}" (no proof of work)`;
      if (i > 0 && b.previousHash !== this.chain[i - 1].hash)
        return `block ${i}: previousHash does not match the hash of block ${i - 1}`;
    }
    return null;
  }

  // Step 4: true if every block's hash and link to the previous block are correct
  isChainValid() {
    return this.findProblem() === null;
  }
}

module.exports = { Block, Blockchain };
