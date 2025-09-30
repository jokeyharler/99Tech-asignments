# Problem 4: Sum to N - Three JavaScript Implementations

## Task
Calculate the sum of all integers from 1 to n (inclusive).

**Example:** `sum_to_n(5) === 1 + 2 + 3 + 4 + 5 === 15`

## Three Implementations

### A. Iterative Approach
```javascript
function sum_to_n_a(n) {
    let sum = 0;
    for (let i = 1; i <= n; i++) {
        sum += i;
    }
    return sum;
}
```
- **Time:** O(n), **Space:** O(1)
- Simple loop, easy to understand

### B. Mathematical Formula (Gauss's Formula)
```javascript
function sum_to_n_b(n) {
    return (n * (n + 1)) / 2;
}
```
- **Time:** O(1), **Space:** O(1)
- **Best choice** - most efficient

### C. Recursive Approach
```javascript
function sum_to_n_c(n) {
    if (n === 1) {
        return 1;
    }
    return n + sum_to_n_c(n - 1);
}
```
- **Time:** O(n), **Space:** O(n)
- Elegant but uses more memory

## Usage
```bash
node sum_to_n.js
```

## Recommendation
Use **Implementation B** for production - it's the fastest with constant time complexity.
