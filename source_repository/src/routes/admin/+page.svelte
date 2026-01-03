<script lang="ts">
  import { goto } from '$app/navigation';
  import { browser } from '$app/environment';

  let username = $state('');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);

  async function handleLogin() {
    if (!username || !password) {
      error = 'Please fill in all fields';
      return;
    }

    loading = true;
    error = '';

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success && data.token) {
        if (browser) {
          localStorage.setItem('adminToken', data.token);
          localStorage.setItem('adminUsername', data.username);
        }
        goto('/admin/dashboard');
      } else {
        error = data.error || 'Login failed';
      }
    } catch (err) {
      error = 'Network error. Please try again.';
      console.error(err);
    } finally {
      loading = false;
    }
  }

  function handleKeyPress(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      handleLogin();
    }
  }
</script>

<svelte:head>
  <title>Plinko Admin - Login</title>
</svelte:head>

<div class="min-h-screen bg-[#1f2937] flex items-center justify-center p-4">
  <div class="w-full max-w-md">
    <div class="bg-[#374151] rounded-lg shadow-2xl p-8">
      <div class="text-center mb-8">
        <h1 class="text-2xl font-bold text-white mb-2">🎮 Plinko Admin</h1>
        <p class="text-gray-400 text-sm">Sign in to access the admin panel</p>
      </div>

      {#if error}
        <div class="mb-4 p-3 bg-red-500/10 border border-red-500 rounded text-red-400 text-sm">
          {error}
        </div>
      {/if}

      <div class="space-y-5">
        <div>
          <label for="username" class="block text-sm font-medium text-gray-400 mb-2">
            Username
          </label>
          <input
            id="username"
            type="text"
            bind:value={username}
            onkeypress={handleKeyPress}
            disabled={loading}
            class="w-full px-4 py-3 bg-[#2d3748] border border-gray-600 rounded text-white placeholder-gray-500 focus:outline-none focus:border-[#CAFF33] transition-colors disabled:opacity-50"
            placeholder="Enter username"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-gray-400 mb-2">
            Password
          </label>
          <input
            id="password"
            type="password"
            bind:value={password}
            onkeypress={handleKeyPress}
            disabled={loading}
            class="w-full px-4 py-3 bg-[#2d3748] border border-gray-600 rounded text-white placeholder-gray-500 focus:outline-none focus:border-[#CAFF33] transition-colors disabled:opacity-50"
            placeholder="Enter password"
          />
        </div>

        <button
          onclick={handleLogin}
          disabled={loading}
          class="w-full py-3 bg-[#CAFF33] hover:bg-[#b5e62a] active:bg-[#a0d020] text-black font-bold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed uppercase text-sm"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </div>

      <div class="mt-6 text-center">
        <p class="text-xs text-gray-500">Default credentials: admin / admin123</p>
      </div>
    </div>
  </div>
</div>
