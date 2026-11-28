<template>
    <h1>Course Management</h1>

    <section>
        <h2>Add Course</h2>

        <form @submit.prevent="addCourse">
            <label for="courseId">Course ID</label>
            <input id="courseId" v-model.trim="course.courseId" required>

            <label for="courseName">Course Name</label>
            <input id="courseName" v-model.trim="course.courseName" required>

            <button type="submit" :disabled="loading">Add Course</button>
        </form>
    </section>

    <section>
        <h2>List Courses</h2>

        <p v-if="!store.courses.length && !loading">
            No courses available.
        </p>

        <table v-if="store.courses.length">
            <thead>
                <tr>
                    <th>Course ID</th>
                    <th>Course Name</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="item in store.courses" :key="item.courseId">
                    <td>{{ item.courseId }}</td>
                    <td>{{ item.courseName }}</td>
                    <td>
                        <button class="delete"
                            :disabled="loading"
                            @click="deleteCourse(item.courseId)">
                            Delete
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>
    </section>

    <p v-if="loading" role="status">Loading...</p>
    <p v-if="message" class="success" role="status">{{ message }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../services/api'
import { useSchoolStore } from '../stores/school'

const store = useSchoolStore()

const course = reactive({
    courseId: '',
    courseName: ''
})

const loading = ref(false)
const message = ref('')
const error = ref('')

async function runAction(action) {
    loading.value = true
    message.value = ''
    error.value = ''

    try {
        await action()
    } catch (err) {
        error.value = err.response?.data?.message || 'Request failed'
    } finally {
        loading.value = false
    }
}

async function addCourse() {
    await runAction(async () => {
        const response = await api.post('/add-course', course)

        message.value = response.data.message
        course.courseId = ''
        course.courseName = ''

        await store.fetchCourses()
    })
}

async function deleteCourse(courseId) {
    if (!confirm('Are you sure you want to delete this course?')) return

    await runAction(async () => {
        const response = await api.post('/delete-course', { courseId })

        message.value = response.data.message
        await store.fetchCourses()
    })
}

onMounted(() => runAction(() => store.fetchCourses()))
</script>