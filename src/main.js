import { createApp, h } from 'vue';
import { RouterView } from 'vue-router';
import { createPinia } from 'pinia';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import ElementPlus from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn.mjs';

import './styles/tokens.css';
import 'element-plus/dist/index.css';
import './styles/element-override.css';
import './styles/global.css';

import router from './router/index.js';

dayjs.locale('zh-cn');

const app = createApp({
  render: () => h('div', { class: 'app-shell' }, [h(RouterView)]),
});

app.use(createPinia());
app.use(router);
app.use(ElementPlus, { locale: zhCn });
app.mount('#app');
