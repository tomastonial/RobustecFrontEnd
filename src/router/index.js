import { createRouter, createWebHistory } from 'vue-router'
import Login from '../Login.vue'
import Cadastro from '../Cadastro.vue'
import Home from '../Home.vue'
import Admin from '../Admin.vue'
import Engenharia from '@/Engenharia.vue'

const routes = [
  { path: '/', component: Login, name: Login, meta: { requiresAuth: false } },
  //{ path: '/cadastro', component: Cadastro, name: Cadastro },
  { path: '/home', component: Home, name: Home, meta: { requiresAuth: true } },
  { path: '/admin', component: Admin, name: Admin, meta: { requiresAuth: true } },
  { path: '/engenharia', component: Engenharia, name: Engenharia, meta: { requiresAuth: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (localStorage.getItem('token')) {
      next();
    } else {
      alert('Você precisa estar logado para acessar esta página.');
      next('/');
    }
  } else {
    next();
  }
});

export default router
