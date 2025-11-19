import { createRouter, createWebHistory } from 'vue-router'
import Swap from '../views/Swap.vue'
import Pool from '../views/Pool.vue'
import PoolDetails from '../views/PoolDetails.vue'

const routes = [
  {
    path: '/',
    redirect: '/swap'
  },
  {
    path: '/swap',
    name: 'Swap',
    component: Swap
  },
  {
    path: '/pool',
    name: 'Pool',
    component: Pool
  },
  {
    path: '/pool/:address',
    name: 'PoolDetails',
    component: PoolDetails
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
