/** account — de */
export const account: Record<string, string> = {
  /* Champs du compte */
  'account.field.email': 'email-Adresse',
  'account.field.phone': 'Telefonnummer',
  'account.field.password': 'Passwort',
  'account.field.emailPlaceholder': 'name@example.com',
  'account.field.createdAt': 'Konto erstellt am',

  /* Page « Mon compte » */
  'account.title': 'Mein Konto',
  'account.loading': 'Ihr Konto wird geladen…',
  'account.signedOut.title': 'Sie sind nicht angemeldet',
  'account.signedOut.subtitle':
    'Melden Sie sich an, um Ihre Kreditanträge und Ihre Kontodaten einzusehen.',
  'account.signedIn.title': 'Angemeldet',
  'account.email.confirmed': 'Bestätigt',
  'account.email.pending': 'Bestätigung ausstehend',

  /* Actions communes */
  'account.action.login': 'Anmelden',
  'account.action.createAccount': 'Konto erstellen',
  'account.action.signOut': 'Abmelden',

  /* Demandes de prêt */
  'account.applications.title': 'Meine Kreditanträge',
  'account.applications.newRequest': 'Neuer Antrag',
  'account.applications.empty':
    'Noch keine Anträge. Sie können jederzeit einen stellen.',
  'account.application.term': 'über {months} Monate',
  'account.application.summary':
    'APR {apr} % · monatliche Rate {monthly} · eingereicht am {date}',
  'account.application.collateral': 'Sicherheit: {units} {symbol} ({value})',

  /* Ligne « Prêt » */
  'account.loan.title': 'Kreditlinie',
  'account.loan.creditedAndFrozen': 'gutgeschrieben und gesperrt',
  'account.loan.summary': 'Monatliche Rate {monthly} · APR {apr} %',
  'account.loan.collateralDeposited': 'Sicherheit von {value} hinterlegt',
  'account.loan.collateralPending': 'Sicherheit noch zu hinterlegen',

  /* Sécurité */
  'account.security.title': 'Sicherheit',
  'account.security.hint':
    'Wählen Sie ein neues Passwort mit mindestens 8 Zeichen.',
  'account.password.label': 'Neues Passwort',
  'account.password.placeholder': 'Mindestens 8 Zeichen',
  'account.password.submit': 'Passwort ändern',
  'account.password.updating': 'Wird aktualisiert…',
  'account.password.updated': 'Passwort aktualisiert.',

  /* Connexion */
  'account.login.eyebrow': 'Willkommen',
  'account.login.title': 'Anmelden',
  'account.login.submit': 'Anmelden',
  'account.login.busy': 'Anmeldung läuft…',
  'account.login.unavailable':
    'Die Anmeldung ist nicht verfügbar: In dieser Installation fehlt die öffentliche Supabase-Konfiguration.',
  'account.login.notConfigured':
    'Die Anmeldung ist noch nicht eingerichtet. Versuchen Sie es später erneut.',
  'account.login.noAccount': 'Noch kein Konto?',

  /* Inscription */
  'account.signup.eyebrow': 'Konto erstellen',
  'account.signup.title': 'Cryptoloan beitreten',
  'account.signup.subtitle':
    'Ihr Konto wird sofort erstellt. Die Telefonnummer ermöglicht es uns, Sie zu erreichen – ganz ohne SMS-Code.',
  'account.signup.unavailable':
    'Die Registrierung ist nicht verfügbar: In dieser Installation fehlt die öffentliche Supabase-Konfiguration.',
  'account.signup.notConfigured':
    'Die Registrierung ist noch nicht eingerichtet. Versuchen Sie es später erneut.',
  'account.signup.submit': 'Mein Konto erstellen',
  'account.signup.busy': 'Ihr Konto wird erstellt…',
  'account.signup.hasAccount': 'Sie haben bereits ein Konto?',

  /* États d'une demande (vue client) */
  'account.status.submitted': 'Entscheidung ausstehend',
  'account.status.needsDocuments': 'Unterlagen erforderlich',
  'account.status.approved': 'Genehmigt',
  'account.status.rejected': 'Abgelehnt',

  /* Erreurs d'authentification et de saisie */
  'account.error.passwordTooShort':
    'Das Passwort muss mindestens 8 Zeichen lang sein.',
  'account.error.passwordChangeFailed':
    'Das Passwort konnte nicht geändert werden.',
  'account.error.applicationsUnavailable':
    'Anträge sind derzeit nicht verfügbar.',
  'account.error.loginFailed':
    'Anmeldung fehlgeschlagen. Prüfen Sie Ihre Angaben.',
  'account.error.signupFailed':
    'Registrierung fehlgeschlagen. Versuchen Sie es erneut.',
  'account.error.invalidPhone':
    'Geben Sie eine gültige internationale Nummer mit Ländervorwahl ein, zum Beispiel +2250123456789.',
  'account.error.confirmationRequired':
    'Supabase verlangt weiterhin eine Bestätigung der email-Adresse. Deaktivieren Sie die Einstellung „Confirm email“ und versuchen Sie es erneut.',
  'account.error.invalidCredentials':
    'email-Adresse oder Passwort ist falsch.',
  'account.error.emailNotConfirmed':
    'Ihre email-Adresse ist noch nicht bestätigt. Prüfen Sie Ihren Posteingang.',
  'account.error.alreadyRegistered':
    'Mit dieser email-Adresse besteht bereits ein Konto. Melden Sie sich an.',
  'account.error.invalidEmail': 'Ungültige email-Adresse.',
  'account.error.tooManyAttempts':
    'Zu viele Versuche. Versuchen Sie es in wenigen Minuten erneut.',
  'account.error.network':
    'Der Authentifizierungsdienst ist nicht erreichbar. Prüfen Sie Ihre Internetverbindung.',
  'account.error.phoneAlreadyUsed':
    'Diese Telefonnummer ist bereits mit einem anderen Konto verknüpft.',
  'account.error.passwordUnchanged':
    'Das neue Passwort muss sich vom alten unterscheiden.',

  /* Back-office */
  'account.admin.eyebrow': 'Administration',
  'account.admin.title': 'Kreditanträge',
  'account.admin.key.label': 'Admin-Schlüssel',
  'account.admin.error.load': 'Laden nicht möglich.',
  'account.admin.error.action': 'Die Aktion konnte nicht abgeschlossen werden.',
  'account.admin.notice.approved':
    'Kredit genehmigt: Der Betrag ist auf dem Konto des Kunden gutgeschrieben, bleibt aber gesperrt.',
  'account.admin.notice.rejected': 'Kredit abgelehnt.',
  'account.admin.notice.documentRequested':
    'Unterlage angefordert: Der Kunde wurde benachrichtigt.',
  'account.admin.notice.requestHandled': 'Antrag bearbeitet.',
  'account.admin.notice.requestRejected': 'Antrag abgelehnt.',

  /* Comptes inscrits */
  'account.admin.users.title': 'Registrierte Konten ({count})',
  'account.admin.users.hint':
    'Neue Registrierungen erscheinen hier, sobald sie angelegt wurden.',
  'account.admin.users.empty': 'Noch keine registrierten Konten.',
  'account.admin.users.noEmail': 'Keine email-Adresse vorhanden',
  'account.admin.users.phone': 'Telefon: {phone}',
  'account.admin.users.createdBadge': 'Konto erstellt',
  'account.admin.users.signedUp': 'Registriert: {date}',
  'account.admin.users.lastLogin': 'Letzte Anmeldung: {date}',
  'account.admin.users.never': 'nie',

  /* Demandes de prêt (back-office) */
  'account.admin.applications.title': 'Kreditanträge ({count})',
  'account.admin.applications.empty': 'Derzeit keine Anträge.',
  'account.admin.application.heading':
    '{amount} über {months} Monate · {symbol}',
  'account.admin.application.purpose': 'Verwendungszweck: {purpose}',
  'account.admin.field.apr': 'APR',
  'account.admin.field.monthly': 'Monatliche Rate',
  'account.admin.field.collateralRequired': 'Erforderliche Sicherheit',
  'account.admin.field.frozen': 'Gesperrter Betrag',
  'account.admin.field.collateralDeposited': 'Hinterlegte Sicherheit',
  'account.admin.field.session': 'Sitzung',
  'account.admin.status.submitted': 'In Prüfung',
  'account.admin.status.needsDocuments': 'Unterlagen angefordert',
  'account.admin.status.approved': 'Genehmigt',
  'account.admin.status.rejected': 'Abgelehnt',

  /* Pièces et notes */
  'account.admin.document.pending': 'Ausstehend',
  'account.admin.document.defaultLabel': 'Zusatzunterlage',
  'account.admin.document.placeholder':
    'Name der angeforderten Unterlage (z. B. Adressnachweis)',
  'account.admin.note.label': 'Notiz an den Kunden (in der Akte sichtbar)',
  'account.admin.note.placeholder': 'Grund, genauer Betrag, Details…',

  /* Actions du back-office */
  'account.admin.action.approve': 'Genehmigen',
  'account.admin.action.reject': 'Ablehnen',
  'account.admin.action.requestDocument': 'Unterlage anfordern',
  'account.admin.action.download': 'Herunterladen',
  'account.admin.action.process': 'Bearbeiten',

  /* Dépôts et retraits en attente */
  'account.admin.requests.title': 'Offene Ein- und Auszahlungen ({count})',
  'account.admin.requests.empty': 'Keine offenen Anträge.',
  'account.admin.request.deposit': 'Einzahlung',
  'account.admin.request.withdrawal': 'Auszahlung',
  'account.admin.request.loanPayout': '(Kreditauszahlung)',
  'account.admin.request.destination':
    'Ziel: {address} · Sitzung {session}',
}
