interface FieldReference { source?: unknown, key?: unknown }
export function fieldErrorKey(field: FieldReference | null | undefined): string {
  if (!field?.source || !field?.key) {
    return ''
  }
  return `${field.source}:${field.key}`
}
export function getFieldError(errors: Readonly<Record<string, string>> | null | undefined, field: FieldReference | null | undefined): string {
  const key = fieldErrorKey(field)
  return key ? errors?.[key] || '' : ''
}
