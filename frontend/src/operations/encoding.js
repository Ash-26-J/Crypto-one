function encodeBase64(input) {
  const bytes = new TextEncoder().encode(input);
  return btoa(String.fromCharCode(...bytes));
}

function normalizeBase64(input) {
  const normalized = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const remainder = normalized.length % 4;

  if (remainder === 1) {
    throw new Error("Input is not valid Base64");
  }

  return remainder === 0 ? normalized : normalized.padEnd(normalized.length + (4 - remainder), "=");
}

function decodeBase64(input) {
  const normalized = normalizeBase64(input);

  try {
    const bytes = Uint8Array.from(atob(normalized), (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch (_error) {
    throw new Error("Input is not valid Base64");
  }
}

function normalizeHex(input) {
  return input.replace(/\s+/g, "");
}

export const base64_encode = {
  name: "Base64 Encode",
  run: async (input) => encodeBase64(input)
};

export const base64_decode = {
  name: "Base64 Decode",
  run: async (input) => decodeBase64(input)
};

export const hex_encode = {
  name: "Hex Encode",
  run: async (input) =>
    Array.from(input)
      .map((character) => character.charCodeAt(0).toString(16).padStart(2, "0"))
      .join("")
};

export const hex_decode = {
  name: "Hex Decode",
  run: async (input) => {
    const normalized = normalizeHex(input);
    if (!normalized || normalized.length % 2 !== 0) {
      throw new Error("Hex input must contain an even number of characters");
    }

    const bytes = normalized.match(/.{1,2}/g) || [];
    return bytes.map((byte) => String.fromCharCode(parseInt(byte, 16))).join("");
  }
};

// Aliases for compatibility with the earlier starter naming.
export const text_to_hex = hex_encode;
export const hex_to_text = hex_decode;
