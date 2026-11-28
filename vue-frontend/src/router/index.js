import { createRouter, createWebHistory } from 'vue-router'
import StudentsView from '../views/StudentsView.vue'
import CoursesView from '../views/CoursesView.vue'
import EnrollmentView from '../views/EnrollmentView.vue'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            component: StudentsView
        },
        {
            path: '/courses',
            component: CoursesView
        },
        {
            path: '/enrollment',
            component: EnrollmentView
        }
    ]
})

export default router