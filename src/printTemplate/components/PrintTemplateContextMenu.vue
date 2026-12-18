<script setup>
import {
  ArrowRight,
  CopyDocument,
  Delete,
  DocumentAdd,
  DocumentCopy,
  Scissor,
  Setting,
} from '@element-plus/icons-vue'
import { ElDropdown, ElDropdownItem, ElDropdownMenu, ElIcon } from 'element-plus'
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import { TEXT_ALIGNMENTS, VERTICAL_ALIGNMENTS } from '../constants'

const props = defineProps({
  position: { type: Object, default: null },
  canEdit: Boolean,
  canPaste: Boolean,
  alignments: { type: Array, required: true },
  options: { type: Object, required: true },
})
const emit = defineEmits(['close', 'command', 'option'])
const trigger = useTemplateRef('trigger')
const dropdown = useTemplateRef('dropdown')
const menu = useTemplateRef('menu')
const submenuDropdowns = new Map()
let returnFocus
let returningSubmenu
const submenus = computed(() =>
  [
    {
      key: 'alignment',
      label: '对齐',
      items: props.alignments.map(({ direction, label, disabled }) => [
        direction,
        label,
        disabled,
      ]),
    },
    {
      key: 'zIndex',
      label: '图层',
      items: [
        [Number(props.options.zIndex ?? 0) + 1, '提高层级'],
        [Number(props.options.zIndex ?? 0) - 1, '降低层级'],
      ],
    },
    { key: 'textAlign', label: '内容对齐', items: TEXT_ALIGNMENTS },
    {
      key: 'textContentVerticalAlign',
      label: '内容垂直对齐',
      items: VERTICAL_ALIGNMENTS,
    },
  ].filter(({ key }) =>
    key === 'alignment'
      ? props.alignments.some(({ disabled }) => !disabled)
      : key in props.options,
  ),
)

function applyProperty(key, value) {
  if (key === 'alignment')
    emit('command', value)
  else emit('option', key, value)
  emit('close')
}

function closeSubmenu(key) {
  returningSubmenu = key
  submenuDropdowns.get(key)?.handleClose()
}

async function onSubmenuVisible(key, visible) {
  if (visible || returningSubmenu !== key)
    return
  returningSubmenu = undefined
  await nextTick()
  if (!props.position)
    return
  menu.value?.$el
    .querySelector(`[data-context-submenu="${key}"]`)
    ?.focus({ preventScroll: true })
}

function onEscape(event) {
  if (event.key !== 'Escape')
    return
  event.preventDefault()
  event.stopPropagation()
  returnFocus?.focus({ preventScroll: true })
  emit('close')
}
const anchorStyle = computed(
  () =>
    props.position && {
      left: `${props.position.x}px`,
      top: `${props.position.y}px`,
    },
)

watch(
  () => props.position,
  (position, previous, onCleanup) => {
    if (position) {
      if (!previous)
        returnFocus = document.activeElement
      document.addEventListener('keydown', onEscape, true)
      onCleanup(() => document.removeEventListener('keydown', onEscape, true))
      dropdown.value?.handleOpen()
    }
    else {
      dropdown.value?.handleClose()
      returnFocus = undefined
      returningSubmenu = undefined
    }
  },
  { flush: 'post' },
)
</script>

<template>
  <span
    ref="trigger"
    class="context-anchor"
    :style="anchorStyle"
    tabindex="-1"
    aria-hidden="true"
  />
  <ElDropdown
    ref="dropdown"
    virtual-triggering
    :virtual-ref="trigger"
    trigger="contextmenu"
    placement="right-start"
    :show-timeout="0"
    :hide-timeout="0"
    @visible-change="!$event && emit('close')"
    @command="emit('command', $event)"
  >
    <template #dropdown>
      <ElDropdownMenu ref="menu">
        <ElDropdownItem v-if="canEdit" command="properties" :icon="Setting">
          编辑属性
        </ElDropdownItem>
        <ElDropdownItem v-if="canEdit" command="copy" :icon="CopyDocument">
          复制
        </ElDropdownItem>
        <ElDropdownItem
          v-if="canEdit"
          command="duplicate"
          :icon="DocumentCopy"
        >
          克隆
        </ElDropdownItem>
        <ElDropdownItem v-if="canEdit" command="cut" :icon="Scissor">
          剪切
        </ElDropdownItem>
        <ElDropdownItem
          command="paste"
          :icon="DocumentAdd"
          :disabled="!canPaste"
        >
          粘贴
        </ElDropdownItem>
        <ElDropdownItem v-if="canEdit" command="delete" :icon="Delete" divided>
          删除
        </ElDropdownItem>
        <template v-if="canEdit && position">
          <ElDropdownItem
            v-for="{ key, label, items } in submenus"
            :key="key"
            :data-context-submenu="key"
            :divided="key === submenus[0].key"
            @click.prevent
            @keydown.right.stop.prevent="
              submenuDropdowns.get(key)?.handleOpen()
            "
          >
            <ElDropdown
              :ref="
                (dropdown) => {
                  if (dropdown) submenuDropdowns.set(key, dropdown);
                  else submenuDropdowns.delete(key);
                }
              "
              trigger="hover"
              placement="right-start"
              :show-timeout="100"
              :hide-timeout="150"
              @command="applyProperty(key, $event)"
              @visible-change="onSubmenuVisible(key, $event)"
            >
              <span class="submenu-trigger" tabindex="0">
                {{ label }}<ElIcon><ArrowRight /></ElIcon>
              </span>
              <template #dropdown>
                <ElDropdownMenu
                  @keydown.left.capture.stop.prevent="closeSubmenu(key)"
                >
                  <ElDropdownItem
                    v-for="[value, title, disabled] in items"
                    :key="value"
                    :command="value"
                    :disabled="
                      key === 'alignment'
                        ? disabled
                        : key !== 'zIndex' && value === (options[key] ?? '')
                    "
                  >
                    {{ title }}
                  </ElDropdownItem>
                </ElDropdownMenu>
              </template>
            </ElDropdown>
          </ElDropdownItem>
        </template>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>

<style scoped>
.context-anchor {
  position: fixed;
  width: 1px;
  height: 1px;
  pointer-events: none;
}
.submenu-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  min-width: 136px;
}
.submenu-trigger:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}
</style>
