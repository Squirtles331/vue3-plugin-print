import type { Component } from 'vue'
import type { PrintElementType } from '../types.js'
import { ELEMENT_PALETTE } from '../core/elementFactory'
import { Collection, CopyDocument, Document, Grid, Picture, Postcard, Tickets } from '../ui/icons.js'

export interface PaletteItem {
  type: PrintElementType
  label: string
  icon: Component
}
const asRawIcon = (component: Component): Component => markRaw(component)
const iconMap: Record<PrintElementType, Component> = {
  text: asRawIcon(Tickets),
  image: asRawIcon(Picture),
  table: asRawIcon(Grid),
  barcode: asRawIcon(Postcard),
  qrcode: asRawIcon(Grid),
  line: asRawIcon(Collection),
  rect: asRawIcon(Collection),
  circle: asRawIcon(Collection),
  pageNumber: asRawIcon(Document),
  multiLabel: asRawIcon(CopyDocument),
}
export const paletteItems: PaletteItem[] = ELEMENT_PALETTE.map(item => ({
  ...item,
  icon: iconMap[item.type] || asRawIcon(Collection),
}))
