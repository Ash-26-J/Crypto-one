import base64
import hashlib
import json
from collections.abc import Callable

from Crypto.Cipher import AES, DES, PKCS1_OAEP
from Crypto.PublicKey import RSA
from Crypto.Random import get_random_bytes
from Crypto.Util.Padding import pad, unpad


OperationHandler = Callable[[str, dict], str]


def normalize_base64(value: str) -> str:
    normalized = value.replace(" ", "").replace("\n", "").replace("\r", "")
    normalized = normalized.replace("-", "+").replace("_", "/")
    remainder = len(normalized) % 4
    if remainder == 1:
        raise ValueError("Input is not valid Base64")
    if remainder:
        normalized += "=" * (4 - remainder)
    return normalized


def base64_encode(value: str, _args: dict) -> str:
    return base64.b64encode(value.encode("utf-8")).decode("utf-8")


def base64_decode(value: str, _args: dict) -> str:
    decoded = base64.b64decode(normalize_base64(value))
    return decoded.decode("utf-8")


def hex_encode(value: str, _args: dict) -> str:
    return value.encode("utf-8").hex()


def hex_decode(value: str, _args: dict) -> str:
    normalized = "".join(value.split())
    if not normalized or len(normalized) % 2 != 0:
        raise ValueError("Hex input must contain an even number of characters")
    return bytes.fromhex(normalized).decode("utf-8")


def text_to_hex(value: str, args: dict) -> str:
    return hex_encode(value, args)


def hex_to_text(value: str, args: dict) -> str:
    return hex_decode(value, args)


def xor(value: str, args: dict) -> str:
    key = str(args.get("key", ""))
    if not key:
        raise ValueError("XOR operation requires a non-empty key")

    output = []
    for index, character in enumerate(value):
        output.append(chr(ord(character) ^ ord(key[index % len(key)])))
    return "".join(output)


def shift_letter(character: str, shift: int) -> str:
    if "a" <= character <= "z":
        base = ord("a")
    elif "A" <= character <= "Z":
        base = ord("A")
    else:
        return character

    normalized = ((ord(character) - base + shift) % 26 + 26) % 26
    return chr(base + normalized)


def caesar_cipher(value: str, args: dict) -> str:
    shift = int(args.get("shift", 0))
    return "".join(shift_letter(character, shift) for character in value)


def caesar(value: str, args: dict) -> str:
    return caesar_cipher(value, args)


def rot13(value: str, _args: dict) -> str:
    return "".join(shift_letter(character, 13) for character in value)


def rot_n(value: str, args: dict) -> str:
    shift = int(args.get("shift", 13))
    return "".join(shift_letter(character, shift) for character in value)


def normalize_keyword(keyword: str) -> str:
    normalized = "".join(character for character in str(keyword) if character.isalpha()).upper()
    if not normalized:
        raise ValueError("A keyword is required")
    return normalized


def run_vigenere(value: str, keyword: str, direction: str) -> str:
    normalized_keyword = normalize_keyword(keyword)
    keyword_index = 0
    output = []

    for character in value:
        if not character.isalpha():
            output.append(character)
            continue

        shift = ord(normalized_keyword[keyword_index % len(normalized_keyword)]) - ord("A")
        keyword_index += 1
        output.append(shift_letter(character, -shift if direction == "decrypt" else shift))

    return "".join(output)


def vigenere_encrypt(value: str, args: dict) -> str:
    return run_vigenere(value, str(args.get("key", "")), "encrypt")


def vigenere_decrypt(value: str, args: dict) -> str:
    return run_vigenere(value, str(args.get("key", "")), "decrypt")


def build_rail_fence_rows(value: str, rails: int) -> list[list[str]]:
    rows = [[] for _ in range(rails)]
    row = 0
    direction = 1

    for character in value:
        rows[row].append(character)
        if row == 0:
            direction = 1
        elif row == rails - 1:
            direction = -1
        row += direction

    return rows


def rail_fence_encrypt(value: str, args: dict) -> str:
    rails = int(args.get("rails", 3))
    if rails < 2:
        raise ValueError("Rails must be at least 2")
    return "".join(character for row in build_rail_fence_rows(value, rails) for character in row)


def rail_fence_decrypt(value: str, args: dict) -> str:
    rails = int(args.get("rails", 3))
    if rails < 2:
        raise ValueError("Rails must be at least 2")

    pattern = []
    row = 0
    direction = 1

    for _ in value:
        pattern.append(row)
        if row == 0:
            direction = 1
        elif row == rails - 1:
            direction = -1
        row += direction

    counts = [0] * rails
    for pattern_row in pattern:
        counts[pattern_row] += 1

    buckets: list[list[str]] = []
    offset = 0
    for count in counts:
        buckets.append(list(value[offset : offset + count]))
        offset += count

    return "".join(buckets[pattern_row].pop(0) for pattern_row in pattern)


def md5(value: str, _args: dict) -> str:
    return hashlib.md5(value.encode("utf-8")).hexdigest()


def sha1(value: str, _args: dict) -> str:
    return hashlib.sha1(value.encode("utf-8")).hexdigest()


