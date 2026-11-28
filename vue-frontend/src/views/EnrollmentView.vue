<template>
    <h1>Enrollment Management</h1>

    <section>
        <h2>Enroll Student</h2>

        <form @submit.prevent="enrollStudent">
            <label for="student">Select Student</label>
            <select id="student" v-model="studentId" required>
                <option disabled value="">Select a student</option>
                <option v-for="student in store.students"
                    :key="student.id" :value="student.id">
                    {{ student.name }} ({{ student.id }})
                </option>
            </select>

            <label for="course">Select Course</label>
            <select id="course" v-model="courseId" required>
                <option disabled value="">Select a course</option>
                <option v-for="course in store.courses"
                    :key="course.courseId" :value="course.courseId">
                    {{ course.courseId }} - {{ course.courseName }}
                </option>
            </select>

            <button type="submit" :disabled="loading || !canEnroll">
                Enroll Student
            </button>
        </form>
    </section>

    <section>
        <h2>Enrollment List</h2>

        <form @submit.prevent="findEnrollments">
            <label for="selectedCourse">Select Course</label>
            <select id="selectedCourse" v-model="selectedCourse"
                @change="searched = false; enrolledStudents = []" required>
                <option disabled value="">Select a course</option>
                <option v-for="course in store.courses"
                    :key="course.courseId" :value="course.courseId">
                    {{ course.courseId }} - {{ course.courseName }}
                </option>
            </select>

            <button type="submit" :disabled="loading">List Students</button>
        </form>

        <p v-if="searched && !enrolledStudents.length && !loading">
            No students enrolled in this course.
        </p>

        <table v-if="enrolledStudents.length">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Student ID</th>
                    <th>Phone</th>
                    <th>ZIP</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="student in enrolledStudents" :key="student.id">
                    <td>{{ student.name }}</td>
                    <td>{{ student.id }}</td>
                    <td>{{ student.phone }}</td>
                    <td>{{ student.zip }}</td>
                </tr>
            </tbody>
        </table>
    </section>

    <p v-if="loading" role="status">Loading...</p>
    <p v-if="message" class="success" role="status">{{ message }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../services/api'
import { useSchoolStore } from '../stores/school'

const store = useSchoolStore()

const studentId = ref('')
const courseId = ref('')
const selectedCourse = ref('')
const enrolledStudents = ref([])
const searched = ref(false)

const loading = ref(false)
const message = ref('')
const error = ref('')

const canEnroll = computed(() =>
    Boolean(studentId.value && courseId.value)
)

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

async function loadEnrollments() {
    const response = await api.get(
        `/enrollments/${encodeURIComponent(selectedCourse.value)}`
    )

    enrolledStudents.value = response.data
    searched.value = true
}

async function enrollStudent() {
    await runAction(async () => {
        const response = await api.post('/enroll-student', {
            studentId: studentId.value,
            courseId: courseId.value
        })

        message.value = response.data.message

        if (selectedCourse.value === courseId.value) {
            await loadEnrollments()
        }

        studentId.value = ''
        courseId.value = ''
    })
}

async function findEnrollments() {
    await runAction(async () => {
        enrolledStudents.value = []
        searched.value = false
        await loadEnrollments()
    })
}

onMounted(() => runAction(() => Promise.all([
    store.fetchStudents(),
    store.fetchCourses()
])))
</script>