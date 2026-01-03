<script lang="ts">
  import { draggable } from '@neodrag/svelte';
  import Close from 'phosphor-svelte/lib/X';
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';
  import { scale } from 'svelte/transition';
  import { twMerge } from 'tailwind-merge';

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'class'> & {
    title?: Snippet;
    titleBarActions?: Snippet;
    children?: Snippet;
    class?: string;
    onClose?: () => void;
  };

  let { title, titleBarActions, children, onClose, class: className, ...props }: Props = $props();

  let dragHandleElement: HTMLDivElement | undefined = $state();
</script>

<div
  in:scale={{ duration: 200 }}
  use:draggable={{ bounds: 'body', handle: dragHandleElement }}
  class={twMerge('z-40 w-[15rem] rounded-md bg-slate-600 drop-shadow-lg', className)}
  {...props}
>
  <div class="flex">
    <div
      bind:this={dragHandleElement}
      class="flex flex-1 cursor-move items-center gap-2 bg-slate-800 px-4 py-2"
    >
      {@render title?.()}
    </div>
    <div class="ml-auto flex">
      {@render titleBarActions?.()}
      <button
        onclick={onClose}
        class="bg-slate-800 px-5 py-3 text-slate-300 transition hover:bg-red-600 hover:text-white active:bg-red-700 active:text-white"
      >
        <Close weight="bold" />
      </button>
    </div>
  </div>

  <div class="p-4">
    {@render children?.()}
  </div>
</div>
