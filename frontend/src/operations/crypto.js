import CryptoJS from "crypto-js";

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64) {
  const normalized = base64.replace(/\s+/g, "");
  const binary = atob(normalized);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0)).buffer;
}

function pemToArrayBuffer(pem) {
  const base64 = pem
    .replace(/-----BEGIN [^-]+-----/g, "")
    .replace(/-----END [^-]+-----/g, "")
    .replace(/\s+/g, "");
  return base64ToArrayBuffer(base64);
}

function arrayBufferToPem(buffer, label) {
  const base64 = arrayBufferToBase64(buffer);
  const lines = base64.match(/.{1,64}/g) || [];
  return [`-----BEGIN ${label}-----`, ...lines, `-----END ${label}-----`].join("\n");
}

async function importPublicKey(pem) {
  return crypto.subtle.importKey(
    "spki",
    pemToArrayBuffer(pem),
    { name: "RSA-OAEP", hash: "SHA-256" },
    true,
    ["encrypt"]
  );
}

async function importPrivateKey(pem) {
  return crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(pem),
    { name: "RSA-OAEP", hash: "SHA-256" },
    true,
    ["decrypt"]
  );
}

export const sha256 = {
  name: "SHA-256",
  run: async (input) => CryptoJS.SHA256(input).toString()
};

export const md5 = {
  name: "MD5",
  run: async (input) => CryptoJS.MD5(input).toString()
};

export const sha1 = {
  name: "SHA-1",
  run: async (input) => CryptoJS.SHA1(input).toString()
};

export const sha224 = {
  name: "SHA-224",
  run: async (input) => CryptoJS.SHA224(input).toString()
};

export const sha384 = {
  name: "SHA-384",
  run: async (input) => CryptoJS.SHA384(input).toString()
};

export const sha512 = {
  name: "SHA-512",
  run: async (input) => CryptoJS.SHA512(input).toString()
};

export const aes_encrypt = {
  name: "AES Encrypt",
  run: async (input, args) => {
    const key = args.key || "secret";
    return CryptoJS.AES.encrypt(input, key).toString();
  }
};

export const aes_decrypt = {
  name: "AES Decrypt",
  run: async (input, args) => {
    const key = args.key || "secret";
    const bytes = CryptoJS.AES.decrypt(input, key);
    const output = bytes.toString(CryptoJS.enc.Utf8);

    if (!output) {
      throw new Error("Decryption failed or produced empty output");
    }

    return output;
  }
};

export const des_encrypt = {
  name: "DES Encrypt",
  run: async (input, args) => {
    const key = args.key || "secret";
    return CryptoJS.DES.encrypt(input, key).toString();
  }
};

export const des_decrypt = {
  name: "DES Decrypt",
  run: async (input, args) => {
    const key = args.key || "secret";
    const bytes = CryptoJS.DES.decrypt(input, key);
    const output = bytes.toString(CryptoJS.enc.Utf8);

    if (!output) {
      throw new Error("Decryption failed or produced empty output");
    }

    return output;
  }
};

export const xor = {
  name: "XOR",
  run: async (input, args) => {
    const key = args.key || "key";
    if (!key) {
      throw new Error("XOR requires a key");
    }

    let output = "";
    for (let index = 0; index < input.length; index += 1) {
      output += String.fromCharCode(
        input.charCodeAt(index) ^ key.charCodeAt(index % key.length)
      );
    }
    return output;
  }
};

export const rsa_generate = {
  name: "RSA Generate",
  run: async (_input, args) => {
    const modulusLength = Number(args.bits ?? 2048);
    const keyPair = await crypto.subtle.generateKey(
      {
        name: "RSA-OAEP",
        modulusLength,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256"
      },
      true,
      ["encrypt", "decrypt"]
    );

    const publicKey = await crypto.subtle.exportKey("spki", keyPair.publicKey);
    const privateKey = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);

    return JSON.stringify(
      {
        algorithm: "RSA-OAEP",
        bits: modulusLength,
        publicKey: arrayBufferToPem(publicKey, "PUBLIC KEY"),
        privateKey: arrayBufferToPem(privateKey, "PRIVATE KEY")
      },
      null,
      2
    );
  }
};

export const rsa_encrypt = {
  name: "RSA Encrypt",
  run: async (input, args) => {
    if (!args.publicKey) {
      throw new Error("RSA encryption requires a public key");
    }

    const publicKey = await importPublicKey(args.publicKey);
    const encoded = new TextEncoder().encode(input);
    const encrypted = await crypto.subtle.encrypt({ name: "RSA-OAEP" }, publicKey, encoded);
    return arrayBufferToBase64(encrypted);
  }
};

export const rsa_decrypt = {
  name: "RSA Decrypt",
  run: async (input, args) => {
    if (!args.privateKey) {
      throw new Error("RSA decryption requires a private key");
    }

    const privateKey = await importPrivateKey(args.privateKey);
    const encrypted = base64ToArrayBuffer(input);
    const decrypted = await crypto.subtle.decrypt({ name: "RSA-OAEP" }, privateKey, encrypted);
    return new TextDecoder().decode(decrypted);
  }
};
