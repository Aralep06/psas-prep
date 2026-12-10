import type { Subject } from '../types'
import { pai } from './subjects/pai'
import { ppkn } from './subjects/ppkn'
import { bindo } from './subjects/bindo'
import { mtk } from './subjects/matematika'
import { bing } from './subjects/bing'
import { informatika } from './subjects/informatika'
import { sosiologi } from './subjects/sosiologi'
import { geografi } from './subjects/geografi'
import { bingadv } from './subjects/bingadv'
import { ekonomi } from './subjects/ekonomi'

export const SUBJECTS: Subject[] = [pai, ppkn, bindo, mtk, bing, informatika, sosiologi, geografi, bingadv, ekonomi]
export const getSubject = (id: string) => SUBJECTS.find((s) => s.id === id)
