import { MM_TO_CSS_PX } from '../measurement.js'

interface AxisProjectionOptions {
  axisLengthPx: number
  originPx: number
  pixelsPerUnit: number
  pageSizeMm: number
}
export interface AxisProjection {
  axisLengthPx: number
  originPx: number
  pixelsPerUnit: number
  pageStartUnit: number
  pageEndUnit: number
  visibleStartUnit: number
  visibleEndUnit: number
  screenToDocument: (screenPx: number) => number
  documentToScreen: (documentMm: number) => number
}
export interface WorkspaceProjectionOptions {
  unit?: 'mm'
  zoom?: number
  viewportWidth?: number
  viewportHeight?: number
  scrollLeft?: number
  scrollTop?: number
  pageOffsetLeft?: number
  pageOffsetTop?: number
  pageWidthMm?: number
  pageHeightMm?: number
}
function roundUnit(value: number): number {
  return Number.isFinite(value) ? +value.toFixed(4) : 0
}
function createAxisProjection({ axisLengthPx, originPx, pixelsPerUnit, pageSizeMm }: AxisProjectionOptions): AxisProjection {
  const safePixelsPerUnit = pixelsPerUnit || 1
  const safeAxisLength = axisLengthPx || 0
  const safeOrigin = Number.isFinite(originPx) ? originPx : 0
  const screenToDocument = (screenPx: number): number => roundUnit((screenPx - safeOrigin) / safePixelsPerUnit)
  const documentToScreen = (documentMm: number): number => safeOrigin + documentMm * safePixelsPerUnit
  return {
    axisLengthPx: safeAxisLength,
    originPx: safeOrigin,
    pixelsPerUnit: safePixelsPerUnit,
    pageStartUnit: 0,
    pageEndUnit: pageSizeMm,
    visibleStartUnit: screenToDocument(0),
    visibleEndUnit: screenToDocument(safeAxisLength),
    screenToDocument,
    documentToScreen,
  }
}
export function getPixelsPerUnit(unit: 'mm', zoom: number): number {
  const safeZoom = Number.isFinite(zoom) ? zoom : 1
  switch (unit) {
    case 'mm':
    default:
      return MM_TO_CSS_PX * safeZoom
  }
}
export function createWorkspaceProjection({ unit = 'mm', zoom = 1, viewportWidth = 0, viewportHeight = 0, scrollLeft = 0, scrollTop = 0, pageOffsetLeft = 0, pageOffsetTop = 0, pageWidthMm = 0, pageHeightMm = 0 }: WorkspaceProjectionOptions = {}) {
  const pixelsPerUnit = getPixelsPerUnit(unit, zoom)
  const xOriginPx = pageOffsetLeft - scrollLeft
  const yOriginPx = pageOffsetTop - scrollTop
  const x = createAxisProjection({
    axisLengthPx: viewportWidth,
    originPx: xOriginPx,
    pixelsPerUnit,
    pageSizeMm: pageWidthMm,
  })
  const y = createAxisProjection({
    axisLengthPx: viewportHeight,
    originPx: yOriginPx,
    pixelsPerUnit,
    pageSizeMm: pageHeightMm,
  })
  return {
    unit,
    zoom,
    pixelsPerUnit,
    pageOffsetLeft,
    pageOffsetTop,
    x,
    y,
    documentToScreenX: x.documentToScreen,
    documentToScreenY: y.documentToScreen,
    screenToDocumentX: x.screenToDocument,
    screenToDocumentY: y.screenToDocument,
  }
}
