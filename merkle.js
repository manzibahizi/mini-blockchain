// merkle.js - Step 7 (extension): Merkle root of several transactions in a block
const crypto = require("crypto");
const sha256 = (t) => crypto.createHash("sha256").update(t).digest("hex");

function merkleRoot(transactions) {
  if (transactions.length === 0) return sha256("");
  let level = transactions.map((tx) => sha256(JSON.stringify(tx)));
  while (level.length > 1) {
    if (level.length % 2 === 1) level.push(level[level.length - 1]); // duplicate last if odd
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(sha256(level[i] + level[i + 1]));
    level = next;
  }
  return level[0];
}

module.exports = { merkleRoot };
