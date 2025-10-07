from gen_primes import generate_large_prime


def pad(data: bytes, to_size: int) -> bytes:
    if len(data) % to_size == 0:
        return data

    add_padding = (-len(data) % to_size)
    return data + bytes([add_padding]) * add_padding


def unpad(data: bytes, max_size: int) -> bytes:
    if not data:
        return data

    last = data[-1]
    if last >= max_size:
        return data

    if data[-last:] == bytes([last]) * last:
        return data[:-last]

    return data


class PubKey:
    def __init__(self, mod: int, exp: int) -> None:
        self.mod = mod
        self.exp = exp

    def encrypt(self, data: bytes) -> bytes:
        mod_size = (self.mod.bit_length() + 7) // 8
        block_size = min(128, self.mod.bit_length() // 8)

        result = b""
        blocks_count = (len(data) + block_size - 1) // block_size

        for blocknum in range(blocks_count):
            print(f"encrypt block #{blocknum}")
            block_bytes = data[blocknum * block_size:(blocknum + 1) * block_size]
            print(f"block bytes: {block_bytes}")
            block_bytes = pad(block_bytes, block_size)
            print(f"block bytes padded: {block_bytes}")

            block = int.from_bytes(block_bytes, "big", signed=False)
            print(f"block: {block}")
            encrypted = pow(block, self.exp, self.mod)
            print(f"encrypted: {encrypted}")
            encrypted_bytes = encrypted.to_bytes(mod_size, "big", signed=False)
            print(f"encrypted bytes: {encrypted_bytes}")
            result += encrypted_bytes

            print("-"*32)

        return result


class PrivKey:
    def __init__(self, d: int, mod: int) -> None:
        self.d = d
        self.mod = mod

    def decrypt(self, data: bytes) -> bytes:
        mod_size = (self.mod.bit_length() + 7) // 8
        block_size = min(128, self.mod.bit_length() // 8)

        result = b""
        blocks_count = (len(data) + mod_size - 1) // mod_size

        for blocknum in range(blocks_count):
            print(f"decrypt block #{blocknum}")
            block_bytes = data[blocknum * mod_size:(blocknum + 1) * mod_size]
            print(f"encrypted bytes: {block_bytes}")

            encrypted = int.from_bytes(block_bytes, "big", signed=False)
            print(f"encrypted: {encrypted}")
            decrypted = pow(encrypted, self.d, self.mod)
            print(f"block: {decrypted}")
            decrypted_bytes = decrypted.to_bytes(block_size, "big", signed=False)
            print(f"block bytes padded: {decrypted_bytes}")
            decrypted_bytes = unpad(decrypted_bytes, block_size)
            print(f"block bytes: {decrypted_bytes}")
            result += decrypted_bytes

            print("-"*32)

        return result


def are_coprime(a: int, b: int) -> bool:
    while b:
        a, b = b, a % b

    return a == 1


def find_coprime(m: int) -> int:
    coprime = 2
    while not are_coprime(m, coprime):
        coprime += 1

    return coprime


def find_mod_inverse(a: int, m: int) -> int:
    old_r = a
    r = m
    old_s = 1
    s = 0

    while r > 0:
        quot = old_r // r

        r, old_r = old_r - quot * r, r
        s, old_s = old_s - quot * s, s

    if old_s < 0:
        old_s += m

    return old_s

def gen_key(size: int) -> tuple[PubKey, PrivKey]:
    p = generate_large_prime(size)
    q = generate_large_prime(size)

    mod = p * q
    phi_N = (p - 1) * (q - 1)

    exp = find_coprime(phi_N)
    d = find_mod_inverse(exp, phi_N)

    return PubKey(mod, exp), PrivKey(d, mod)


def main() -> None:
    pub, priv = gen_key(128)
    data = b"yep test 123"
    print(data)
    encrypted = pub.encrypt(data)
    print(encrypted)
    decrypted = priv.decrypt(encrypted)
    print(decrypted)


if __name__ == "__main__":
    main()
