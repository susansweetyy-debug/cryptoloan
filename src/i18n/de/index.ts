import { common } from './common'
import { home } from './home'
import { loan } from './loan'
import { game } from './game'
import { account } from './account'

/** Dictionnaire de (toutes sections fusionnées). */
export const de: Record<string, string> = {
  ...common,
  ...home,
  ...loan,
  ...game,
  ...account,
}
