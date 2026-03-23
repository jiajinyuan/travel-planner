<script setup>
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { planService } from '../../services/plans.js';
import { usePlanEditorStore } from '../../stores/planEditorStore.js';

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['update:modelValue']);

const store = usePlanEditorStore();
const activity = computed(() => props.modelValue || {});
const images = computed(() => activity.value.images || []);
const uploading = ref(false);

function updateField(key, value) {
  emit('update:modelValue', {
    ...activity.value,
    [key]: value,
  });
}

async function uploadFiles(files) {
  if (uploading.value) {
    ElMessage.warning('请等待当前上传完成');
    return;
  }
  const fileList = Array.from(files).filter((f) => f.type.startsWith('image/'));
  if (!fileList.length) return;

  if (images.value.length + fileList.length > 10) {
    ElMessage.warning(`每个活动最多 10 张图片，当前已有 ${images.value.length} 张，本次选择了 ${fileList.length} 张，超出限制`);
    return;
  }

  uploading.value = true;
  try {
    const newPaths = await Promise.all(
      fileList.map((file) => planService.uploadActivityImage(store.plan.id, file)),
    );
    updateField('images', [...images.value, ...newPaths]);
  } catch {
    ElMessage.error('图片上传失败，请重试');
  } finally {
    uploading.value = false;
  }
}

function handleFileChange(event) {
  uploadFiles(event.target.files);
  event.target.value = '';
}

function handlePaste(event) {
  const items = event.clipboardData?.items;
  if (!items) return;
  const imageFiles = Array.from(items)
    .filter((item) => item.kind === 'file' && item.type.startsWith('image/'))
    .map((item) => item.getAsFile())
    .filter(Boolean);
  if (imageFiles.length) {
    event.preventDefault();
    uploadFiles(imageFiles);
  }
}

async function removeImage(imgPath) {
  try {
    await planService.deleteActivityImage(store.plan.id, imgPath);
    updateField(
      'images',
      images.value.filter((p) => p !== imgPath),
    );
  } catch {
    ElMessage.error('删除失败，请重试');
  }
}
</script>

<template>
  <div class="editor-grid">
    <el-form label-position="left" label-width="auto" size="small" @submit.prevent>
      <el-row :gutter="12">
        <el-col :span="8">
          <el-form-item label="类型" required>
            <el-select :model-value="activity.type" @update:model-value="updateField('type', $event)">
              <el-option label="机票" value="flight" />
              <el-option label="用车" value="car" />
              <el-option label="景点" value="attraction" />
              <el-option label="酒店" value="hotel" />
              <el-option label="导游" value="guide" />
              <el-option label="自定义" value="custom" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="标题" required>
            <el-input :model-value="activity.title" @update:model-value="updateField('title', $event)" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="说明" required>
        <el-input
          type="textarea"
          :rows="3"
          :model-value="activity.description || activity.note"
          @update:model-value="updateField('description', $event)"
        />
      </el-form-item>
      <el-form-item label="备注">
        <el-input type="textarea" :rows="2" :model-value="activity.note" @update:model-value="updateField('note', $event)" />
      </el-form-item>
      <el-form-item label="图片">
        <div class="image-upload-area" @paste="handlePaste" tabindex="0">
          <div v-if="images.length" class="image-thumbnails">
            <div v-for="imgPath in images" :key="imgPath" class="thumbnail-wrapper">
              <img :src="`/${imgPath}`" class="thumbnail" />
              <el-button
                class="thumbnail-delete"
                type="danger"
                size="small"
                native-type="button"
                circle
                @click="removeImage(imgPath)"
              >✕</el-button>
            </div>
          </div>
          <label class="upload-btn" :class="{ 'is-uploading': uploading }">
            <span>{{ uploading ? '上传中...' : '+ 添加图片' }}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              :disabled="uploading"
              @change="handleFileChange"
            />
          </label>
          <span class="paste-hint">或在此区域按 Ctrl+V 粘贴</span>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>

<style scoped>
.editor-grid {
  padding: 8px 0;
}

.editor-grid :deep(.el-form-item__label) {
  white-space: nowrap;
}

.image-upload-area {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  outline: none;
}

.image-thumbnails {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.thumbnail-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
}

.thumbnail {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #e5e7eb;
}

.thumbnail-delete {
  position: absolute;
  top: -6px;
  right: -6px;
  width: 18px !important;
  height: 18px !important;
  min-height: unset !important;
  padding: 0 !important;
  font-size: 10px !important;
}

.paste-hint {
  font-size: 12px;
  color: #9ca3af;
}

.upload-btn {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 11px;
  font-size: 12px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  background: #fff;
  color: #606266;
  cursor: pointer;
  user-select: none;
  transition: color 0.1s, border-color 0.1s, background-color 0.1s;
}

.upload-btn:hover {
  color: #409eff;
  border-color: #c6e2ff;
  background-color: #ecf5ff;
}

.upload-btn.is-uploading {
  color: #a8abb2;
  border-color: #e4e7ed;
  cursor: not-allowed;
  pointer-events: none;
}

.upload-btn input {
  display: none;
}
</style>
