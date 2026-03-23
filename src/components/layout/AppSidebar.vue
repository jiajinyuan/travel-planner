<script setup>
import { useRoute } from 'vue-router';

const route = useRoute();

const navItems = [
  { label: '方案列表', path: '/' },
  { label: '模板管理', path: '/templates' },
  { label: '资源库',   path: '/resources' },
];

function isActive(path) {
  if (path === '/') return route.path === '/' || route.path.startsWith('/plans');
  return route.path === path;
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-logo">✈ 旅行定制</div>
    <nav>
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="nav-item"
        :class="{ active: isActive(item.path) }"
      >
        {{ item.label }}
      </RouterLink>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 220px;
  height: 100%;
  background: #0F2B5B;
  flex-shrink: 0;
  overflow-y: auto;
}

.sidebar-logo {
  color: #C9A55A;
  font-size: 16px;
  font-weight: 600;
  padding: 24px 20px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  margin-bottom: 8px;
}

.nav-item {
  display: block;
  color: white;
  font-size: 14px;
  padding: 12px 20px;
  cursor: pointer;
  transition: background 0.2s;
  text-decoration: none;
}

.nav-item:hover {
  background: rgba(255,255,255,0.08);
}

.nav-item.active {
  border-left: 3px solid #C9A55A;
  padding-left: 17px;
  background: rgba(201,165,90,0.15);
  color: #C9A55A;
}
</style>
