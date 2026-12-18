<script setup>
import {
  Back,
  CopyDocument,
  DataBoard,
  Delete,
  Document,
  DocumentAdd,
  DocumentCopy,
  Grid,
  List,
  RefreshRight,
  Right,
  Scissor,
  Setting,
} from '@element-plus/icons-vue'
import { ElButton, ElButtonGroup, ElDropdown, ElDropdownItem, ElDropdownMenu, ElSpace } from 'element-plus'
import { PAPER_SIZES } from '../constants'

defineProps({
  ready: Boolean,
  selectionCount: { type: Number, required: true },
  alignments: { type: Array, required: true },
  canUndo: Boolean,
  canRedo: Boolean,
  canPaste: Boolean,
  panels: { type: Array, required: true },
  openPanels: { type: Array, required: true },
})
const emit = defineEmits([
  'history',
  'align',
  'element-command',
  'paper-size',
  'rotate',
  'clear',
  'toggle-panel',
])
const paperTypes = Object.keys(PAPER_SIZES)
const panelIcons = {
  elements: Grid,
  properties: Setting,
  structure: List,
  history: RefreshRight,
  fields: Document,
  overview: DataBoard,
}
const elementCommands = [
  { id: 'duplicate', label: '克隆', icon: DocumentCopy },
  { id: 'copy', label: '复制', icon: CopyDocument, shortcut: 'Ctrl+C' },
  { id: 'cut', label: '剪切', icon: Scissor, shortcut: 'Ctrl+X' },
  { id: 'paste', label: '粘贴', icon: DocumentAdd, shortcut: 'Ctrl+V' },
  { id: 'delete', label: '删除', icon: Delete },
]
</script>

<template>
  <div class="designer-toolbar" role="group" aria-label="编辑工具">
    <ElSpace :size="6">
      <ElButtonGroup>
        <ElButton
          size="small"
          :icon="Back"
          aria-label="撤销"
          title="撤销（Ctrl+Z）"
          :disabled="!canUndo"
          @click="emit('history', -1)"
        />
        <ElButton
          size="small"
          :icon="Right"
          aria-label="重做"
          title="重做（Ctrl+Shift+Z）"
          :disabled="!canRedo"
          @click="emit('history', 1)"
        />
      </ElButtonGroup>
      <ElButtonGroup
        class="alignment-tools"
        role="group"
        aria-label="对齐与分布"
      >
        <ElButton
          v-for="{ direction, label, disabled } in alignments"
          :key="direction"
          size="small"
          :title="label"
          :aria-label="label"
          :disabled="disabled"
          @click="emit('align', direction)"
        >
          <i aria-hidden="true" class="align-symbol" :class="direction" />
        </ElButton>
      </ElButtonGroup>
      <ElButtonGroup>
        <ElButton
          v-for="{ id, label, icon, shortcut } in elementCommands"
          :key="id"
          :icon="icon"
          size="small"
          :title="shortcut ? `${label}（${shortcut}）` : label"
          :aria-label="label"
          :disabled="!ready || (id === 'paste' ? !canPaste : !selectionCount)"
          @click="emit('element-command', id)"
        />
      </ElButtonGroup>
      <ElDropdown
        trigger="click"
        :disabled="!ready"
        @command="emit('paper-size', $event)"
      >
        <ElButton size="small" :disabled="!ready">
          纸张尺寸
        </ElButton>
        <template #dropdown>
          <ElDropdownMenu>
            <ElDropdownItem
              v-for="paper in paperTypes"
              :key="paper"
              :command="paper"
            >
              {{ paper }}
            </ElDropdownItem>
          </ElDropdownMenu>
        </template>
      </ElDropdown>
      <ElButton
        :icon="RefreshRight"
        size="small"
        :disabled="!ready"
        @click="emit('rotate')"
      >
        旋转纸张
      </ElButton>
      <ElButton size="small" text :disabled="!ready" @click="emit('clear')">
        清空
      </ElButton>
    </ElSpace>
    <ElSpace
      class="panel-switches"
      :size="4"
      role="group"
      aria-label="工作区面板"
    >
      <ElButton
        v-for="panel in panels"
        :key="panel.id"
        size="small"
        :icon="panelIcons[panel.id]"
        :type="openPanels.includes(panel.id) ? 'primary' : 'default'"
        :title="panel.label"
        :aria-label="panel.label"
        :aria-pressed="openPanels.includes(panel.id)"
        plain
        @click="emit('toggle-panel', panel.id)"
      >
        <span class="switch-label">{{ panel.label }}</span>
      </ElButton>
    </ElSpace>
  </div>
</template>

<style scoped>
.designer-toolbar {
  display: flex;
  flex: none;
  gap: 14px;
  align-items: center;
  height: 40px;
  min-height: 40px;
  padding: 4px 12px;
  border-block: 1px solid var(--el-border-color);
  background: var(--el-bg-color);
  overflow-x: auto;
  scrollbar-width: thin;
}
.panel-switches {
  margin-inline-start: auto;
  padding-inline-start: 12px;
  border-inline-start: 1px solid var(--el-border-color);
}
.designer-toolbar :deep(.el-space) {
  flex-shrink: 0;
}
.designer-toolbar :deep(.el-button.is-only-icon),
.alignment-tools :deep(.el-button) {
  width: 28px;
  padding-inline: 0;
}
.designer-toolbar :deep(.el-button-group > .el-button) {
  margin-inline-start: 0;
}
.designer-toolbar :deep(.el-button) {
  height: 24px;
  border-color: transparent;
  border-radius: 2px;
  background: transparent;
}
.designer-toolbar :deep(.el-button.is-plain.el-button--primary) {
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}
.designer-toolbar :deep(.el-button.is-disabled) {
  color: var(--el-disabled-text-color);
}
@media (width < 1230px) {
  .switch-label { display:none; }
  .panel-switches :deep(.el-button span) {margin: 0; }
}
.align-symbol {
  display: block;
  position: relative;
  width: 14px;
  height: 14px;
  color: inherit;
  background: linear-gradient(currentColor, currentColor) var(--axis, 0)
    center / 1px 14px no-repeat;
}
.align-symbol::before,
.align-symbol::after {
  content: "";
  position: absolute;
  left: var(--near, 3px);
  top: 3px;
  width: 8px;
  height: 3px;
  background: currentColor;
}
.align-symbol::after {
  left: var(--far, 3px);
  top: 8px;
  width: 5px;
}
.align-symbol.right,
.align-symbol.bottom {
  --axis: 100%;
  --near: 3px;
  --far: 6px;
}
.align-symbol.vertical,
.align-symbol.horizontal {
  --axis: 50%;
  --near: 3px;
  --far: 4.5px;
}
.align-symbol.horizontal,
.align-symbol.distributeVer {
  transform: rotate(90deg);
}
.align-symbol.top,
.align-symbol.bottom {
  transform: rotate(-90deg);
}
.align-symbol.distributeHor,
.align-symbol.distributeVer {
  background: repeating-linear-gradient(
    to right,
    currentColor 0 1px,
    transparent 1px 6.5px
  );
}
.align-symbol.distributeHor::after,
.align-symbol.distributeVer::after {
  display: none;
}
</style>
