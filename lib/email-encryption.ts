import { CompactEncrypt, importX509 } from "jose";

/**
 * Adyen-style client-side email encryption, mirrored from the main
 * reru site (`verify-action-section.tsx`): a JWE-compact token over
 * `{ email, generationtime, jti }` (RSA-OAEP-256 / A256GCM), so the
 * plaintext address never travels in the request body. The backend
 * decrypts with the matching private key (see server/src/email-crypto.js).
 *
 * Static keypair: the public cert is embedded below (frontend) and the
 * private key lives only in server/secure/ (backend), so no
 * /api/auth/encryption-cert request is needed before auth. If the
 * keypair is ever rotated, update both sides together.
 */

// Public cert (CN=reru-auth-email-encryption, RSA-2048) matching the
// backend private key in server/secure/validator-encryption.key.
// Safe to ship: only the public half lives in the frontend.
const EMAIL_ENCRYPTION_CERT_PEM = `-----BEGIN CERTIFICATE-----
MIICxjCCAa4CCQCh5BjkDTpIvTANBgkqhkiG9w0BAQsFADAlMSMwIQYDVQQDDBpy
ZXJ1LWF1dGgtZW1haWwtZW5jcnlwdGlvbjAeFw0yNjEyMjQxNDI2MzBaFw0zNjEy
MjExNDI2MzBaMCUxIzAhBgNVBAMMGnJlcnUtYXV0aC1lbWFpbC1lbmNyeXB0aW9u
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAzu0d3zvnlzKPdQQxuWEL
+rhE5ZI6IY6/1ASl9RvY+UM5tPJNJNoZ0vr6mwVdpeeiVnQuEOwyU5L18Pldw9YX
/EcLv18O0TEG/1Ub5+69qrHfNsZDSArKdVPu/tmGHH4KcZWSsySIdKOJyrWyreks
cLCOf45jEzhNzdcIxRfSOBgb7x5KMbMjwNwOP5dYCY8lNi9UF1PRMnHr5hL0Z+zW
BKN4SUplvucgmWSQGg1IzXoSya7nkaM/swPnb35WUVo4ITPrANJuTamS6g3vn5vD
CWDJdrKZQyQjNNbUX/1V8Oad7xwpxbu5Y/2qMOOxUMEdysoMaNUcsEanS3D8oYit
sQIDAQABMA0GCSqGSIb3DQEBCwUAA4IBAQBUphINCyoXdQUm6xYdTk1Ko99qMvUj
JG/FCXA/eT6X3LLaCHDBKUyYxUdC4YHnqes8/3DsFY91B9DKWRg7Lbub7ZG6Z2L5
dlEsQqxhKxlYgKVX7/QN5djKTHEoA/eSrgNye43wPxSkBF/RSV5M5b7Pnvg02IdK
aaZVuqz7JLEAyo2Y3dTAawq9/f2ovHdln1BZtYCcsQu8rWv2cPRBYHpGwLMlvaKY
g67OYu0RYXthIdzhDmb2gorCc7LdfcogzgerzHItBotFWosJgsQyjkRAU8MlxWEI
vPdLqi7JLgfPT2zwf+70DYWdvaWcK6dzoWS47gVPE9n0SsKqBR5lYD44
-----END CERTIFICATE-----`;

let browserEncryptionKeyPromise: ReturnType<typeof importX509> | null = null;

/** Imports the embedded public cert once (no network request). */
function loadBrowserEncryptionKey(): ReturnType<typeof importX509> {
  browserEncryptionKeyPromise ??= importX509(
    EMAIL_ENCRYPTION_CERT_PEM,
    "RSA-OAEP-256",
  ).catch((error: unknown) => {
    browserEncryptionKeyPromise = null;
    throw error;
  });
  return browserEncryptionKeyPromise;
}

/** JWE-encrypts the email for the auth backend (opaque 5-segment token). */
export async function encryptEmailForAuth(email: string): Promise<string> {
  const key = await loadBrowserEncryptionKey();
  const payload = JSON.stringify({
    email,
    generationtime: new Date().toISOString(),
    jti: crypto.randomUUID(),
  });
  return new CompactEncrypt(new TextEncoder().encode(payload))
    .setProtectedHeader({ alg: "RSA-OAEP-256", enc: "A256GCM", version: "1" })
    .encrypt(key);
}
