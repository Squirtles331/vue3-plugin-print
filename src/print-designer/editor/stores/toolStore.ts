export const useEditorToolStore = defineStore('printDesignerTool', () => {
  const activeTool = ref<string>('select')
  const previousTool = ref<string | null>(null)
  const pointerMode = ref('default')
  const dragState = ref(null)
  function setActiveTool(tool: string): void {
    previousTool.value = activeTool.value
    activeTool.value = tool
  }
  return {
    activeTool,
    previousTool,
    pointerMode,
    dragState,
    setActiveTool,
  }
})
