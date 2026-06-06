import { defineConfig } from '@umijs/max';

export default defineConfig({
  title: 'Harvest Prediction System',
  routes: [
    {
      path: '/',
      component: '@/pages/index',
      name: 'Home',
    },
    {
      path: '/prediction',
      component: '@/pages/prediction',
      name: 'Predictions',
    },
    {
      path: '/model',
      component: '@/pages/model',
      name: 'Models',
    },
    {
      path: '/review',
      component: '@/pages/review',
      name: 'Review',
    },
  ],
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
    },
  },
  theme: {
    token: {
      colorPrimary: '#1f7a5c',
    },
  },
});
