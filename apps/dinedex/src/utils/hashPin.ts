/**
 * PIN Hashing Utility
 * Uses Web Crypto API for secure PIN hashing
 * Note: For production, consider using Supabase RPC function with bcrypt
 * Never store raw PINs - always hash before saving
 */

/**
 * Hash a PIN before storing in database
 * Uses PBKDF2 with SHA-256 for secure hashing
 * @param pin - Raw PIN (6 digits)
 * @returns Hashed PIN string (base64 encoded)
 */
export async function hashPin(pin: string): Promise<string> {
  if (!pin || pin.length !== 6) {
    throw new Error('PIN must be exactly 6 digits')
  }
  
  // Generate a random salt
  const salt = crypto.getRandomValues(new Uint8Array(16))
  
  // Import the PIN as a key
  const encoder = new TextEncoder()
  const pinData = encoder.encode(pin)
  
  // Use PBKDF2 for key derivation (more secure than SHA-256 alone)
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    pinData,
    'PBKDF2',
    false,
    ['deriveBits']
  )
  
  // Derive key with 100,000 iterations (adjust based on performance needs)
  const hashBuffer = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  )
  
  // Combine salt and hash
  const hashArray = new Uint8Array(hashBuffer)
  const combined = new Uint8Array(salt.length + hashArray.length)
  combined.set(salt)
  combined.set(hashArray, salt.length)
  
  // Return as base64 string
  return btoa(String.fromCharCode(...combined))
}

/**
 * Verify a PIN against a stored hash
 * @param pin - Raw PIN entered by user
 * @param hash - Stored hash from database (base64 encoded)
 * @returns true if PIN matches, false otherwise
 */
export async function verifyPin(pin: string, hash: string | null): Promise<boolean> {
  if (!pin || !hash) {
    return false
  }
  
  try {
    // Decode the stored hash
    const combined = Uint8Array.from(atob(hash), c => c.charCodeAt(0))
    const salt = combined.slice(0, 16)
    const storedHash = combined.slice(16)
    
    // Hash the input PIN with the same salt
    const encoder = new TextEncoder()
    const pinData = encoder.encode(pin)
    
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      pinData,
      'PBKDF2',
      false,
      ['deriveBits']
    )
    
    const hashBuffer = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      256
    )
    
    const computedHash = new Uint8Array(hashBuffer)
    
    // Compare hashes (constant-time comparison)
    if (storedHash.length !== computedHash.length) {
      return false
    }
    
    let isEqual = true
    for (let i = 0; i < storedHash.length; i++) {
      if (storedHash[i] !== computedHash[i]) {
        isEqual = false
      }
    }
    
    return isEqual
  } catch (error) {
    
    return false
  }
}

