import { common } from './common'
import { home } from './home'
import { loan } from './loan'
import { account } from './account'
import { settings } from './settings'

/** Dictionnaire en (toutes sections fusionnées). */
export const en: Record<string, string> = {
  ...common,
  ...home,
  ...loan,
  ...account,
  ...settings,
}
