/**
 * Problem 4: Three unique implementations of sum_to_n function
 * 
 * Task: Calculate the sum of all integers from 1 to n (inclusive)
 * Example: sum_to_n(5) === 1 + 2 + 3 + 4 + 5 === 15
 */

/**
 * Implementation A: Iterative Approach
 * Time: O(n), Space: O(1)
 * Simple loop that adds each number from 1 to n
 */
function sum_to_n_a(n) {
    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
}

/**
 * Implementation B: Mathematical Formula (Gauss's Formula)
 * Time: O(1), Space: O(1)
 * Uses the formula: n(n+1)/2 - most efficient approach
 */
function sum_to_n_b(n) {
    return (n * (n + 1)) / 2;
}

/**
 * Implementation C: Recursive Approach
 * Time: O(n), Space: O(n)
 * Recursive function with base case n === 1
 */
function sum_to_n_c(n) {
    if (n === 1) {
        return 1;
    }
    return n + sum_to_n_c(n - 1);
}

// Test function
function testAll() {
    const testCases = [1, 5, 10, 100];
    
    console.log("Testing all implementations:");
    console.log("================================");
    
    testCases.forEach(n => {
        console.log(`\nInput: n = ${n}`);
        console.log(`Iterative (A):     ${sum_to_n_a(n)}`);
        console.log(`Mathematical (B):  ${sum_to_n_b(n)}`);
        console.log(`Recursive (C):     ${sum_to_n_c(n)}`);
        
        // Verify all give same result
        const results = [sum_to_n_a(n), sum_to_n_b(n), sum_to_n_c(n)];
        const allEqual = results.every(result => result === results[0]);
        console.log(`All equal: ${allEqual ? '✅' : '❌'}`);
    });
}

// Performance test
function performanceTest(n) {
    console.log(`\nPerformance Test for n = ${n}:`);
    console.log("=====================================");
    
    const iterations = 100000;
    
    console.time("Iterative (A)");
    for (let i = 0; i < iterations; i++) {
        sum_to_n_a(n);
    }
    console.timeEnd("Iterative (A)");
    
    console.time("Mathematical (B)");
    for (let i = 0; i < iterations; i++) {
        sum_to_n_b(n);
    }
    console.timeEnd("Mathematical (B)");
    
    if (n <= 1000) {
        console.time("Recursive (C)");
        for (let i = 0; i < iterations; i++) {
            sum_to_n_c(n);
        }
        console.timeEnd("Recursive (C)");
    } else {
        console.log("Recursive (C): Skipped (n too large)");
    }
}

// Run tests
testAll();
performanceTest(1000);

// Export for use in other files
module.exports = { sum_to_n_a, sum_to_n_b, sum_to_n_c, testAll, performanceTest };
