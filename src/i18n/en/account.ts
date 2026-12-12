/** account — en */
export const account: Record<string, string> = {
  'account.admin.repayment.title': 'Manual repayment verification',
  'account.admin.repayment.amount': 'Amount due',
  'account.admin.repayment.reference': 'Transfer reference',
  'account.admin.repayment.note': 'Admin note (optional)',
  'account.admin.repayment.confirm': 'Confirm receipt',
  'account.admin.repayment.reject': 'Reject reference',
  'account.admin.repayment.confirmed': 'Repayment confirmed.',
  'account.admin.repayment.rejected': 'Repayment reference rejected.',
  'account.admin.disbursement.referencePlaceholder': 'Payout transaction reference / hash',
  'account.admin.disbursement.referenceRequired': 'Enter the actual payout transaction reference before marking the loan funded.',
  'account.admin.collateral.title': 'Manual collateral verification',
  'account.admin.collateral.units': 'Reported amount',
  'account.admin.collateral.network': 'Network',
  'account.admin.collateral.reference': 'Transaction reference',
  'account.admin.collateral.verifiedValue': 'Verified collateral value (USDC)',
  'account.admin.collateral.note': 'Admin note (optional)',
  'account.admin.collateral.confirm': 'Confirm collateral received',
  'account.admin.collateral.reject': 'Reject proof',
  'account.admin.collateral.confirmed': 'Collateral verification confirmed.',
  'account.admin.collateral.rejected': 'Collateral proof rejected.',
  'account.wallet.eyebrow': 'LOAN ACCOUNT',
  'account.wallet.title': 'Balance and repayment',
  'account.wallet.level': 'Credit level {level}',
  'account.wallet.available': 'Approved for payout',
  'account.wallet.pendingPayout': 'Payout in progress',
  'account.wallet.creditLimit': 'Approved limit',
  'account.wallet.activeLoan': 'Active loan',
  'account.wallet.amountDue': 'Amount due',
  'account.wallet.dueDate': 'Due date',
  'account.wallet.originalAmount': 'Loan amount',
  'account.wallet.noActiveLoan': 'No active loan. {count} repayment(s) confirmed.',
  'account.wallet.manualInfo': 'Repayment is by manual transfer. Contact support for the current destination, then enter your transfer reference here. The admin confirms receipt.',
  'account.wallet.reference': 'Transfer reference',
  'account.wallet.referenceHint': 'Bank or blockchain transaction reference',
  'account.wallet.note': 'Note (optional)',
  'account.wallet.repay': 'Submit repayment for review',
  'account.wallet.sending': 'Submitting…',
  'account.wallet.repaymentSent': 'Submitted. Your repayment is pending admin verification.',
  'account.wallet.repaymentError': 'Could not submit repayment.',
  'account.wallet.awaitingReview': 'Transfer reference {reference} is being reviewed by the admin.',
  'account.wallet.repaid': 'Repayment confirmed. Your credit profile has been updated.',
  'account.wallet.repayment.not_funded': 'Not yet disbursed',
  'account.wallet.repayment.due': 'Repayment due',
  'account.wallet.repayment.overdue': 'Overdue',
  'account.wallet.repayment.pending_review': 'Transfer under review',
  'account.wallet.repayment.rejected': 'Transfer not confirmed',
  'account.wallet.repayment.repaid': 'Repaid',
  'account.admin.applicant.title': 'Applicant details',
  'account.admin.applicant.name': 'Full name',
  'account.admin.applicant.birth': 'Date of birth',
  'account.admin.applicant.nationality': 'Nationality',
  'account.admin.applicant.residence': 'Country of residence',
  'account.admin.applicant.address': 'Residential address',
  'account.admin.applicant.profession': 'Profession / status',
  'account.admin.applicant.employer': 'Employer / business',
  'account.admin.applicant.income': 'Monthly income',
  'account.admin.document.applicationStep': 'Attach the requested document to step',
  'account.admin.workflow.evidence': 'Verification reference / notes',
  'account.admin.workflow.evidencePlaceholder': 'Enter setup details, test transaction reference, or wallet verification notes',
  'account.admin.workflow.complete': 'Validate step {step}',
  'account.admin.workflow.confirmDisbursement': 'Confirm final disbursement complete',
  'account.admin.workflow.disbursementAddress': 'Loan proceeds destination',
  'account.admin.notice.workflowStepCompleted': 'Workflow step completed.',
  'account.admin.notice.disbursementCompleted': 'Final disbursement recorded.',
  'account.admin.error.disbursementMissing': 'No loan payout request is associated with this application.',
  /* Champs du compte */
  'account.field.email': 'Email address',
  'account.field.phone': 'Phone number',
  'account.field.password': 'Password',
  'account.field.emailPlaceholder': 'name@example.com',
  'account.field.createdAt': 'Account created on',

  /* Page « Mon compte » */
  'account.title': 'My account',
  'account.loading': 'Loading your account…',
  'account.signedOut.title': 'You are not signed in',
  'account.signedOut.subtitle':
    'Log in to review your loan applications and your account details.',
  'account.signedIn.title': 'Signed in',
  'account.email.confirmed': 'Confirmed',
  'account.email.pending': 'Pending confirmation',

  /* Actions communes */
  'account.action.login': 'Log in',
  'account.action.createAccount': 'Create an account',
  'account.action.signOut': 'Sign out',

  /* Demandes de prêt */
  'account.applications.title': 'My loan applications',
  'account.applications.newRequest': 'New application',
  'account.applications.empty': 'No applications yet. You can submit one at any time.',
  'account.application.term': 'over {months} months',
  'account.application.summary':
    'APR {apr} % · monthly payment {monthly} · submitted on {date}',
  'account.application.collateral': 'Collateral: {units} {symbol} ({value})',

  /* Ligne « Prêt » */
  'account.loan.title': 'Loan facility',
  'account.loan.creditedAndFrozen': 'credited and frozen',
  'account.loan.summary': 'Monthly payment {monthly} · APR {apr} %',
  'account.loan.collateralDeposited': 'collateral of {value} deposited',
  'account.loan.collateralPending': 'collateral still to be deposited',

  /* Sécurité */
  'account.security.title': 'Security',
  'account.security.hint': 'Choose a new password of at least 8 characters.',
  'account.password.label': 'New password',
  'account.password.placeholder': 'At least 8 characters',
  'account.password.submit': 'Change password',
  'account.password.updating': 'Updating…',
  'account.password.updated': 'Password updated.',

  /* Connexion */
  'account.login.eyebrow': 'Welcome',
  'account.login.title': 'Log in',
  'account.login.submit': 'Log in',
  'account.login.busy': 'Logging in…',
  'account.login.unavailable':
    'Log in is unavailable: the public Supabase configuration is missing on this deployment.',
  'account.login.notConfigured': 'Log in is not set up yet. Try again later.',
  'account.login.noAccount': 'No account yet?',

  /* Inscription */
  'account.signup.eyebrow': 'Create an account',
  'account.signup.title': 'Join Cryptoloan',
  'account.signup.subtitle':
    'Your account is created straight away. The phone number lets us reach you, with no SMS code.',
  'account.signup.unavailable':
    'Sign up is unavailable: the public Supabase configuration is missing on this deployment.',
  'account.signup.notConfigured': 'Sign up is not set up yet. Try again later.',
  'account.signup.submit': 'Create my account',
  'account.signup.busy': 'Creating your account…',
  'account.signup.hasAccount': 'Already have an account?',

  /* États d'une demande (vue client) */
  'account.status.submitted': 'Awaiting decision',
  'account.status.needsDocuments': 'Documents required',
  'account.status.approved': 'Approved',
  'account.status.rejected': 'Declined',

  /* Erreurs d'authentification et de saisie */
  'account.error.passwordTooShort': 'Password must be at least 8 characters.',
  'account.error.passwordChangeFailed': 'Unable to change the password.',
  'account.error.applicationsUnavailable': 'Applications are unavailable.',
  'account.error.loginFailed': 'Unable to log in. Check your details.',
  'account.error.signupFailed': 'Unable to sign up. Try again.',
  'account.error.invalidPhone':
    'Enter a valid international number with its country code, for example +2250123456789.',
  'account.error.confirmationRequired':
    'Supabase still asks for an email confirmation. Turn off the "Confirm email" setting and try again.',
  'account.error.invalidCredentials': 'Incorrect email address or password.',
  'account.error.emailNotConfirmed':
    'Your email address is not confirmed yet. Check your inbox.',
  'account.error.alreadyRegistered':
    'An account already exists with this email address. Log in.',
  'account.error.invalidEmail': 'Invalid email address.',
  'account.error.tooManyAttempts': 'Too many attempts. Try again in a few minutes.',
  'account.error.network':
    'Unable to reach the authentication service. Check your internet connection.',
  'account.error.phoneAlreadyUsed': 'This phone number is already linked to another account.',
  'account.error.passwordUnchanged':
    'The new password must be different from the old one.',

  /* Back-office */
  'account.admin.eyebrow': 'Administration',
  'account.admin.title': 'Loan applications',
  'account.admin.key.label': 'Admin key',
  'account.admin.error.load': 'Unable to load.',
  'account.admin.error.action': 'Unable to complete the action.',
  'account.admin.notice.approved':
    'Loan approved: the amount is credited but frozen on the customer\'s account.',
  'account.admin.notice.rejected': 'Loan declined.',
  'account.admin.notice.documentRequested': 'Document requested: the client has been notified.',
  'account.admin.notice.requestHandled': 'Request processed.',
  'account.admin.notice.requestRejected': 'Request declined.',

  /* Comptes inscrits */
  'account.admin.users.title': 'Registered accounts ({count})',
  'account.admin.users.hint': 'New sign-ups show up here as soon as they are created.',
  'account.admin.users.empty': 'No registered accounts yet.',
  'account.admin.users.noEmail': 'No email available',
  'account.admin.users.phone': 'Phone: {phone}',
  'account.admin.users.createdBadge': 'Account created',
  'account.admin.users.signedUp': 'Signed up: {date}',
  'account.admin.users.lastLogin': 'Last sign-in: {date}',
  'account.admin.users.never': 'never',

  /* Demandes de prêt (back-office) */
  'account.admin.applications.title': 'Loan applications ({count})',
  'account.admin.applications.empty': 'No applications at the moment.',
  'account.admin.application.heading': '{amount} over {months} months · {symbol}',
  'account.admin.application.purpose': 'Purpose: {purpose}',
  'account.admin.field.apr': 'APR',
  'account.admin.field.monthly': 'Monthly payment',
  'account.admin.field.collateralRequired': 'Collateral required',
  'account.admin.field.frozen': 'Frozen amount',
  'account.admin.field.collateralDeposited': 'Collateral deposited',
  'account.admin.field.session': 'Session',
  'account.admin.status.submitted': 'Under review',
  'account.admin.status.needsDocuments': 'Documents requested',
  'account.admin.status.approved': 'Approved',
  'account.admin.status.rejected': 'Declined',

  /* Pièces et notes */
  'account.admin.document.pending': 'Pending',
  'account.admin.document.defaultLabel': 'Additional document',
  'account.admin.document.placeholder':
    'Name of the requested document (e.g. proof of address)',
  'account.admin.note.label': 'Note to the client (visible in their file)',
  'account.admin.note.placeholder': 'Reason, exact amount, details…',

  /* Actions du back-office */
  'account.admin.action.approve': 'Approve',
  'account.admin.action.reject': 'Decline',
  'account.admin.action.requestDocument': 'Request a document',
  'account.admin.action.download': 'Download',
  'account.admin.action.process': 'Process',

  /* Dépôts et retraits en attente */
  'account.admin.requests.title': 'Pending deposits and withdrawals ({count})',
  'account.admin.requests.empty': 'No pending requests.',
  'account.admin.request.deposit': 'Deposit',
  'account.admin.request.withdrawal': 'Withdrawal',
  'account.admin.request.loanPayout': '(loan payout)',
  'account.admin.request.destination': 'Destination: {address} · session {session}',
}
