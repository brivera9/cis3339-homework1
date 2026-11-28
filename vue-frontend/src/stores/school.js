import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'

export const useSchoolStore = defineStore('school', () => {
    const students = ref([])
    const courses = ref([])

    async function fetchStudents() {
        const response = await api.get('/students')
        students.value = response.data
    }

    async function fetchCourses() {
        const response = await api.get('/courses')
        courses.value = response.data
    }

    return {
        students,
        courses,
        fetchStudents,
        fetchCourses
    }
})