<script lang="ts">
  import { isKeyboardShortcutsOpen } from '$lib/stores/layout';
  import Keyboard from 'phosphor-svelte/lib/Keyboard';
  import { DraggableWindow } from '../ui';

  const shortcuts = [
    { key: 'Space / Enter', action: 'Drop Ball (Play/Start/Stop)' },
    { key: 'A', action: 'Toggle Auto/Manual Mode' },
    { key: '+', action: 'Increase Bet Amount'},
    { key: '-', action: 'Decrease Bet Amount' },
    { key: 'R', action: 'Cycle Risk Level' },
    { key: 'Esc', action: 'Close Modals' },
  ];
</script>

{#if $isKeyboardShortcutsOpen}
  <DraggableWindow
    onClose={() => ($isKeyboardShortcutsOpen = false)}
    class="fixed bottom-8 right-8 w-[22rem]"
  >
    {#snippet title()}
      <Keyboard weight="fill" class="text-xl text-slate-300" />
      <p class="text-sm font-medium text-white">Keyboard Shortcuts</p>
    {/snippet}

    <div class="space-y-3">
      {#each shortcuts as { key, action }}
        <div class="flex items-center justify-between">
          <span class="text-sm text-slate-300">{action}</span>
          <kbd
            class="rounded bg-slate-700 px-2 py-1 text-xs font-mono text-white border border-slate-600"
          >
            {key}
          </kbd>
        </div>
      {/each}
    </div>
  </DraggableWindow>
{/if}
