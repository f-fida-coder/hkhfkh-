<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { browser } from '$app/environment';
  import Sidebar from '$lib/components/Admin/Sidebar.svelte';

  let searchQuery = $state('');
  let loading = $state(true);
  let users = $state<any[]>([]);

  onMount(async () => {
    if (!browser) return;

    const token = localStorage.getItem('adminToken');

    if (!token) {
      goto('/admin');
      return;
    }

    loading = false;
  });
</script>

<svelte:head>
  <title>Users - Plinko Admin</title>
</svelte:head>

<div class="flex min-h-screen bg-[#111827]">
  <Sidebar currentPage="users" />

  <main class="ml-40 flex-1 p-8">
    <h1 class="text-3xl font-bold text-white mb-8">User Management</h1>

    <div class="mb-6">
      <input
        type="text"
        bind:value={searchQuery}
        placeholder="Search by Anonymous ID..."
        class="w-full max-w-md px-4 py-2 bg-[#1f2937] border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-[#CAFF33] transition-colors"
      />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-[#1f2937] rounded-lg p-6 border border-gray-700">
        <h2 class="text-lg font-bold text-white mb-4">Users ({users.length})</h2>
        <div class="text-center py-12 text-gray-500">
          <p>No users found</p>
        </div>
      </div>

      <div class="bg-[#1f2937] rounded-lg p-6 border border-gray-700">
        <div class="h-full flex items-center justify-center text-gray-500">
          <p>Select a user to view details</p>
        </div>
      </div>
    </div>
  </main>
</div>
