<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { browser } from '$app/environment';
  import Sidebar from '$lib/components/Admin/Sidebar.svelte';

  interface Stats {
    totalUsers: number;
    totalBets: number;
    totalWins: number;
    totalLosses: number;
    totalWagered: string;
    totalProfit: string;
    winRate: number;
  }

  let stats: Stats | null = $state(null);
  let loading = $state(true);
  let error = $state('');

  onMount(async () => {
    if (!browser) return;

    const token = localStorage.getItem('adminToken');

    if (!token) {
      goto('/admin');
      return;
    }

    try {
      const response = await fetch('/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUsername');
        goto('/admin');
        return;
      }

      const data = await response.json();

      if (data.error) {
        error = data.error;
      } else {
        stats = data;
      }
    } catch (err) {
      error = 'Failed to load dashboard data';
      console.error(err);
    } finally {
      loading = false;
    }
  });
</script>

<svelte:head>
  <title>Dashboard - Plinko Admin</title>
</svelte:head>

<div class="flex min-h-screen bg-[#111827]">
  <Sidebar currentPage="dashboard" />

  <main class="ml-40 flex-1 p-8">
    <h1 class="text-3xl font-bold text-white mb-8">Dashboard Overview</h1>

    {#if loading}
      <div class="text-center py-12">
        <div
          class="inline-block w-12 h-12 border-4 border-[#CAFF33] border-t-transparent rounded-full animate-spin"
        ></div>
        <p class="mt-4 text-gray-400">Loading...</p>
      </div>
    {:else if error}
      <div class="p-6 bg-red-500/10 border border-red-500 rounded-lg">
        <p class="text-red-400">{error}</p>
      </div>
    {:else if stats}
      <div class="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div class="bg-[#1f2937] rounded-lg p-5 border border-gray-700">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
            <span class="text-sm text-gray-400">Total Users</span>
          </div>
          <p class="text-3xl font-bold text-white">{stats.totalUsers}</p>
        </div>

        <div class="bg-[#1f2937] rounded-lg p-5 border border-gray-700">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <span class="text-sm text-gray-400">Total Bets</span>
          </div>
          <p class="text-3xl font-bold text-white">{stats.totalBets}</p>
        </div>

        <div class="bg-[#1f2937] rounded-lg p-5 border border-gray-700">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <span class="text-sm text-gray-400">Total Wagered</span>
          </div>
          <p class="text-3xl font-bold text-white">{stats.totalWagered}</p>
        </div>

        <div class="bg-[#1f2937] rounded-lg p-5 border border-gray-700">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
            <span class="text-sm text-gray-400">Win Rate</span>
          </div>
          <p class="text-3xl font-bold text-white">{stats.winRate}%</p>
        </div>

        <div class="bg-[#1f2937] rounded-lg p-5 border border-gray-700">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span class="text-sm text-gray-400">Total Wins</span>
          </div>
          <p class="text-3xl font-bold text-white">{stats.totalWins}</p>
        </div>

        <div class="bg-[#1f2937] rounded-lg p-5 border border-gray-700">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <span class="text-sm text-gray-400">Total Losses</span>
          </div>
          <p class="text-3xl font-bold text-white">{stats.totalLosses}</p>
        </div>
      </div>

      <div class="bg-[#1f2937] rounded-lg p-5 border border-gray-700 mb-8 inline-block">
        <div class="flex items-center gap-3 mb-2">
          <div class="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
            <svg class="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <span class="text-sm text-gray-400">House Profit</span>
        </div>
        <p class="text-3xl font-bold text-orange-400">{stats.totalProfit}</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-[#1f2937] rounded-lg p-6 border border-gray-700">
          <h2 class="text-xl font-bold text-white mb-4">Win/Loss Distribution</h2>
          <div class="h-48 flex items-center justify-center text-gray-500">
            {#if stats.totalBets === 0}
              <p>No data available</p>
            {:else}
              <p>Chart placeholder</p>
            {/if}
          </div>
        </div>

        <div class="bg-[#1f2937] rounded-lg p-6 border border-gray-700">
          <h2 class="text-xl font-bold text-white mb-4">Recent Activity</h2>
          <div class="h-48 flex items-center justify-center text-gray-500">
            <p>No recent activity</p>
          </div>
        </div>
      </div>
    {/if}
  </main>
</div>
