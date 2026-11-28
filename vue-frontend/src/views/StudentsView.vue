<template>
    <h1>Student Management</h1>

    <section>
        <h2>Find Student</h2>

        <form @submit.prevent="findStudent">
            <label for="searchName">Student Name</label>
            <input id="searchName" v-model.trim="searchName" required>
            <button type="submit" :disabled="loading">Find Student</button>
        </form>

        <p v-if="searched && !results.length && !loading">
            No students found.
        </p>

        <table v-if="results.length">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Student ID</th>
                    <th>Phone</th>
                    <th>ZIP</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="student in results" :key="student.id">
                    <td>{{ student.name }}</td>
                    <td>{{ student.id }}</td>
                    <td>{{ student.phone }}</td>
                    <td>{{ student.zip }}</td>
                    <td>
                        <button class="delete"
                            :disabled="loading"
                            @click="deleteStudent(student.id)">
                            Delete
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>
    </section>

    <section>
        <h2>Add Student</h2>

        <form @submit.prevent="addStudent">
            <label for="name">Name</label>
            <input id="name" v-model.trim="student.name" required>

            <label for="studentId">Student ID</label>
            <input id="studentId" v-model.trim="student.id" required>

            <label for="phone">Phone</label>
            <input id="phone" type="tel"
                v-model.trim="student.phone" required>

            <label for="zip">ZIP Code</label>
            <input id="zip" v-model.trim="student.zip" required>

            <button type="submit" :disabled="loading">Add Student</button>
        </form>
    </section>

    <p v-if="loading" role="status">Loading...</p>
    <p v-if="message" class="success" role="status">{{ message }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
</template>

<script setup>
import { ref, reactive } from 'vue'
import api from '../services/api'
import { useSchoolStore } from '../stores/school'

const store = useSchoolStore()

const searchName = ref('')
const results = ref([])
const searched = ref(false)
const loading = ref(false)
const message = ref('')
const error = ref('')

const student = reactive({
    name: '',
    id: '',
    phone: '',
    zip: ''
})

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

async function findStudent() {
    await runAction(async () => {
        searched.value = true
        results.value = []

        const response = await api.post('/find-student', {
            name: searchName.value
        })

        results.value = response.data
    })
}

async function addStudent() {
    await runAction(async () => {
        const response = await api.post('/add-student', student)

        message.value = response.data.message

        Object.assign(student, {
            name: '',
            id: '',
            phone: '',
            zip: ''
        })

        await store.fetchStudents()
    })
}

async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return

    await runAction(async () => {
        const response = await api.post('/delete-student', { id })

        results.value = results.value.filter(student => student.id !== id)
        message.value = response.data.message

        await store.fetchStudents()
    })
}
</script>