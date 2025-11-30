import { createRouter, createWebHistory } from 'vue-router'
import { jwtDecode } from 'jwt-decode'



import Login from '../Login.vue'
import Home from '../Home.vue'
import Admin from '../Admin.vue'
import Engenharia from '../Engenharia.vue'
import CaracteristicasProduto from '../CaracteristicasProduto.vue'

const routes = [
  { path: '/', component: Login, meta: { requiresAuth: false } },
  { path: '/admin', component: Admin, meta: { requiresAuth: true, role: 'ADMIN' } },
  {
    path: '/caracteristicas-produtos',
    component: CaracteristicasProduto,
    meta: { requiresAuth: true, roles: ['ADMIN', 'ENGENHARIA'] }
  },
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

function extractUserRoleFromToken(token) {
  try {
    const decoded = jwtDecode(token)
    if (decoded.exp && Date.now() / 1000 > decoded.exp) return 'EXPIRED'

    let role = decoded.role
    if (!role && Array.isArray(decoded.roles) && decoded.roles.length) role = decoded.roles[0]
    if (!role && Array.isArray(decoded.authorities) && decoded.authorities.length) {
      const a0 = decoded.authorities[0]
      role = typeof a0 === 'string' ? a0 : a0?.authority
    }
    if (!role) return null
    if (role.startsWith('ROLE_')) role = role.slice(5)
    return String(role).toUpperCase()
  } catch {
    return null
  }
}

router.beforeEach((to, from, next) => {
  const requiresAuth = to.matched.some(r => r.meta?.requiresAuth)
  if (!requiresAuth) return next()

  const token = localStorage.getItem('token')
  if (!token) return next({ path: '/', replace: true })

  const userRole = extractUserRoleFromToken(token)
  if (userRole === 'EXPIRED' || !userRole) {
    localStorage.removeItem('token')
    return next({ path: '/', replace: true })
  }
  const requiredRoles = to.matched.flatMap(r => {
    const many = r.meta?.roles ?? []
    const one = r.meta?.role ? [r.meta.role] : []
    return [...many, ...one]
  })


  if (requiredRoles.length) {
    const allowed = requiredRoles.map(r => String(r).toUpperCase())
    if (!allowed.includes(userRole)) {
      if (userRole === 'ADMIN') return next('/admin')
      if (userRole === 'ENGENHARIA') return next('/engenharia')
      return next({ path: '/', replace: true })
    }
  }

  next()
})



export default router
