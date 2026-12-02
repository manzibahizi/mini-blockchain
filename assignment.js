// assignment.js - runs every step of the 1.7 lab and prints the results
const { Block, Blockchain } = require("./blockchain");
const { merkleRoot } = require("./merkle");

const short = (h) => h.slice(0, 16) + "...";
const show = (bc) =>
  bc.chain.forEach((b) =>
    console.log(
      `Block ${b.index} | nonce ${String(b.nonce).padStart(5)} | prev ${short(b.previousHash)} | hash ${short(b.hash)} | ${JSON.stringify(b.data)}`
    )
  );
const checks = [];
const check = (name, ok) => { checks.push([name, ok]); };

const deliveries = [
  { farmer: "Uwimana", kg: 120 },
  { farmer: "Mukamana", kg: 95 },
  { farmer: "Habimana", kg: 150 },
];

// ---------- Steps 1-5: chain without proof of work ----------
console.log("=== STEPS 1-5: Cooperative deliveries chain (no proof of work) ===");
const bc = new Blockchain(0);
deliveries.forEach((d) => bc.addBlock(d));
show(bc);
const valid1 = bc.isChainValid();
console.log("isChainValid():", valid1);
check("Valid chain returns true", valid1 === true);

bc.chain[2].data = { farmer: "Mukamana", kg: 950 }; // tamper: 95 -> 950
console.log("\nTamper: block 2 data changed (95 kg -> 950 kg)");
console.log("isChainValid():", bc.isChainValid(), "->", bc.findProblem());
check("Tampered chain returns false", bc.isChainValid() === false);

// Step 5 detail: what an attacker must do to hide the change (no proof of work yet)
bc.chain[2].hash = bc.chain[2].calculateHash();
console.log("Attacker recalculates block 2 hash -> isChainValid():", bc.isChainValid(), "->", bc.findProblem());

// ---------- Step 6: proof of work ----------
console.log("\n=== STEP 6: Proof of work (hash must start with \"000\") ===");
const pow = new Blockchain(3);
deliveries.forEach((d) => pow.addBlock(d));
show(pow);
console.log("isChainValid():", pow.isChainValid());
check("PoW chain valid, all hashes start with 000", pow.isChainValid() && pow.chain.every((b) => b.hash.startsWith("000")));

pow.chain[2].data = { farmer: "Mukamana", kg: 950 };
console.log("\nTamper block 2 -> isChainValid():", pow.isChainValid(), "->", pow.findProblem());
pow.chain[2].mine(3); // attacker re-mines block 2 only
console.log("Re-mine block 2 only -> isChainValid():", pow.isChainValid(), "->", pow.findProblem());
const t0 = process.hrtime.bigint();
pow.chain[3].previousHash = pow.chain[2].hash;
pow.chain[3].mine(3);
const redoMs = Number(process.hrtime.bigint() - t0) / 1e6;
console.log(`Re-mine block 3 too  -> isChainValid(): ${pow.isChainValid()} (extra work ${redoMs.toFixed(1)} ms)`);

console.log("\nMining time by difficulty (average of 5 runs):");
console.log("Difficulty | Avg nonce attempts | Avg time (ms)");
const times = {};
for (const d of [3, 4, 5]) {
  let ms = 0, nonces = 0; const runs = 5;
  for (let r = 0; r < runs; r++) {
    const b = new Block(1, { run: r, difficulty: d }, "0");
    const s = process.hrtime.bigint();
    nonces += b.mine(d);
    ms += Number(process.hrtime.bigint() - s) / 1e6;
  }
  times[d] = ms / runs;
  console.log(`${String(d).padStart(10)} | ${String(Math.round(nonces / runs)).padStart(18)} | ${(ms / runs).toFixed(1).padStart(13)}`);
}
check("Higher difficulty takes much longer (5 > 4 > 3)", times[5] > times[4] && times[4] > times[3]);

// ---------- Step 7: Merkle root (extension) ----------
console.log("\n=== STEP 7 (extension): Merkle root of 4 transactions ===");
const txs = [
  { farmer: "Uwimana", kg: 120 }, { farmer: "Mukamana", kg: 95 },
  { farmer: "Habimana", kg: 150 }, { farmer: "Ingabire", kg: 80 },
];
const root1 = merkleRoot(txs);
console.log("Merkle root          :", short(root1));
txs[1].kg = 950;
const root2 = merkleRoot(txs);
console.log("After changing 1 tx  :", short(root2));
console.log("Roots equal?         :", root1 === root2);
check("Changing one transaction changes the Merkle root", root1 !== root2);

console.log("\n=== SUMMARY OF CHECKS ===");
checks.forEach(([n, ok]) => console.log(`${ok ? "PASS" : "FAIL"}  ${n}`));
