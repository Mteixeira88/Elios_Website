/**
 * Encryption utilities - uses native Web Crypto API
 * Family PIN is used to derive the encryption key
 */

const SALT = 'elios_family_salt_v1' // Fixed salt for consistent key derivation
const ITERATIONS = 100000
const PIN_ITERATIONS = 250000 // Higher for low-entropy PINs

/**
 * Derive family encryption key from PIN
 * Uses PBKDF2 with fixed salt so same PIN = same key everywhere
 */
export async function deriveFamilyKey(pin) {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  )

  // Derive 256 bits (32 bytes) for AES-256
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(SALT),
      iterations: PIN_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  )

  // Convert to hex string for easy storage/use
  const hashArray = Array.from(new Uint8Array(derivedBits))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Derive key from password/familyKey
 */
async function deriveKey(password, salt, iterations) {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  )

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: typeof salt === 'string' ? encoder.encode(salt) : salt,
      iterations,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

/**
 * Encrypt data with family key
 */
export async function encrypt(plaintext, familyKey) {
  const key = await deriveKey(familyKey, SALT, ITERATIONS)
  const encoder = new TextEncoder()
  const iv = crypto.getRandomValues(new Uint8Array(12))

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plaintext)
  )

  const combined = new Uint8Array(iv.length + ciphertext.byteLength)
  combined.set(iv)
  combined.set(new Uint8Array(ciphertext), iv.length)

  return btoa(String.fromCharCode(...combined))
}

/**
 * Decrypt data with family key
 */
export async function decrypt(encryptedBase64, familyKey) {
  const key = await deriveKey(familyKey, SALT, ITERATIONS)
  const combined = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0))

  const iv = combined.slice(0, 12)
  const ciphertext = combined.slice(12)

  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  )

  return new TextDecoder().decode(plaintext)
}

// PIN-protected storage
const STORAGE_KEY = 'elios_encrypted_family_key'

/**
 * Store family key encrypted with PIN
 */
export async function storeFamilyKey(familyKey, pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(pin, salt, PIN_ITERATIONS)

  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(familyKey)
  )

  const blob = {
    salt: btoa(String.fromCharCode(...salt)),
    iv: btoa(String.fromCharCode(...iv)),
    data: btoa(String.fromCharCode(...new Uint8Array(encrypted)))
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(blob))
}

/**
 * Retrieve family key using PIN
 */
export async function retrieveFamilyKey(pin) {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return null

  try {
    const blob = JSON.parse(stored)
    const salt = Uint8Array.from(atob(blob.salt), c => c.charCodeAt(0))
    const iv = Uint8Array.from(atob(blob.iv), c => c.charCodeAt(0))
    const data = Uint8Array.from(atob(blob.data), c => c.charCodeAt(0))

    const key = await deriveKey(pin, salt, PIN_ITERATIONS)

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      data
    )

    return new TextDecoder().decode(decrypted)
  } catch (e) {
    return null // Wrong PIN
  }
}

/**
 * Check if stored key exists
 */
export function hasStoredKey() {
  return localStorage.getItem(STORAGE_KEY) !== null
}

/**
 * Clear stored key
 */
export function clearStoredKey() {
  localStorage.removeItem(STORAGE_KEY)
}
