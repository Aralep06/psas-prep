import type { ComponentType } from 'react'
import type { Subject } from '../../types'
import { PaiLab } from './PaiLab'
import { PpknLab } from './PpknLab'
import { BindoLab } from './BindoLab'
import { MtkLab } from './MtkLab'
import { BingLab } from './BingLab'
import { InformatikaLab } from './InformatikaLab'
import { SosiologiLab } from './SosiologiLab'
import { GeografiLab } from './GeografiLab'
import { BingAdvLab } from './BingAdvLab'
import { EkonomiLab } from './EkonomiLab'

export const LABS: Record<string, ComponentType<{ subject: Subject }>> = {
  pai: PaiLab,
  ppkn: PpknLab,
  bindo: BindoLab,
  mtk: MtkLab,
  bing: BingLab,
  informatika: InformatikaLab,
  sosiologi: SosiologiLab,
  geografi: GeografiLab,
  bingadv: BingAdvLab,
  ekonomi: EkonomiLab,
}
