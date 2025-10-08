const LOW_PRIMES = [
    3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107,
    109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229,
    233, 239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311, 313, 317, 331, 337, 347, 349, 353, 359,
    367, 373, 379, 383, 389, 397, 401, 409, 419, 421, 431, 433, 439, 443, 449, 457, 461, 463, 467, 479, 487, 491,
    499, 503, 509, 521, 523, 541, 547, 557, 563, 569, 571, 577, 587, 593, 599, 601, 607, 613, 617, 619, 631, 641,
    643, 647, 653, 659, 661, 673, 677, 683, 691, 701, 709, 719, 727, 733, 739, 743, 751, 757, 761, 769, 773, 787,
    797, 809, 811, 821, 823, 827, 829, 839, 853, 857, 859, 863, 877, 881, 883, 887, 907, 911, 919, 929, 937, 941,
    947, 953, 967, 971, 977, 983, 991, 997,
];

function randrange(min, max) {
    const range = BigInt(max) - BigInt(min);
    const bits = range.toString(2).length;
    while (true) {
        let rnd = 0n;
        const bytes = Math.ceil(bits / 8);
        const arr = new Uint8Array(bytes);
        crypto.getRandomValues(arr);
        for (let i = 0; i < arr.length; i++) rnd = (rnd << 8n) + BigInt(arr[i]);
        if (rnd <= (1n << BigInt(bits)) - 1n) {
            return BigInt(min) + (rnd % (range + 1n));
        }
    }
}

function modPow(base, exp, mod) {
    base = base % mod;
    let result = 1n;
    while (exp > 0n) {
        if (exp & 1n) result = (result * base) % mod;
        base = (base * base) % mod;
        exp >>= 1n;
    }
    return result;
}

function rabinMiller(n) {
    let s = n - 1n;
    let t = 0n;
    while ((s & 1n) === 0n) {
        s = s / 2n;
        t += 1n;
    }
    let k = 0;
    while (k < 128) {
        const a = randrange(2n, n - 1n);
        let v = modPow(a, s, n);
        if (v !== 1n) {
            let i = 0n;
            while (v !== n - 1n) {
                if (i === t - 1n) return false;
                i = i + 1n;
                v = (v * v) % n;
            }
        }
        k += 2;
    }
    return true;
}

function isPrime(n) {
    if (n < 3n || (n & 1n) === 0n) return false;
    for (const p of LOW_PRIMES) {
        const bp = BigInt(p);
        if (n === bp) return true;
        if (n % bp === 0n) return false;
    }
    return rabinMiller(n);
}

function generateLargePrime(k) {
    let tries = Math.floor(100 * (Math.log2(k) + 1));
    while (tries > 0) {
        const low = 2n ** BigInt(k - 1);
        const high = 2n ** BigInt(k) - 1n;
        const n = randrange(low, high);
        tries--;
        if (isPrime(n)) return n;
    }
    return -1n;
}

// export {generateLargePrime};