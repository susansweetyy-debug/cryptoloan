/** account — es */
export const account: Record<string, string> = {
  /* Champs du compte */
  'account.field.email': 'Dirección de email',
  'account.field.phone': 'Número de teléfono',
  'account.field.password': 'Contraseña',
  'account.field.emailPlaceholder': 'name@example.com',
  'account.field.createdAt': 'Cuenta creada el',

  /* Page « Mon compte » */
  'account.title': 'Mi cuenta',
  'account.loading': 'Cargando su cuenta…',
  'account.signedOut.title': 'No ha iniciado sesión',
  'account.signedOut.subtitle':
    'Inicie sesión para consultar sus solicitudes de préstamo y los datos de su cuenta.',
  'account.signedIn.title': 'Sesión iniciada',
  'account.email.confirmed': 'Confirmado',
  'account.email.pending': 'Pendiente de confirmación',

  /* Actions communes */
  'account.action.login': 'Iniciar sesión',
  'account.action.createAccount': 'Crear una cuenta',
  'account.action.signOut': 'Cerrar sesión',

  /* Demandes de prêt */
  'account.applications.title': 'Mis solicitudes de préstamo',
  'account.applications.newRequest': 'Nueva solicitud',
  'account.applications.empty': 'Todavía no hay solicitudes. Puede enviar una en cualquier momento.',
  'account.application.term': 'a {months} meses',
  'account.application.summary':
    'APR {apr} % · cuota mensual {monthly} · enviada el {date}',
  'account.application.collateral': 'Garantía: {units} {symbol} ({value})',

  /* Ligne « Prêt » */
  'account.loan.title': 'Línea de préstamo',
  'account.loan.creditedAndFrozen': 'abonado y congelado',
  'account.loan.summary': 'Cuota mensual {monthly} · APR {apr} %',
  'account.loan.collateralDeposited': 'garantía de {value} depositada',
  'account.loan.collateralPending': 'garantía aún por depositar',

  /* Sécurité */
  'account.security.title': 'Seguridad',
  'account.security.hint': 'Elija una nueva contraseña de al menos 8 caracteres.',
  'account.password.label': 'Nueva contraseña',
  'account.password.placeholder': 'Mínimo 8 caracteres',
  'account.password.submit': 'Cambiar la contraseña',
  'account.password.updating': 'Actualizando…',
  'account.password.updated': 'Contraseña actualizada.',

  /* Connexion */
  'account.login.eyebrow': 'Bienvenido',
  'account.login.title': 'Iniciar sesión',
  'account.login.submit': 'Iniciar sesión',
  'account.login.busy': 'Iniciando sesión…',
  'account.login.unavailable':
    'El inicio de sesión no está disponible: falta la configuración pública de Supabase en este despliegue.',
  'account.login.notConfigured':
    'El inicio de sesión aún no está configurado. Vuelva a intentarlo más tarde.',
  'account.login.noAccount': '¿Todavía no tiene cuenta?',

  /* Inscription */
  'account.signup.eyebrow': 'Crear una cuenta',
  'account.signup.title': 'Únase a Cryptoloan',
  'account.signup.subtitle':
    'Su cuenta se crea al momento. El número de teléfono nos permite contactarle, sin código SMS.',
  'account.signup.unavailable':
    'El registro no está disponible: falta la configuración pública de Supabase en este despliegue.',
  'account.signup.notConfigured':
    'El registro aún no está configurado. Vuelva a intentarlo más tarde.',
  'account.signup.submit': 'Crear mi cuenta',
  'account.signup.busy': 'Creando su cuenta…',
  'account.signup.hasAccount': '¿Ya tiene una cuenta?',

  /* États d'une demande (vue client) */
  'account.status.submitted': 'A la espera de decisión',
  'account.status.needsDocuments': 'Documentación requerida',
  'account.status.approved': 'Aprobada',
  'account.status.rejected': 'Denegada',

  /* Erreurs d'authentification et de saisie */
  'account.error.passwordTooShort': 'La contraseña debe tener al menos 8 caracteres.',
  'account.error.passwordChangeFailed': 'No se ha podido cambiar la contraseña.',
  'account.error.applicationsUnavailable': 'Las solicitudes no están disponibles.',
  'account.error.loginFailed': 'No se ha podido iniciar sesión. Compruebe sus datos.',
  'account.error.signupFailed': 'No se ha podido completar el registro. Inténtelo de nuevo.',
  'account.error.invalidPhone':
    'Introduzca un número internacional válido con su prefijo de país, por ejemplo +2250123456789.',
  'account.error.confirmationRequired':
    'Supabase sigue solicitando la confirmación del email. Desactive la opción «Confirm email» e inténtelo de nuevo.',
  'account.error.invalidCredentials': 'Dirección de email o contraseña incorrectas.',
  'account.error.emailNotConfirmed':
    'Su dirección de email aún no está confirmada. Revise su bandeja de entrada.',
  'account.error.alreadyRegistered':
    'Ya existe una cuenta con esta dirección de email. Inicie sesión.',
  'account.error.invalidEmail': 'Dirección de email no válida.',
  'account.error.tooManyAttempts':
    'Demasiados intentos. Vuelva a intentarlo en unos minutos.',
  'account.error.network':
    'No se ha podido conectar con el servicio de autenticación. Compruebe su conexión a internet.',
  'account.error.phoneAlreadyUsed':
    'Este número de teléfono ya está vinculado a otra cuenta.',
  'account.error.passwordUnchanged':
    'La nueva contraseña debe ser distinta de la anterior.',

  /* Back-office */
  'account.admin.eyebrow': 'Administración',
  'account.admin.title': 'Solicitudes de préstamo',
  'account.admin.key.label': 'Clave de administración',
  'account.admin.error.load': 'No se ha podido cargar.',
  'account.admin.error.action': 'No se ha podido completar la acción.',
  'account.admin.notice.approved':
    'Préstamo aprobado: el importe se abona, pero queda congelado en la cuenta del cliente.',
  'account.admin.notice.rejected': 'Préstamo denegado.',
  'account.admin.notice.documentRequested':
    'Documento solicitado: se ha avisado al cliente.',
  'account.admin.notice.requestHandled': 'Solicitud tramitada.',
  'account.admin.notice.requestRejected': 'Solicitud denegada.',

  /* Comptes inscrits */
  'account.admin.users.title': 'Cuentas registradas ({count})',
  'account.admin.users.hint':
    'Los nuevos registros aparecen aquí nada más se crean.',
  'account.admin.users.empty': 'Todavía no hay cuentas registradas.',
  'account.admin.users.noEmail': 'Sin email disponible',
  'account.admin.users.phone': 'Teléfono: {phone}',
  'account.admin.users.createdBadge': 'Cuenta creada',
  'account.admin.users.signedUp': 'Registro: {date}',
  'account.admin.users.lastLogin': 'Último inicio de sesión: {date}',
  'account.admin.users.never': 'nunca',

  /* Demandes de prêt (back-office) */
  'account.admin.applications.title': 'Solicitudes de préstamo ({count})',
  'account.admin.applications.empty': 'No hay solicitudes por el momento.',
  'account.admin.application.heading': '{amount} a {months} meses · {symbol}',
  'account.admin.application.purpose': 'Motivo: {purpose}',
  'account.admin.field.apr': 'APR',
  'account.admin.field.monthly': 'Cuota mensual',
  'account.admin.field.collateralRequired': 'Garantía requerida',
  'account.admin.field.frozen': 'Importe congelado',
  'account.admin.field.collateralDeposited': 'Garantía depositada',
  'account.admin.field.session': 'Sesión',
  'account.admin.status.submitted': 'En revisión',
  'account.admin.status.needsDocuments': 'Documentos solicitados',
  'account.admin.status.approved': 'Aprobada',
  'account.admin.status.rejected': 'Denegada',

  /* Pièces et notes */
  'account.admin.document.pending': 'Pendiente',
  'account.admin.document.defaultLabel': 'Documento adicional',
  'account.admin.document.placeholder':
    'Nombre del documento solicitado (por ejemplo, comprobante de domicilio)',
  'account.admin.note.label': 'Nota para el cliente (visible en su expediente)',
  'account.admin.note.placeholder': 'Motivo, importe exacto, detalles…',

  /* Actions du back-office */
  'account.admin.action.approve': 'Aprobar',
  'account.admin.action.reject': 'Denegar',
  'account.admin.action.requestDocument': 'Solicitar un documento',
  'account.admin.action.download': 'Descargar',
  'account.admin.action.process': 'Tramitar',

  /* Dépôts et retraits en attente */
  'account.admin.requests.title': 'Depósitos y retiros pendientes ({count})',
  'account.admin.requests.empty': 'No hay solicitudes pendientes.',
  'account.admin.request.deposit': 'Depósito',
  'account.admin.request.withdrawal': 'Retiro',
  'account.admin.request.loanPayout': '(pago del préstamo)',
  'account.admin.request.destination': 'Destino: {address} · sesión {session}',
}
