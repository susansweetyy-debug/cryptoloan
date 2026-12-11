import { common } from './common'
import { home } from './home'
import { loan } from './loan'
import { game } from './game'
import { account } from './account'

/** Dictionnaire en (toutes sections fusionnées). */
export const en: Record<string, string> = {
  ...common,
  ...home,
  ...loan,
  ...game,
  ...account,
}
