const MESSAGES: Record<string, string> = {
  invalid_credentials: 'El correo o la contraseña no son correctos.',
  email_not_confirmed: 'Confirma tu correo antes de entrar. Busca el mensaje en tu bandeja de entrada.',
  user_already_exists: 'Ya hay una cuenta con ese correo. Prueba a iniciar sesión.',
  email_exists: 'Ya hay una cuenta con ese correo. Prueba a iniciar sesión.',
  email_address_invalid: 'Ese correo no es válido.',
  weak_password: 'Esa contraseña es demasiado fácil de adivinar. Usa una más larga.',
  same_password: 'La contraseña nueva debe ser distinta de la anterior.',
  signup_disabled: 'Ahora mismo no se pueden crear cuentas.',
  provider_disabled: 'El acceso con Google no está activado.',
  over_email_send_rate_limit: 'Se han enviado demasiados correos. Espera unos minutos y vuelve a intentarlo.',
  over_request_rate_limit: 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.',
  otp_expired: 'Ese enlace ha caducado o ya se ha usado. Pide uno nuevo.',
}

export const authCodeMessage = (code: string) =>
  MESSAGES[code] ?? 'No se ha podido completar el acceso. Vuelve a intentarlo.'

export function authErrorMessage(error: unknown): string {
  const { code, name } = (error ?? {}) as { code?: string; name?: string }
  if (name === 'AuthRetryableFetchError' || !navigator.onLine)
    return 'No hay conexión con el servidor. Comprueba tu conexión y vuelve a intentarlo.'
  return authCodeMessage(code ?? '')
}
