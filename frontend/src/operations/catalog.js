export const operationCatalog = [
  {
    type: "base64_encode",
    label: "Base64 Encode",
    description: "Convert plain text into Base64.",
    fields: []
  },
  {
    type: "base64_decode",
    label: "Base64 Decode",
    description: "Decode Base64 into UTF-8 text.",
    fields: []
  },
  {
    type: "hex_encode",
    label: "Hex Encode",
    description: "Render text as a hexadecimal byte stream.",
    fields: []
  },
  {
    type: "hex_decode",
    label: "Hex Decode",
    description: "Decode hexadecimal bytes into text.",
    fields: []
  },
  {
    type: "aes_encrypt",
    label: "AES Encrypt",
    description: "Encrypt text with AES using a shared secret.",
    fields: [
      {
        name: "key",
        label: "Key",
        placeholder: "secret123",
        defaultValue: "secret"
      }
    ]
  },
  {
    type: "aes_decrypt",
    label: "AES Decrypt",
    description: "Decrypt AES ciphertext using a shared secret.",
    fields: [
      {
        name: "key",
        label: "Key",
        placeholder: "secret123",
        defaultValue: "secret"
      }
    ]
  },
  {
    type: "des_encrypt",
    label: "DES Encrypt",
    description: "Encrypt text with DES using a shared secret.",
    fields: [
      {
        name: "key",
        label: "Key",
        placeholder: "secret123",
        defaultValue: "secret"
      }
    ]
  },
  {
    type: "des_decrypt",
    label: "DES Decrypt",
    description: "Decrypt DES ciphertext using a shared secret.",
    fields: [
      {
        name: "key",
        label: "Key",
        placeholder: "secret123",
        defaultValue: "secret"
      }
    ]
  },
  {
    type: "xor",
    label: "XOR",
    description: "Apply repeating-key XOR across the input.",
    fields: [
      {
        name: "key",
        label: "Key",
        placeholder: "secret",
        defaultValue: ""
      }
    ]
  },
  {
    type: "caesar",
    label: "Caesar Cipher",
    description: "Shift alphabetic characters by the provided amount.",
    fields: [
      {
        name: "shift",
        label: "Shift",
        placeholder: "13",
        defaultValue: "13"
      }
    ]
  },
  {
    type: "rot13",
    label: "ROT13",
    description: "Rotate alphabetic characters by 13 places.",
    fields: []
  },
  {
    type: "rot_n",
    label: "ROT-N",
    description: "Rotate alphabetic characters by a custom amount.",
    fields: [
      {
        name: "shift",
        label: "Shift",
        placeholder: "5",
        defaultValue: "13"
      }
    ]
  },
  {
    type: "vigenere_encrypt",
    label: "Vigenere Encrypt",
    description: "Encrypt text with a Vigenere keyword.",
    fields: [
      {
        name: "key",
        label: "Keyword",
        placeholder: "LEMON",
        defaultValue: ""
      }
    ]
  },
  {
    type: "vigenere_decrypt",
    label: "Vigenere Decrypt",
    description: "Decrypt text with a Vigenere keyword.",
    fields: [
      {
        name: "key",
        label: "Keyword",
        placeholder: "LEMON",
        defaultValue: ""
      }
    ]
  },
  {
    type: "rail_fence_encrypt",
    label: "Rail Fence Encrypt",
    description: "Transposition cipher using zig-zag rails.",
    fields: [
      {
        name: "rails",
        label: "Rails",
        placeholder: "3",
        defaultValue: "3"
      }
    ]
  },
  {
    type: "rail_fence_decrypt",
    label: "Rail Fence Decrypt",
    description: "Reverse a rail fence transposition cipher.",
    fields: [
      {
        name: "rails",
        label: "Rails",
        placeholder: "3",
        defaultValue: "3"
      }
    ]
  },
  {
    type: "md5",
    label: "MD5",
    description: "Hash the input using MD5.",
    fields: []
  },
  {
    type: "sha1",
    label: "SHA-1",
    description: "Hash the input using SHA-1.",
    fields: []
  },
  {
    type: "sha224",
    label: "SHA-224",
    description: "Hash the input using SHA-224.",
    fields: []
  },
  {
    type: "sha256",
    label: "SHA-256",
    description: "Hash the input using SHA-256.",
    fields: []
  },
  {
    type: "sha384",
    label: "SHA-384",
    description: "Hash the input using SHA-384.",
    fields: []
  },
  {
    type: "sha512",
    label: "SHA-512",
    description: "Hash the input using SHA-512.",
    fields: []
  },
  {
    type: "rsa_generate",
    label: "RSA Generate",
    description: "Generate an RSA-OAEP key pair in PEM format.",
    fields: [
      {
        name: "bits",
        label: "Bits",
        placeholder: "2048",
        defaultValue: "2048"
      }
    ]
  },
  {
    type: "rsa_encrypt",
    label: "RSA Encrypt",
    description: "Encrypt text with an RSA public key.",
    fields: [
      {
        name: "publicKey",
        label: "Public Key",
        placeholder: "-----BEGIN PUBLIC KEY-----",
        defaultValue: "",
        multiline: true
      }
    ]
  },
  {
    type: "rsa_decrypt",
    label: "RSA Decrypt",
    description: "Decrypt Base64 ciphertext with an RSA private key.",
    fields: [
      {
        name: "privateKey",
        label: "Private Key",
        placeholder: "-----BEGIN PRIVATE KEY-----",
        defaultValue: "",
        multiline: true
      }
    ]
  }
];