def sha224(value: str, _args: dict) -> str:
    return hashlib.sha224(value.encode("utf-8")).hexdigest()


def sha256(value: str, _args: dict) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def sha384(value: str, _args: dict) -> str:
    return hashlib.sha384(value.encode("utf-8")).hexdigest()


def sha512(value: str, _args: dict) -> str:
    return hashlib.sha512(value.encode("utf-8")).hexdigest()


def derive_aes_key(key: str) -> bytes:
    return hashlib.sha256(key.encode("utf-8")).digest()


def derive_des_key(key: str) -> bytes:
    return hashlib.md5(key.encode("utf-8")).digest()[:8]


def aes_encrypt(value: str, args: dict) -> str:
    key = str(args.get("key", "secret"))
    iv = get_random_bytes(16)
    cipher = AES.new(derive_aes_key(key), AES.MODE_CBC, iv)
    ciphertext = cipher.encrypt(pad(value.encode("utf-8"), AES.block_size))
    return base64.b64encode(iv + ciphertext).decode("utf-8")


def aes_decrypt(value: str, args: dict) -> str:
    key = str(args.get("key", "secret"))
    raw = base64.b64decode(normalize_base64(value))
    if len(raw) < 16:
        raise ValueError("Ciphertext is too short")
    iv = raw[:16]
    ciphertext = raw[16:]
    cipher = AES.new(derive_aes_key(key), AES.MODE_CBC, iv)
    try:
        plaintext = unpad(cipher.decrypt(ciphertext), AES.block_size)
    except ValueError as exc:
        raise ValueError("Decryption failed") from exc
    return plaintext.decode("utf-8")


def des_encrypt(value: str, args: dict) -> str:
    key = str(args.get("key", "secret"))
    iv = get_random_bytes(8)
    cipher = DES.new(derive_des_key(key), DES.MODE_CBC, iv)
    ciphertext = cipher.encrypt(pad(value.encode("utf-8"), DES.block_size))
    return base64.b64encode(iv + ciphertext).decode("utf-8")


def des_decrypt(value: str, args: dict) -> str:
    key = str(args.get("key", "secret"))
    raw = base64.b64decode(normalize_base64(value))
    if len(raw) < 8:
        raise ValueError("Ciphertext is too short")
    iv = raw[:8]
    ciphertext = raw[8:]
    cipher = DES.new(derive_des_key(key), DES.MODE_CBC, iv)
    try:
        plaintext = unpad(cipher.decrypt(ciphertext), DES.block_size)
    except ValueError as exc:
        raise ValueError("Decryption failed") from exc
    return plaintext.decode("utf-8")


def rsa_generate(_value: str, args: dict) -> str:
    bits = int(args.get("bits", 2048))
    if bits < 1024:
        raise ValueError("RSA key size must be at least 1024 bits")
    key = RSA.generate(bits)
    return json.dumps(
        {
            "algorithm": "RSA-OAEP",
            "bits": bits,
            "publicKey": key.publickey().export_key().decode("utf-8"),
            "privateKey": key.export_key().decode("utf-8"),
        },
        indent=2,
    )


def rsa_encrypt(value: str, args: dict) -> str:
    public_key_pem = str(args.get("publicKey", ""))
    if not public_key_pem:
        raise ValueError("RSA encryption requires a public key")
    public_key = RSA.import_key(public_key_pem)
    cipher = PKCS1_OAEP.new(public_key)
    ciphertext = cipher.encrypt(value.encode("utf-8"))
    return base64.b64encode(ciphertext).decode("utf-8")


def rsa_decrypt(value: str, args: dict) -> str:
    private_key_pem = str(args.get("privateKey", ""))
    if not private_key_pem:
        raise ValueError("RSA decryption requires a private key")
    private_key = RSA.import_key(private_key_pem)
    cipher = PKCS1_OAEP.new(private_key)
    plaintext = cipher.decrypt(base64.b64decode(normalize_base64(value)))
    return plaintext.decode("utf-8")


OPERATION_MAP: dict[str, OperationHandler] = {
    "base64_encode": base64_encode,
    "base64_decode": base64_decode,
    "hex_encode": hex_encode,
    "hex_decode": hex_decode,
    "text_to_hex": text_to_hex,
    "hex_to_text": hex_to_text,
    "xor": xor,
    "caesar": caesar,
    "caesar_cipher": caesar_cipher,
    "rot13": rot13,
    "rot_n": rot_n,
    "vigenere_encrypt": vigenere_encrypt,
    "vigenere_decrypt": vigenere_decrypt,
    "rail_fence_encrypt": rail_fence_encrypt,
    "rail_fence_decrypt": rail_fence_decrypt,
    "md5": md5,
    "sha1": sha1,
    "sha224": sha224,
    "sha256": sha256,
    "sha384": sha384,
    "sha512": sha512,
    "aes_encrypt": aes_encrypt,
    "aes_decrypt": aes_decrypt,
    "des_encrypt": des_encrypt,
    "des_decrypt": des_decrypt,
    "rsa_generate": rsa_generate,
    "rsa_encrypt": rsa_encrypt,
    "rsa_decrypt": rsa_decrypt,
}
