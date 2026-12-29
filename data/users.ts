export const users = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
} as const;

// La contraseña se lee al usarla, para fallar con un mensaje claro si falta.
export function getPassword(): string {
  const password = process.env.SAUCE_PASSWORD;
  if (!password) {
    throw new Error('Falta SAUCE_PASSWORD. Copia .env.example como .env y complétala.');
  }
  return password;
}
