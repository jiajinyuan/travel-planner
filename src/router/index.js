import { createRouter, createWebHistory } from 'vue-router';

import AppLayout  from '../components/layout/AppLayout.vue';
import PlanList   from '../views/PlanList.vue';
import PlanEditor from '../views/PlanEditor.vue';
import Templates  from '../views/Templates.vue';
import Resources  from '../views/Resources.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        { path: '',               component: PlanList                    },
        { path: 'plans/:id/edit', component: PlanEditor, props: true     },
        { path: 'templates',      component: Templates                   },
        { path: 'resources',      component: Resources                   },
      ],
    },
  ],
});

export default router;
