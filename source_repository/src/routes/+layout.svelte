<script lang="ts">
  import type { Snippet } from 'svelte';
  import '../app.css';

  let { children }: { children: Snippet } = $props();
</script>

<svelte:head>
  <title>Plinko Game</title>
  <meta name="description" content="A unique web-based Plinko game." />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="Plinko Game" />
  <meta property="og:description" content="A unique web-based Plinko game." />
</svelte:head>

{@render children?.()}
