<template>
  <nav class="navbar">
    <div class="container mx-auto flex justify-between items-center px-6 py-4">
      <h1 class="text-xl font-bold">Vehicle Management</h1>
      <ul class="flex space-x-6">
        <li><a href="#" class="hover:text-blue-500">Home</a></li>
        <li><a href="#" class="hover:text-blue-500">Vehicles</a></li>
        <li><a href="#" class="hover:text-blue-500">Statistics</a></li>
      </ul>
    </div>
  </nav>
</template>


<style scoped>
.navbar {
  @apply bg-white shadow-md fixed top-0 left-0 w-full z-50;
}
</style>
