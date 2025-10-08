// import {generateLargePrime} from "./gen_primes.js";

let VERBOSE = false;

function log(s = null) {
    if (VERBOSE) {
        console.log(s);
    }
}

function pad(data, toSize) {
    if (data.length % toSize === 0) return data;
    const addPadding = Math.floor(data.length / toSize + 1) * toSize - data.length;
    const padByte = Uint8Array.from({length: addPadding}, () => addPadding);
    const out = new Uint8Array(data.length + addPadding);
    out.set(data);
    out.set(padByte, data.length);
    return out;
}

function unpad(data, maxSize) {
    if (!data || data.length === 0) return data;
    const last = data[data.length - 1];
    if (last >= maxSize) return data;
    const slice = data.slice(data.length - last);
    for (let i = 0; i < slice.length; i++) if (slice[i] !== last) return data;
    return data.slice(0, data.length - last);
}

class PubKey {
    constructor(mod, exp) {
        this.mod = BigInt(mod);
        this.exp = BigInt(exp);
    }

    encrypt(data) {
        const modSize = Math.floor((this.mod.toString(2).length + 7) / 8);
        const blockSize = Math.min(128, Math.floor(this.mod.toString(2).length / 8));
        let result = new Uint8Array(0);
        const blocksCount = Math.floor((data.length + blockSize - 1) / blockSize);
        for (let blocknum = 0; blocknum < blocksCount; blocknum++) {
            log(`encrypt block #${blocknum}`);
            const slice = data.slice(blocknum * blockSize, (blocknum + 1) * blockSize);
            log(`block bytes: ${slice}`);
            const padded = pad(slice, blockSize);
            log(`block bytes padded: ${padded}`);
            const block = bytesToBigInt(padded);
            log(`block: ${block}`);
            const encrypted = modPow(block, this.exp, this.mod);
            log(`encrypted: ${encrypted}`);
            const encryptedBytes = bigIntToBytes(encrypted, modSize);
            log(`encrypted bytes: ${encryptedBytes}`);
            result = concatUint8(result, encryptedBytes);
            log("-".repeat(32));
        }
        return result;
    }
}

class PrivKey {
    constructor(d, mod) {
        this.d = BigInt(d);
        this.mod = BigInt(mod);
    }

    decrypt(data) {
        const modSize = Math.floor((this.mod.toString(2).length + 7) / 8);
        const blockSize = Math.min(128, Math.floor(this.mod.toString(2).length / 8));
        let result = new Uint8Array(0);
        const blocksCount = Math.floor((data.length + modSize - 1) / modSize);
        for (let blocknum = 0; blocknum < blocksCount; blocknum++) {
            log(`decrypt block #${blocknum}`);
            const blockBytes = data.slice(blocknum * modSize, (blocknum + 1) * modSize);
            log(`encrypted bytes: ${blockBytes}`);
            const encrypted = bytesToBigInt(blockBytes);
            log(`encrypted: ${encrypted}`);
            const decrypted = modPow(encrypted, this.d, this.mod);
            log(`block: ${decrypted}`);
            let decryptedBytes = bigIntToBytes(decrypted, blockSize);
            log(`block bytes padded: ${decryptedBytes}`);
            decryptedBytes = unpad(decryptedBytes, blockSize);
            log(`block bytes: ${decryptedBytes}`);
            result = concatUint8(result, decryptedBytes);
            log("-".repeat(32));
        }
        return result;
    }
}

function areCoprime(a, b) {
    let aa = BigInt(a);
    let bb = BigInt(b);
    while (bb) {
        const t = aa % bb;
        aa = bb;
        bb = t;
    }
    return aa === 1n;
}

function findCoprime(m) {
    let coprime = 2n;
    while (!areCoprime(m, coprime)) coprime += 1n;
    return coprime;
}

function findModInverse(a, m) {
    let old_r = BigInt(a);
    let r = BigInt(m);
    let old_s = 1n;
    let s = 0n;
    while (r > 0n) {
        const quot = old_r / r;
        [r, old_r] = [old_r - quot * r, r];
        [s, old_s] = [old_s - quot * s, s];
    }
    if (old_s < 0n) old_s += BigInt(m);
    return old_s;
}

function genKeys(size) {
    let p = -1n, q = -1n;

    while(p === -1n)
        p = generateLargePrime(size);
    while(q === -1n)
        q = generateLargePrime(size);

    const mod = BigInt(p) * BigInt(q);
    const phi_N = (BigInt(p) - 1n) * (BigInt(q) - 1n);
    const exp = findCoprime(phi_N);
    const d = findModInverse(exp, phi_N);
    return [new PubKey(mod, exp), new PrivKey(d, mod)];
}

function modPow(base, exp, mod) {
    let b = BigInt(base % mod);
    let e = BigInt(exp);
    let m = BigInt(mod);
    let result = 1n;
    while (e > 0n) {
        if (e & 1n) result = (result * b) % m;
        b = (b * b) % m;
        e >>= 1n;
    }
    return result;
}

function bytesToBigInt(bytes) {
    let result = 0n;
    for (let i = 0; i < bytes.length; i++) {
        result = (result << 8n) + BigInt(bytes[i]);
    }
    return result;
}

function bigIntToBytes(num, size) {
    let n = BigInt(num);
    const out = new Uint8Array(size);
    for (let i = size - 1; i >= 0; i--) {
        out[i] = Number(n & 0xffn);
        n >>= 8n;
    }
    return out;
}

function concatUint8(a, b) {
    const res = new Uint8Array(a.length + b.length);
    res.set(a, 0);
    res.set(b, a.length);
    return res;
}

// pub.encrypt(new TextEncoder().encode("yep 123"))

// export {genKeys};