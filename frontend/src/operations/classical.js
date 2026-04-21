function shiftLetter(character, shift) {
  const isUppercase = character >= "A" && character <= "Z";
  const isLowercase = character >= "a" && character <= "z";

  if (!isUppercase && !isLowercase) {
    return character;
  }

  const base = isUppercase ? 65 : 97;
  const normalized = ((character.charCodeAt(0) - base + shift) % 26 + 26) % 26;
  return String.fromCharCode(base + normalized);
}

function normalizeKeyword(keyword) {
  const normalized = String(keyword || "").replace(/[^a-z]/gi, "").toUpperCase();
  if (!normalized) {
    throw new Error("A keyword is required");
  }
  return normalized;
}

function runVigenere(input, keyword, direction) {
  const normalizedKeyword = normalizeKeyword(keyword);
  let keywordIndex = 0;

  return Array.from(input)
    .map((character) => {
      if (!/[a-z]/i.test(character)) {
        return character;
      }

      const shift = normalizedKeyword.charCodeAt(keywordIndex % normalizedKeyword.length) - 65;
      keywordIndex += 1;
      return shiftLetter(character, direction === "decrypt" ? -shift : shift);
    })
    .join("");
}

function buildRailFenceRows(input, rails) {
  const rows = Array.from({ length: rails }, () => []);
  let row = 0;
  let direction = 1;

  for (const character of input) {
    rows[row].push(character);
    if (row === 0) {
      direction = 1;
    } else if (row === rails - 1) {
      direction = -1;
    }
    row += direction;
  }

  return rows;
}

function railFenceEncrypt(input, rails) {
  return buildRailFenceRows(input, rails).flat().join("");
}

function railFenceDecrypt(input, rails) {
  const pattern = [];
  let row = 0;
  let direction = 1;

  for (let index = 0; index < input.length; index += 1) {
    pattern.push(row);
    if (row === 0) {
      direction = 1;
    } else if (row === rails - 1) {
      direction = -1;
    }
    row += direction;
  }

  const counts = Array.from({ length: rails }, () => 0);
  for (const patternRow of pattern) {
    counts[patternRow] += 1;
  }

  const buckets = [];
  let offset = 0;
  for (const count of counts) {
    buckets.push(input.slice(offset, offset + count).split(""));
    offset += count;
  }

  return pattern.map((patternRow) => buckets[patternRow].shift()).join("");
}

export const caesar = {
  name: "Caesar Cipher",
  run: async (input, args) => {
    const shift = Number(args.shift ?? 3);
    return input.replace(/[a-z]/gi, (character) => shiftLetter(character, shift));
  }
};

export const rot13 = {
  name: "ROT13",
  run: async (input) => input.replace(/[a-z]/gi, (character) => shiftLetter(character, 13))
};

export const rot_n = {
  name: "ROT-N",
  run: async (input, args) => {
    const shift = Number(args.shift ?? 13);
    return input.replace(/[a-z]/gi, (character) => shiftLetter(character, shift));
  }
};

export const vigenere_encrypt = {
  name: "Vigenere Encrypt",
  run: async (input, args) => runVigenere(input, args.key, "encrypt")
};

export const vigenere_decrypt = {
  name: "Vigenere Decrypt",
  run: async (input, args) => runVigenere(input, args.key, "decrypt")
};

export const rail_fence_encrypt = {
  name: "Rail Fence Encrypt",
  run: async (input, args) => {
    const rails = Number(args.rails ?? 3);
    if (rails < 2) {
      throw new Error("Rails must be at least 2");
    }
    return railFenceEncrypt(input, rails);
  }
};

export const rail_fence_decrypt = {
  name: "Rail Fence Decrypt",
  run: async (input, args) => {
    const rails = Number(args.rails ?? 3);
    if (rails < 2) {
      throw new Error("Rails must be at least 2");
    }
    return railFenceDecrypt(input, rails);
  }
};

// Alias for compatibility with the earlier starter naming.
export const caesar_cipher = caesar;
