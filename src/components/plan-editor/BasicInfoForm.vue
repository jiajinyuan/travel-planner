<script setup>
defineProps({
  plan: {
    type: Object,
    required: true,
  },
  errors: {
    type: Object,
    default: () => ({}),
  },
});

defineEmits(['update', 'add-feature', 'remove-feature']);
</script>

<template>
  <el-form label-position="left" label-width="80px">
    <el-card style="margin-bottom: 16px">
      <template #header>
        <strong>基本信息</strong>
      </template>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="方案标题" :error="errors.title">
            <el-input
              data-testid="plan-title-input"
              :model-value="plan.title"
              @update:model-value="$emit('update', { title: $event })"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="旅行社名称" :error="errors.travelAgency">
            <el-input
              data-testid="travel-agency-input"
              :model-value="plan.travelAgency"
              @update:model-value="$emit('update', { travelAgency: $event })"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="出发城市" :error="errors.departure">
            <el-input
              data-testid="departure-input"
              :model-value="plan.departure"
              @update:model-value="$emit('update', { departure: $event })"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="开始日期" :error="errors.dateRange">
            <div data-testid="start-date-input">
              <el-date-picker
                type="date"
                value-format="YYYY-MM-DD"
                :model-value="plan.startDate"
                @update:model-value="$emit('update', { startDate: $event })"
              />
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="结束日期" :error="errors.dateRange">
            <div data-testid="end-date-input">
              <el-date-picker
                type="date"
                value-format="YYYY-MM-DD"
                :model-value="plan.endDate"
                @update:model-value="$emit('update', { endDate: $event })"
              />
            </div>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="成人数" :error="errors.travelers">
            <el-input-number :min="0" :model-value="plan.adults" @update:model-value="$emit('update', { adults: $event })" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="老人数" :error="errors.travelers">
            <el-input-number :min="0" :model-value="plan.elderly" @update:model-value="$emit('update', { elderly: $event })" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="儿童数" :error="errors.travelers">
            <el-input-number :min="0" :model-value="plan.children" @update:model-value="$emit('update', { children: $event })" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-card>

    <el-card>
      <template #header>
        <strong>方案特色</strong>
      </template>
      <el-space direction="vertical" fill class="feature-list">
        <div
          v-for="(feature, index) in plan.features"
          :key="`feature-${index}`"
          class="feature-row"
        >
          <el-input
            class="feature-input"
            placeholder="请输入方案特色"
            :model-value="feature"
            @update:model-value="
              $emit(
                'update',
                {
                  features: plan.features.map((item, itemIndex) =>
                    itemIndex === index ? $event : item,
                  ),
                },
              )
            "
          />
          <el-button class="feature-delete-button" @click="$emit('remove-feature', index)">
            删除
          </el-button>
        </div>
      </el-space>
      <div style="margin-top: 8px; text-align: center">
        <el-button class="btn-add btn-add--day" @click="$emit('add-feature')">＋ 新增特色</el-button>
      </div>
    </el-card>
  </el-form>
</template>

<style scoped>
.feature-list {
  width: 100%;
}

.feature-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.feature-input {
  flex: 1;
}

:deep(.el-form-item__label) {
  white-space: nowrap;
}

:deep(.el-row:last-child .el-form-item) {
  margin-bottom: 0;
}
.feature-delete-button {
  flex-shrink: 0;
}
</style>
