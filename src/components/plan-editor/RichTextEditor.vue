<script setup>
import { watch } from 'vue';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  value: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update']);

function toHtml(raw) {
  if (!raw) return '';
  // 已是 HTML（含标签）则直接返回
  if (/<[a-z][\s\S]*>/i.test(raw)) return raw;
  // 纯文本：按换行拆分成段落
  return raw
    .split('\n')
    .map((line) => `<p>${line || '<br>'}</p>`)
    .join('');
}

const editor = useEditor({
  content: toHtml(props.value),
  extensions: [StarterKit],
  onUpdate({ editor }) {
    emit('update', editor.getHTML());
  },
});

watch(
  () => props.value,
  (val) => {
    if (!editor.value) return;
    const current = editor.value.getHTML();
    const next = toHtml(val);
    if (current !== next) {
      editor.value.commands.setContent(next, false);
    }
  },
);
</script>

<template>
  <el-card class="rich-editor-card">
    <template #header>
      <strong>{{ title }}</strong>
    </template>
    <div class="toolbar">
      <el-button-group>
        <el-tooltip content="加粗">
          <el-button
            size="small"
            :type="editor?.isActive('bold') ? 'primary' : ''"
            @click="editor?.chain().focus().toggleBold().run()"
          >
            <b>B</b>
          </el-button>
        </el-tooltip>
        <el-tooltip content="斜体">
          <el-button
            size="small"
            :type="editor?.isActive('italic') ? 'primary' : ''"
            @click="editor?.chain().focus().toggleItalic().run()"
          >
            <i>I</i>
          </el-button>
        </el-tooltip>
      </el-button-group>
      <el-button-group style="margin-left: 8px">
        <el-tooltip content="无序列表">
          <el-button
            size="small"
            :type="editor?.isActive('bulletList') ? 'primary' : ''"
            @click="editor?.chain().focus().toggleBulletList().run()"
          >
            ≡
          </el-button>
        </el-tooltip>
        <el-tooltip content="有序列表">
          <el-button
            size="small"
            :type="editor?.isActive('orderedList') ? 'primary' : ''"
            @click="editor?.chain().focus().toggleOrderedList().run()"
          >
            1.
          </el-button>
        </el-tooltip>
      </el-button-group>
    </div>
    <EditorContent :editor="editor" class="editor-content" />
  </el-card>
</template>

<style scoped>
.rich-editor-card {
  margin-bottom: 16px;
}

.toolbar {
  margin-bottom: 8px;
}

.editor-content {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  min-height: 100px;
  padding: 8px 12px;
  cursor: text;
  font-size: 14px;
  line-height: 1.6;
}

.editor-content:focus-within {
  border-color: #409eff;
  outline: none;
}

:deep(.tiptap) {
  outline: none;
  min-height: 80px;
}

:deep(.tiptap p) {
  margin: 0 0 6px;
}

:deep(.tiptap ul),
:deep(.tiptap ol) {
  padding-left: 20px;
  margin: 0 0 6px;
}

:deep(.tiptap li) {
  margin-bottom: 2px;
}
</style>
