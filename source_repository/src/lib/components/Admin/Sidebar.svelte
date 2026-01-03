<script lang="ts">
  import { page } from '$app/stores';

  interface Props {
    currentPage: string;
  }

  let { currentPage }: Props = $props();

  function handleLogout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUsername');
      window.location.href = '/admin';
    }
  }
</script>

<aside class="w-40 bg-[#1f2937] border-r border-gray-700 flex flex-col h-screen fixed left-0 top-0">
  <div class="p-4 border-b border-gray-700">
    <h2 class="text-white font-bold text-sm">🎮 Plinko Admin</h2>
    <p class="text-gray-500 text-xs mt-1">admin</p>
  </div>

  <nav class="flex-1 p-3 space-y-1">
    <a
      href="/admin/dashboard"
      class="flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-colors {currentPage ===
      'dashboard'
        ? 'bg-[#CAFF33] text-black'
        : 'text-gray-400 hover:text-white hover:bg-gray-800'}"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
      Dashboard
    </a>

    <a
      href="/admin/users"
      class="flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-colors {currentPage ===
      'users'
        ? 'bg-[#CAFF33] text-black'
        : 'text-gray-400 hover:text-white hover:bg-gray-800'}"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
        />
      </svg>
      Users
    </a>

    <a
      href="/admin/configuration"
      class="flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-colors {currentPage ===
      'configuration'
        ? 'bg-[#CAFF33] text-black'
        : 'text-gray-400 hover:text-white hover:bg-gray-800'}"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
      Configuration
    </a>
  </nav>

  <div class="p-3 border-t border-gray-700">
    <button
      onclick={handleLogout}
      class="flex items-center gap-3 px-3 py-2 rounded text-sm font-medium text-red-400 hover:bg-red-500/10 w-full transition-colors"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
        />
      </svg>
      Logout
    </button>
  </div>
</aside>
