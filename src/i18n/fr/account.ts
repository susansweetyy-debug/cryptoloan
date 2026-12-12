/** account — fr */
export const account: Record<string, string> = {
  'account.admin.repayment.title': 'Vérification du remboursement manuel',
  'account.admin.repayment.amount': 'Montant dû',
  'account.admin.repayment.reference': 'Référence du transfert',
  'account.admin.repayment.note': 'Note admin (facultatif)',
  'account.admin.repayment.confirm': 'Confirmer la réception',
  'account.admin.repayment.reject': 'Refuser la référence',
  'account.admin.repayment.confirmed': 'Remboursement confirmé.',
  'account.admin.repayment.rejected': 'Référence de remboursement refusée.',
  'account.admin.disbursement.referencePlaceholder': 'Référence / hash de la transaction de versement',
  'account.admin.disbursement.referenceRequired': 'Indiquez la référence du transfert réellement envoyé avant de marquer le prêt comme versé.',
  'account.admin.collateral.title': 'Vérification manuelle de la garantie',
  'account.admin.collateral.units': 'Montant déclaré',
  'account.admin.collateral.network': 'Réseau',
  'account.admin.collateral.reference': 'Référence de transaction',
  'account.admin.collateral.verifiedValue': 'Valeur de garantie vérifiée (USDC)',
  'account.admin.collateral.note': 'Note admin (facultatif)',
  'account.admin.collateral.confirm': 'Confirmer la réception',
  'account.admin.collateral.reject': 'Refuser la preuve',
  'account.admin.collateral.confirmed': 'Garantie confirmée.',
  'account.admin.collateral.rejected': 'Preuve de garantie refusée.',
  'account.wallet.eyebrow': 'COMPTE DE PRÊT',
  'account.wallet.title': 'Solde et remboursement',
  'account.wallet.level': 'Niveau de crédit {level}',
  'account.wallet.available': 'Approuvé pour versement',
  'account.wallet.pendingPayout': 'Versement en cours',
  'account.wallet.creditLimit': 'Plafond approuvé',
  'account.wallet.activeLoan': 'Prêt en cours',
  'account.wallet.amountDue': 'Montant dû',
  'account.wallet.dueDate': 'Date d’échéance',
  'account.wallet.originalAmount': 'Montant du prêt',
  'account.wallet.noActiveLoan': 'Aucun prêt en cours. {count} remboursement(s) confirmé(s).',
  'account.wallet.manualInfo': 'Le remboursement se fait par transfert manuel. Contactez le support pour obtenir les coordonnées à jour, puis indiquez ici la référence du transfert. L’admin confirmera la réception.',
  'account.wallet.reference': 'Référence du transfert',
  'account.wallet.referenceHint': 'Référence bancaire ou de transaction blockchain',
  'account.wallet.note': 'Note (facultatif)',
  'account.wallet.repay': 'Soumettre le remboursement',
  'account.wallet.sending': 'Envoi…',
  'account.wallet.repaymentSent': 'Demande envoyée. Le remboursement attend la vérification de l’admin.',
  'account.wallet.repaymentError': 'Impossible de soumettre le remboursement.',
  'account.wallet.awaitingReview': 'La référence {reference} est en cours de vérification par l’admin.',
  'account.wallet.repaid': 'Remboursement confirmé. Votre profil de crédit a été mis à jour.',
  'account.wallet.repayment.not_funded': 'Pas encore versé',
  'account.wallet.repayment.due': 'Remboursement dû',
  'account.wallet.repayment.overdue': 'En retard',
  'account.wallet.repayment.pending_review': 'Transfert en vérification',
  'account.wallet.repayment.rejected': 'Transfert non confirmé',
  'account.wallet.repayment.repaid': 'Remboursé',
  'account.admin.applicant.title': 'Informations du demandeur',
  'account.admin.applicant.name': 'Nom complet',
  'account.admin.applicant.birth': 'Date de naissance',
  'account.admin.applicant.nationality': 'Nationalité',
  'account.admin.applicant.residence': 'Pays de résidence',
  'account.admin.applicant.address': 'Adresse de résidence',
  'account.admin.applicant.profession': 'Profession / situation',
  'account.admin.applicant.employer': 'Employeur / entreprise',
  'account.admin.applicant.income': 'Revenu mensuel',
  'account.admin.document.applicationStep': 'Rattacher le document à l’étape',
  'account.admin.workflow.evidence': 'Référence / notes de vérification',
  'account.admin.workflow.evidencePlaceholder': 'Détails de configuration, référence de transaction test ou notes de vérification du wallet',
  'account.admin.workflow.complete': 'Valider l’étape {step}',
  'account.admin.workflow.confirmDisbursement': 'Confirmer le versement final',
  'account.admin.workflow.disbursementAddress': 'Adresse de versement du prêt',
  'account.admin.notice.workflowStepCompleted': 'Étape du parcours validée.',
  'account.admin.notice.disbursementCompleted': 'Versement final enregistré.',
  'account.admin.error.disbursementMissing': 'Aucune demande de versement n’est rattachée à ce dossier.',
  /* Champs du compte */
  'account.field.email': 'Adresse email',
  'account.field.phone': 'Numéro de téléphone',
  'account.field.password': 'Mot de passe',
  'account.field.emailPlaceholder': 'name@example.com',
  'account.field.createdAt': 'Compte créé le',

  /* Page « Mon compte » */
  'account.title': 'Mon compte',
  'account.loading': 'Chargement de votre compte…',
  'account.signedOut.title': 'Vous n\'êtes pas connecté',
  'account.signedOut.subtitle':
    'Connectez-vous pour consulter vos demandes de prêt et les informations de votre compte.',
  'account.signedIn.title': 'Connecté',
  'account.email.confirmed': 'Confirmée',
  'account.email.pending': 'Confirmation en attente',

  /* Actions communes */
  'account.action.login': 'Connexion',
  'account.action.createAccount': 'Créer un compte',
  'account.action.signOut': 'Déconnexion',

  /* Demandes de prêt */
  'account.applications.title': 'Mes demandes de prêt',
  'account.applications.newRequest': 'Nouvelle demande',
  'account.applications.empty':
    'Aucune demande pour le moment. Vous pouvez en envoyer une à tout moment.',
  'account.application.term': 'sur {months} mois',
  'account.application.summary':
    'APR {apr} % · mensualité {monthly} · envoyée le {date}',
  'account.application.collateral': 'Garantie : {units} {symbol} ({value})',

  /* Ligne « Prêt » */
  'account.loan.title': 'Facilité de prêt',
  'account.loan.creditedAndFrozen': 'crédité et gelé',
  'account.loan.summary': 'Mensualité {monthly} · APR {apr} %',
  'account.loan.collateralDeposited': 'garantie de {value} déposée',
  'account.loan.collateralPending': 'garantie restant à déposer',

  /* Sécurité */
  'account.security.title': 'Sécurité',
  'account.security.hint': 'Choisissez un nouveau mot de passe d\'au moins 8 caractères.',
  'account.password.label': 'Nouveau mot de passe',
  'account.password.placeholder': 'Au moins 8 caractères',
  'account.password.submit': 'Modifier le mot de passe',
  'account.password.updating': 'Mise à jour…',
  'account.password.updated': 'Mot de passe mis à jour.',

  /* Connexion */
  'account.login.eyebrow': 'Bienvenue',
  'account.login.title': 'Connexion',
  'account.login.submit': 'Se connecter',
  'account.login.busy': 'Connexion en cours…',
  'account.login.unavailable':
    'La connexion est indisponible : la configuration publique de Supabase est absente de ce déploiement.',
  'account.login.notConfigured':
    'La connexion n\'est pas encore configurée. Réessayez plus tard.',
  'account.login.noAccount': 'Pas encore de compte ?',

  /* Inscription */
  'account.signup.eyebrow': 'Créer un compte',
  'account.signup.title': 'Rejoignez Cryptoloan',
  'account.signup.subtitle':
    'Votre compte est créé immédiatement. Le numéro de téléphone nous permet de vous joindre, sans code SMS.',
  'account.signup.unavailable':
    'L\'inscription est indisponible : la configuration publique de Supabase est absente de ce déploiement.',
  'account.signup.notConfigured':
    'L\'inscription n\'est pas encore configurée. Réessayez plus tard.',
  'account.signup.submit': 'Créer mon compte',
  'account.signup.busy': 'Création de votre compte…',
  'account.signup.hasAccount': 'Vous avez déjà un compte ?',

  /* États d'une demande (vue client) */
  'account.status.submitted': 'En attente de décision',
  'account.status.needsDocuments': 'Documents requis',
  'account.status.approved': 'Approuvé',
  'account.status.rejected': 'Refusé',

  /* Erreurs d'authentification et de saisie */
  'account.error.passwordTooShort':
    'Le mot de passe doit comporter au moins 8 caractères.',
  'account.error.passwordChangeFailed': 'Impossible de modifier le mot de passe.',
  'account.error.applicationsUnavailable': 'Les demandes de prêt sont indisponibles.',
  'account.error.loginFailed': 'Connexion impossible. Vérifiez vos informations.',
  'account.error.signupFailed': 'Inscription impossible. Réessayez.',
  'account.error.invalidPhone':
    'Saisissez un numéro international valide avec son indicatif pays, par exemple +2250123456789.',
  'account.error.confirmationRequired':
    'Supabase demande toujours la confirmation de l\'email. Désactivez le paramètre « Confirm email » et réessayez.',
  'account.error.invalidCredentials': 'Adresse email ou mot de passe incorrect.',
  'account.error.emailNotConfirmed':
    'Votre adresse email n\'est pas encore confirmée. Consultez votre boîte de réception.',
  'account.error.alreadyRegistered':
    'Un compte existe déjà avec cette adresse email. Connectez-vous.',
  'account.error.invalidEmail': 'Adresse email invalide.',
  'account.error.tooManyAttempts':
    'Trop de tentatives. Réessayez dans quelques minutes.',
  'account.error.network':
    'Impossible de joindre le service d\'authentification. Vérifiez votre connexion Internet.',
  'account.error.phoneAlreadyUsed':
    'Ce numéro de téléphone est déjà associé à un autre compte.',
  'account.error.passwordUnchanged':
    'Le nouveau mot de passe doit être différent de l\'ancien.',

  /* Back-office */
  'account.admin.eyebrow': 'Administration',
  'account.admin.title': 'Demandes de prêt',
  'account.admin.key.label': 'Clé d\'administration',
  'account.admin.error.load': 'Chargement impossible.',
  'account.admin.error.action': 'Impossible de terminer l\'action.',
  'account.admin.notice.approved':
    'Prêt approuvé : le montant est crédité mais gelé sur le compte du client.',
  'account.admin.notice.rejected': 'Prêt refusé.',
  'account.admin.notice.documentRequested':
    'Document demandé : le client a été informé.',
  'account.admin.notice.requestHandled': 'Demande traitée.',
  'account.admin.notice.requestRejected': 'Demande refusée.',

  /* Comptes inscrits */
  'account.admin.users.title': 'Comptes enregistrés ({count})',
  'account.admin.users.hint':
    'Les nouvelles inscriptions apparaissent ici dès leur création.',
  'account.admin.users.empty': 'Aucun compte enregistré pour le moment.',
  'account.admin.users.noEmail': 'Aucun email disponible',
  'account.admin.users.phone': 'Téléphone : {phone}',
  'account.admin.users.createdBadge': 'Compte créé',
  'account.admin.users.signedUp': 'Inscrit le : {date}',
  'account.admin.users.lastLogin': 'Dernière connexion : {date}',
  'account.admin.users.never': 'jamais',

  /* Demandes de prêt (back-office) */
  'account.admin.applications.title': 'Demandes de prêt ({count})',
  'account.admin.applications.empty': 'Aucune demande pour le moment.',
  'account.admin.application.heading': '{amount} sur {months} mois · {symbol}',
  'account.admin.application.purpose': 'Objet : {purpose}',
  'account.admin.field.apr': 'APR',
  'account.admin.field.monthly': 'Mensualité',
  'account.admin.field.collateralRequired': 'Garantie requise',
  'account.admin.field.frozen': 'Montant gelé',
  'account.admin.field.collateralDeposited': 'Garantie déposée',
  'account.admin.field.session': 'Session',
  'account.admin.status.submitted': 'En cours d\'examen',
  'account.admin.status.needsDocuments': 'Documents demandés',
  'account.admin.status.approved': 'Approuvé',
  'account.admin.status.rejected': 'Refusé',

  /* Pièces et notes */
  'account.admin.document.pending': 'En attente',
  'account.admin.document.defaultLabel': 'Document supplémentaire',
  'account.admin.document.placeholder':
    'Nom du document demandé (par ex. justificatif de domicile)',
  'account.admin.note.label': 'Note au client (visible dans son dossier)',
  'account.admin.note.placeholder': 'Motif, montant exact, détails…',

  /* Actions du back-office */
  'account.admin.action.approve': 'Approuver',
  'account.admin.action.reject': 'Refuser',
  'account.admin.action.requestDocument': 'Demander un document',
  'account.admin.action.download': 'Télécharger',
  'account.admin.action.process': 'Traiter',

  /* Dépôts et retraits en attente */
  'account.admin.requests.title': 'Dépôts et retraits en attente ({count})',
  'account.admin.requests.empty': 'Aucune demande en attente.',
  'account.admin.request.deposit': 'Dépôt',
  'account.admin.request.withdrawal': 'Retrait',
  'account.admin.request.loanPayout': '(versement de prêt)',
  'account.admin.request.destination': 'Destination : {address} · session {session}',
}
