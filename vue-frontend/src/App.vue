<template>
    <Navigation />

    <main class="container">
        <RouterView />
    </main>
</template>

<script setup>
import Navigation from './components/Navigation.vue'
import { RouterView } from 'vue-router'
</script>