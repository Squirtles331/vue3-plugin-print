<script setup>
import {
  ArrowDown,
  Collection,
  Document,
  Download,
  Edit,
  FolderOpened,
  Plus,
  Printer,
  Upload,
  View,
} from '@element-plus/icons-vue'
import { ElDropdown, ElDropdownItem, ElDropdownMenu, ElIcon } from 'element-plus'

defineProps({ ready: Boolean, dirty: Boolean, templateName: String, managed: Boolean, hasExamples: Boolean })
const emit = defineEmits([
  'new',
  'examples',
  'import',
  'export',
  'save-local',
  'save-draft',
  'open-local',
  'edit-template',
  'edit-data',
  'preview',
])
</script>

<template>
  <header class="designer-header">
    <div class="designer-brand">
      <ElIcon class="studio-mark">
        <Printer />
      </ElIcon>
      <h1 :title="templateName">
        {{ templateName || "打印模板设计器" }}
      </h1>
      <slot name="brand" />
      <span
        v-if="dirty"
        class="unsaved-indicator"
        role="status"
        aria-label="未保存修改"
        title="未保存修改"
      />
    </div>
    <ElDropdown
      v-if="!managed"
      trigger="click"
      :disabled="!ready"
      @command="emit($event)"
    >
      <button
        class="header-command basic-command"
        type="button"
        :disabled="!ready"
      >
        <ElIcon><Document /></ElIcon>
        <span>数据 <ElIcon class="menu-arrow"><ArrowDown /></ElIcon></span>
      </button>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem
            v-if="!managed"
            command="edit-template"
            :icon="Edit"
          >
            编辑模板数据
          </ElDropdownItem>
          <ElDropdownItem
            v-if="!managed"
            command="edit-data"
            :icon="Document"
          >
            编辑打印数据
          </ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>
    <div class="header-elements" aria-label="常用元素">
      <slot name="elements" />
    </div>
    <nav class="header-files" aria-label="模板操作">
      <button
        v-if="hasExamples"
        class="header-command"
        type="button"
        :disabled="!ready"
        @click="emit('examples')"
      >
        <ElIcon><Collection /></ElIcon><span>模板中心</span>
      </button>
      <button
        v-if="!managed"
        class="header-command"
        type="button"
        :disabled="!ready"
        @click="emit('new')"
      >
        <ElIcon><Plus /></ElIcon><span>新建</span>
      </button>
      <button
        v-if="!managed"
        class="header-command"
        type="button"
        :disabled="!ready"
        @click="emit('open-local')"
      >
        <ElIcon><FolderOpened /></ElIcon><span>本地模板</span>
      </button>
      <ElDropdown trigger="click" :disabled="!ready" @command="emit($event)">
        <button class="header-command" type="button" :disabled="!ready">
          <ElIcon><Download /></ElIcon><span>导入导出 <ElIcon class="menu-arrow"><ArrowDown /></ElIcon></span>
        </button>
        <template #dropdown>
          <ElDropdownMenu>
            <ElDropdownItem command="export" :icon="Download">
              导出模板
            </ElDropdownItem>
            <ElDropdownItem command="import" :icon="Upload">
              导入模板
            </ElDropdownItem>
          </ElDropdownMenu>
        </template>
      </ElDropdown>
      <button v-if="managed" type="button" class="header-command" :disabled="!ready" title="保存草稿（Ctrl+S）" @click="emit('save-draft')">
        <ElIcon><Document /></ElIcon><span>保存草稿</span>
      </button>
      <ElDropdown v-else trigger="click" :disabled="!ready" @command="emit($event)">
        <button class="header-command" type="button" :disabled="!ready">
          <ElIcon><Document /></ElIcon><span>保存 <ElIcon class="menu-arrow"><ArrowDown /></ElIcon></span>
        </button>
        <template #dropdown>
          <ElDropdownMenu>
            <ElDropdownItem command="save-local">
              保存到浏览器（Ctrl+S）
            </ElDropdownItem>
            <ElDropdownItem command="export" :icon="Download">
              导出模板
            </ElDropdownItem>
          </ElDropdownMenu>
        </template>
      </ElDropdown>
      <button
        class="header-command preview"
        type="button"
        :disabled="!ready"
        @click="emit('preview')"
      >
        <ElIcon><View /></ElIcon><span>预览</span>
      </button>
    </nav>
  </header>
</template>

<style scoped>
.designer-header {
  display: flex;
  flex: none;
  align-items: center;
  height: 56px;
  min-height: 56px;
  padding: 0 14px;
  gap: 8px;
  background: #172e40;
  color: #fff;
  overflow-x: auto;
  scrollbar-width: none;
}
.designer-brand,
.header-files {
  display: flex;
  align-items: center;
  flex: none;
}
.designer-brand {
  min-width: 160px;
  gap: 10px;
  margin-right: auto;
}
.designer-brand h1 {
  max-width: 16em;
  overflow: hidden;
  text-overflow: ellipsis;
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
}
.studio-mark {
  height: 31px;
  width: 31px;
  color: #fff;
  background: #0d9488;
  border-radius: 7px;
  font-size: 20px;
}
.header-command.preview {
  flex-direction: row;
  gap: 6px;
  height: 34px;
  padding-inline: 14px;
  margin-left: 8px;
  background: #0f8176;
  font-weight: 600;
  font-size: 13px;
}
.header-command.preview:hover { background: #0d9488; }
@media (width < 1120px) {
  .header-elements { display: none; }
}
.unsaved-indicator {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--el-color-warning-light-3);
}
.header-elements {
  flex: none;
  padding-inline: 6px;
  border-inline: 1px solid rgb(255 255 255 / 45%);
}
.header-files {
  gap: 7px;
  margin-left: auto;
}
.header-command {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 48px;
  height: 46px;
  padding: 2px 6px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #fff;
  font: inherit;
  font-size: 12px;
  line-height: 15px;
  white-space: nowrap;
  cursor: pointer;
}
.header-command > .el-icon {
  font-size: 19px;
}
.header-command:hover {
  background: rgb(255 255 255 / 15%);
}
.header-command:focus-visible {
  outline: 1px solid #fff;
  outline-offset: -2px;
}
.header-command:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.header-command .menu-arrow {
  font-size: 10px;
}
.basic-command {
  min-width: 52px;
}
</style>
