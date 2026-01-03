<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { browser } from '$app/environment';
  import Sidebar from '$lib/components/Admin/Sidebar.svelte';
  import { formatMultiplier } from '$lib/utils/numbers';

  let safeLogicEnabled = $state(false);
  let selectedRisk = $state<'Low Risk' | 'Medium Risk' | 'High Risk'>('Medium Risk');
  let loading = $state(true);

  type MultiplierData = {
    [key: string]: string[];
  };

  const multipliers: Record<string, MultiplierData> = {
    'Low Risk': {
      '8 Rows': ['5.6x', '2.1x', '1.1x', '1x', '0.5x', '1x', '1.1x', '2.1x', '5.6x'],
      '9 Rows': ['5.6x', '2x', '1.6x', '1x', '0.7x', '0.7x', '1x', '1.6x', '2x', '5.6x'],
      '10 Rows': ['8.9x', '3x', '1.4x', '1.1x', '1x', '0.5x', '1x', '1.1x', '1.4x', '3x', '8.9x'],
      '11 Rows': ['8.4x', '3x', '1.9x', '1.3x', '1x', '0.7x', '0.7x', '1x', '1.3x', '1.9x', '3x', '8.4x'],
      '12 Rows': ['10x', '3x', '1.6x', '1.4x', '1.1x', '1x', '0.5x', '1x', '1.1x', '1.4x', '1.6x', '3x', '10x'],
      '13 Rows': ['8.1x', '4x', '3x', '1.9x', '1.2x', '0.9x', '0.7x', '0.9x', '1.2x', '1.9x', '3x', '4x', '8.1x'],
      '14 Rows': ['7.1x', '4x', '1.9x', '1.4x', '1.3x', '1.1x', '1x', '0.5x', '1x', '1.1x', '1.3x', '1.4x', '1.9x', '4x', '7.1x'],
      '15 Rows': ['15x', '8x', '3x', '3x', '1.5x', '1.1x', '1x', '0.7x', '0.7x', '1x', '1.1x', '1.5x', '2x', '3x', '8x', '15x'],
      '16 Rows': [1200, 220, 60, 18, 6, 2, 0.4, 0.3, 0.3, 0.3, 0.4, 2, 6, 18, 60, 220, 1200].map(v => formatMultiplier(v) + 'x')
    },
    'Medium Risk': {
      '8 Rows': ['13x', '3x', '1.3x', '0.7x', '0.4x', '0.7x', '1.3x', '3x', '13x'],
      '9 Rows': ['18x', '4x', '1.7x', '0.9x', '0.5x', '0.5x', '0.9x', '1.7x', '4x', '18x'],
      '10 Rows': ['22x', '5x', '2x', '1.4x', '0.6x', '0.4x', '0.6x', '1.4x', '2x', '5x', '22x'],
      '11 Rows': ['24x', '6x', '3x', '1.8x', '0.7x', '0.5x', '0.5x', '0.7x', '1.8x', '3x', '6x', '24x'],
      '12 Rows': ['33x', '11x', '4x', '2x', '1.1x', '0.6x', '0.3x', '0.6x', '1.1x', '2x', '4x', '11x', '33x'],
      '13 Rows': ['43x', '13x', '6x', '3x', '1.3x', '0.7x', '0.4x', '0.4x', '0.7x', '1.3x', '3x', '6x', '13x', '43x'],
      '14 Rows': ['58x', '15x', '7x', '4x', '1.9x', '1x', '0.5x', '0.2x', '0.5x', '1x', '1.9x', '4x', '7x', '15x', '58x'],
      '15 Rows': ['88x', '18x', '11x', '5x', '3x', '1.3x', '0.5x', '0.3x', '0.3x', '0.5x', '1.3x', '3x', '5x', '11x', '18x', '88x'],
      '16 Rows': [10000, 1800, 320, 75, 18, 4, 0.2, 0.2, 0.2, 0.2, 0.2, 4, 18, 75, 320, 1800, 10000].map(v => formatMultiplier(v) + 'x')
    },
    'High Risk': {
      '8 Rows': ['29x', '4x', '1.5x', '0.3x', '0.2x', '0.3x', '1.5x', '4x', '29x'],
      '9 Rows': ['43x', '7x', '2x', '0.6x', '0.2x', '0.2x', '0.6x', '2x', '7x', '43x'],
      '10 Rows': ['76x', '10x', '3x', '0.9x', '0.3x', '0.2x', '0.3x', '0.9x', '3x', '10x', '76x'],
      '11 Rows': ['120x', '14x', '5.2x', '1.4x', '0.4x', '0.2x', '0.2x', '0.4x', '1.4x', '5.2x', '14x', '120x'],
      '12 Rows': ['170x', '24x', '8.1x', '2x', '0.7x', '0.2x', '0.2x', '0.2x', '0.7x', '2x', '8.1x', '24x', '170x'],
      '13 Rows': ['260x', '37x', '11x', '4x', '1x', '0.2x', '0.2x', '0.2x', '0.2x', '1x', '4x', '11x', '37x', '260x'],
      '14 Rows': ['420x', '56x', '18x', '5x', '1.9x', '0.3x', '0.2x', '0.2x', '0.2x', '0.3x', '1.9x', '5x', '18x', '56x', '420x'],
      '15 Rows': ['620x', '83x', '27x', '8x', '3x', '0.5x', '0.2x', '0.2x', '0.2x', '0.2x', '0.5x', '3x', '8x', '27x', '83x', '620x'],
      '16 Rows': [50000, 5200, 820, 130, 26, 5, 0.2, 0.2, 0.2, 0.2, 0.2, 5, 26, 130, 820, 5200, 50000].map(v => formatMultiplier(v) + 'x')
    }
  };

  onMount(async () => {
    if (!browser) return;

    const token = localStorage.getItem('adminToken');

    if (!token) {
      goto('/admin');
      return;
    }

    try {
      const response = await fetch('/api/admin/config', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      safeLogicEnabled = data.forceFixedMode || false;
    } catch (error) {
      console.error('Failed to load config:', error);
    } finally {
      loading = false;
    }
  });

  async function handleToggleChange() {
    if (!browser) return;

    const token = localStorage.getItem('adminToken');
    if (!token) return;

    try {
      await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ forceFixedMode: safeLogicEnabled }),
      });
    } catch (error) {
      console.error('Failed to update config:', error);
    }
  }

  function getMultiplierColor(value: string): string {
    const num = parseFloat(value);
    if (num >= 10) return 'bg-green-600';
    if (num >= 5) return 'bg-green-500';
    if (num >= 2) return 'bg-green-400';
    if (num >= 1) return 'bg-gray-600';
    return 'bg-red-600';
  }
