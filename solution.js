const fs = require("fs");
const readline = require("readline");

// CLI Interface
const cli = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

/* ---------- Utility Functions ---------- */

// Convert any base value to BigInt (decimal)
const toDecimal = (num, base) => {
    return BigInt(parseInt(num, base));
};

// Lagrange Polynomial Constant Term Calculation
const reconstructSecret = (coords, threshold) => {
    let constant = 0n;

    for (let a = 0; a < threshold; a++) {
        let xA = coords[a].x;
        let yA = coords[a].y;

        let top = 1n;
        let bottom = 1n;

        for (let b = 0; b < threshold; b++) {
            if (a !== b) {
                let xB = coords[b].x;
                top *= -xB;
                bottom *= (xA - xB);
            }
        }

        constant += (yA * top) / bottom;
    }

    return constant;
};

/* ---------- Test Case Execution ---------- */

const executeTest = (jsonData, label) => {
    console.log("\n" + "=".repeat(50));
    console.log(label);
    console.log("=".repeat(50));

    const { n, k } = jsonData.keys;

    console.log(`n (number of shares): ${n}`);
    console.log(`k (threshold): ${k}`);
    console.log(`Polynomial Degree: ${k - 1}\n`);

    let coordinates = [];

    Object.keys(jsonData).forEach(key => {
        if (key !== "keys") {
            const data = jsonData[key];
            const base = Number(data.base);
            const val = data.value;

            const x = BigInt(key);
            const y = toDecimal(val, base);

            coordinates.push({ x, y });

            console.log(`Share ${key}: x=${x}, y=${y}`);
            console.log(`  Source -> base ${base}, value "${val}"`);
        }
    });

    console.log("\nFinal Points:");
    console.log(coordinates.map(p => `(${p.x},${p.y})`).join(", "));

    const secret = reconstructSecret(coordinates, k);

    console.log("\n" + "*".repeat(50));
    console.log(`SECRET (c): ${secret}`);
    console.log("*".repeat(50));

    return secret;
};

/* ---------- Main Program ---------- */

const startProgram = () => {
    console.log("\n╔══════════════════════════════════════════════╗");
    console.log("║   THAMMINENI SRILAKSHMI SOLUTION               ║");
    console.log("║   Lagrange Interpolation Method                ║");
    console.log("╚══════════════════════════════════════════════╝");

    console.log("\nChoose an option:");
    console.log("1 → Run Test Case 1");
    console.log("2 → Run Test Case 2");
    console.log("3 → Run Both");

    cli.question("\nEnter choice (1/2/3): ", (input) => {
        let output = {};

        if (input === "1" || input === "3") {
            const tc1 = JSON.parse(fs.readFileSync("testcase1.json", "utf8"));
            const secret1 = executeTest(tc1, "TEST CASE 1");
            output.testCase1 = {
                secret: secret1.toString(),
                n: tc1.keys.n,
                k: tc1.keys.k
            };
        }

        if (input === "2" || input === "3") {
            const tc2 = JSON.parse(fs.readFileSync("testcase2.json", "utf8"));
            const secret2 = executeTest(tc2, "TEST CASE 2");
            output.testCase2 = {
                secret: secret2.toString(),
                n: tc2.keys.n,
                k: tc2.keys.k
            };
        }

        if (!["1", "2", "3"].includes(input)) {
            console.log("❌ Invalid option. Restart and try again.");
            cli.close();
            return;
        }

        console.log("\n" + "=".repeat(50));
        console.log("FINAL RESULT");
        console.log("=".repeat(50));

        Object.keys(output).forEach(key => {
            console.log(`${key} Secret: ${output[key].secret}`);
        });

        fs.writeFileSync("output.json", JSON.stringify(output, null, 2));
        console.log("\n✅ Output written to output.json");

        cli.close();
    });
};

startProgram();
