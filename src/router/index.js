import { createRouter, createWebHistory } from 'vue-router'
import { jwtDecode } from 'jwt-decode'



import Login from '../Login.vue'
import Home from '../Home.vue'
import Admin from '../Admin.vue'
import Engenharia from '../Engenharia.vue'

const routes = [
  { path: '/', component: Login, meta: { requiresAuth: false } },
  { path: '/admin', component: Admin, meta: { requiresAuth: true, role: 'ADMIN' } },

  // ✅ Permite mais de uma role (array)
  {
    path: '/engenharia',
    component: Engenharia,
    meta: { requiresAuth: true, roles: ['ENGENHARIA', 'ADMIN'] }
  },
  {
    path: '/home',
    component: Home,
    meta: { requiresAuth: true, roles: ['USER', 'ADMIN'] }
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  console.log('🔥 Guard acionado:', to.path)

  const token = localStorage.getItem('token')
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

  // 🔓 Libera rotas públicas
  if (!requiresAuth) {
    console.log('Rota pública, liberada.')
    return next()
  }

  // 🚫 Se não há token, redireciona pro login
  if (!token) {
    alert('Você precisa estar logado para acessar esta página.')
    return next({ path: '/', replace: true })
  }

  // 🧩 Decodifica o token com segurança
  let decoded
  try {
    decoded = jwtDecode(token)
  } catch (error) {
    console.error('Erro ao decodificar token:', error)
    localStorage.removeItem('token')
    return next({ path: '/', replace: true })
  }

  // 🧠 Extrai a role (independente do formato)
  let userRole = null

  if (decoded.role) userRole = decoded.role
  else if (Array.isArray(decoded.roles)) userRole = decoded.roles[0]
  else if (Array.isArray(decoded.authorities)) userRole = decoded.authorities[0]
  if (userRole?.startsWith('ROLE_')) userRole = userRole.replace('ROLE_', '')

  console.log('Role do usuário decodificada:', userRole)
  console.log('Role exigida pela rota:', to.meta.role)

  // 🚫 Bloqueia se não tiver permissão
  if (to.meta.role && userRole !== to.meta.role) {
    alert(`Acesso negado. Sua role é ${userRole || 'N/A'} e precisa ser ${to.meta.role}`)
    if (userRole === 'USER') return next('/home')
    if (userRole === 'ADMIN') return next('/admin')
    if (userRole === 'ENGENHARIA') return next('/engenharia')
    return next({ path: '/', replace: true })
  }

  // ✅ Tudo certo
  next()
})



export default router