</script>

<svelte:head>
  <title>Configuration - Plinko Admin</title>
</svelte:head>

<div class="flex min-h-screen bg-[#111827]">
  <Sidebar currentPage="configuration" />

  <main class="ml-40 flex-1 p-8">
    <h1 class="text-3xl font-bold text-white mb-8">Game Configuration</h1>

    <div class="bg-[#1f2937] rounded-lg p-6 border border-gray-700 mb-8">
      <h2 class="text-xl font-bold text-white mb-6">Game Settings</h2>

      <div class="flex items-start justify-between mb-6">
        <div>
          <h3 class="text-white font-medium mb-2">Safe Logic (Force ~30% Win)</h3>
          <p class="text-sm text-gray-400 max-w-2xl">
            OFF: Plinko's ball will behave 100% via ratio.<br />
            ON: Results are pre-determined (conservation).
          </p>
          <p class="text-sm text-[#CAFF33] mt-3">Current Win Rate Logic</p>
          <p class="text-lg font-bold text-white">Fixed (~30%)</p>
        </div>
        <label class="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            bind:checked={safeLogicEnabled}
            onchange={handleToggleChange}
            class="sr-only peer"
          />
          <div
            class="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#CAFF33]"
          ></div>
        </label>
      </div>
    </div>

    <div class="bg-[#1f2937] rounded-lg p-6 border border-gray-700 mb-8">
      <h2 class="text-xl font-bold text-white mb-6">Multiplier Tables</h2>

      <div class="flex gap-2 mb-6">
        <button
          onclick={() => (selectedRisk = 'Low Risk')}
          class="px-4 py-2 rounded text-sm font-medium transition-colors {selectedRisk === 'Low Risk'
            ? 'bg-[#CAFF33] text-black'
            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}"
        >
          Low Risk
        </button>
        <button
          onclick={() => (selectedRisk = 'Medium Risk')}
          class="px-4 py-2 rounded text-sm font-medium transition-colors {selectedRisk === 'Medium Risk'
            ? 'bg-[#CAFF33] text-black'
            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}"
        >
          Medium Risk
        </button>
        <button
          onclick={() => (selectedRisk = 'High Risk')}
          class="px-4 py-2 rounded text-sm font-medium transition-colors {selectedRisk === 'High Risk'
            ? 'bg-[#CAFF33] text-black'
            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}"
        >
          High Risk
        </button>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-3 gap-6">
        {#each Object.entries(multipliers[selectedRisk]) as [rowLabel, values]}
          <div class="bg-[#111827] rounded-lg p-4 border border-gray-700">
            <h3 class="text-white font-bold mb-3">{rowLabel}</h3>
            <div class="flex flex-wrap gap-2">
              {#each values as value}
                <span class="{getMultiplierColor(value)} px-2 py-1 rounded text-xs font-medium text-white">
                  {value}
                </span>
              {/each}
            </div>
          </div>
        {/each}
      </div>
    </div>

    <div class="bg-[#1f2937] rounded-lg p-6 border border-gray-700">
      <h2 class="text-xl font-bold text-white mb-4">System Information</h2>
      <div class="space-y-2 text-sm">
        <div class="flex justify-between">
          <span class="text-gray-400">Server Status</span>
          <span class="text-green-400">●  Online</span>
        </div>
      </div>
    </div>
  </main>
</div>
