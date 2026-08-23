const MESSAGE_DURATION = 2600
type MessageType = 'success' | 'warning' | 'error' | 'info'
interface MessageApi {
  success: (message: unknown) => void
  warning: (message: unknown) => void
  error: (message: unknown) => void
  info: (message: unknown) => void
}
interface DialogBaseOptions {
  title: unknown
  message: unknown
  type?: MessageType
  inputValue?: string
  inputPattern?: RegExp | null
  inputErrorMessage?: string
}
interface ConfirmDialogOptions extends DialogBaseOptions {
  prompt?: false
}
interface PromptDialogOptions extends DialogBaseOptions {
  prompt: true
}
interface MessageBoxOptions {
  type?: MessageType
}
interface PromptOptions extends MessageBoxOptions {
  inputValue?: string
  inputPattern?: RegExp
  inputErrorMessage?: string
}
interface PromptResult {
  value: string
}
function ensureMessageRoot(): HTMLDivElement | null {
  if (typeof document === 'undefined') {
    return null
  }
  let root = document.querySelector<HTMLDivElement>('.pd-message-root')
  if (!root) {
    root = document.createElement('div')
    root.className = 'pd-message-root'
    document.body.appendChild(root)
  }
  return root
}
function showMessage(type: MessageType, message: unknown): void {
  const text = String(message || '')
  const root = ensureMessageRoot()
  if (!root) {
    if (type === 'error') {
      console.error(text)
    }
    return
  }
  const node = document.createElement('div')
  node.className = `pd-message pd-message--${type}`
  node.textContent = text
  root.appendChild(node)
  window.setTimeout(() => {
    node.remove()
  }, MESSAGE_DURATION)
}
export const PdMessage: MessageApi = {
  success(message: unknown) { showMessage('success', message) },
  warning(message: unknown) { showMessage('warning', message) },
  error(message: unknown) { showMessage('error', message) },
  info(message: unknown) { showMessage('info', message) },
}
function createDialog(options: PromptDialogOptions): Promise<PromptResult>
function createDialog(options: ConfirmDialogOptions): Promise<void>
function createDialog({ title, message, type = 'info', prompt = false, inputValue = '', inputPattern = null, inputErrorMessage = '' }: PromptDialogOptions | ConfirmDialogOptions): Promise<PromptResult | void> {
  return new Promise<PromptResult | void>((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject('cancel')
      return
    }
    const host = document.createElement('div')
    host.className = 'pd-message-box'
    host.innerHTML = `
      <section class="pd-message-box__panel pd-message-box__panel--${type}" role="dialog" aria-modal="true">
        <h2 class="pd-message-box__title"></h2>
        <p class="pd-message-box__message"></p>
        ${prompt ? '<input class="pd-message-box__input" />' : ''}
        <p class="pd-message-box__error"></p>
        <div class="pd-message-box__actions">
          <button type="button" class="pd-message-box__cancel">取消</button>
          <button type="button" class="pd-message-box__confirm">确认</button>
        </div>
      </section>
    `
    document.body.appendChild(host)
    const titleNode = host.querySelector<HTMLElement>('.pd-message-box__title')
    const messageNode = host.querySelector<HTMLElement>('.pd-message-box__message')
    const inputNode = host.querySelector<HTMLInputElement>('.pd-message-box__input')
    const errorNode = host.querySelector<HTMLElement>('.pd-message-box__error')
    const cancelButton = host.querySelector<HTMLButtonElement>('.pd-message-box__cancel')
    const confirmButton = host.querySelector<HTMLButtonElement>('.pd-message-box__confirm')
    if (!titleNode || !messageNode || !errorNode || !cancelButton || !confirmButton) {
      host.remove()
      reject(new Error('Unable to create message dialog.'))
      return
    }
    titleNode.textContent = String(title || '确认')
    messageNode.textContent = String(message || '')
    if (inputNode) {
      inputNode.value = inputValue || ''
      inputNode.focus()
    }
    const close = (): void => {
      host.remove()
      window.removeEventListener('keydown', onKeyDown)
    }
    const cancel = (): void => {
      close()
      reject('cancel')
    }
    const confirm = (): void => {
      if (inputNode && inputPattern && !inputPattern.test(inputNode.value)) {
        errorNode.textContent = inputErrorMessage || '输入内容无效'
        return
      }
      const value = inputNode ? { value: inputNode.value } : undefined
      close()
      resolve(value)
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        cancel()
      }
      if (event.key === 'Enter') {
        confirm()
      }
    }
    cancelButton.addEventListener('click', cancel)
    confirmButton.addEventListener('click', confirm)
    window.addEventListener('keydown', onKeyDown)
  })
}
export const PdMessageBox = {
  confirm(message: unknown, title: unknown, options: MessageBoxOptions = {}): Promise<void> {
    return createDialog({ title, message, type: options.type || 'warning' })
  },
  prompt(message: unknown, title: unknown, options: PromptOptions = {}): Promise<PromptResult> {
    return createDialog({
      title,
      message,
      type: options.type || 'info',
      prompt: true,
      inputValue: options.inputValue ?? '',
      inputPattern: options.inputPattern ?? null,
      inputErrorMessage: options.inputErrorMessage ?? '',
    })
  },
}
