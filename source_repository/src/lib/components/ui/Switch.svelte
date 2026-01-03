<script lang="ts">
  import { Switch } from 'bits-ui';
  import { twMerge } from 'tailwind-merge';

  interface Props {
    checked?: boolean;
    disabled?: boolean;
    id?: string;
    class?: string;
  }

  let { checked = $bindable(false), class: className, disabled, id }: Props = $props();
</script>

<Switch.Root
  bind:checked
  {disabled}
  {id}
  class={twMerge(
    'h-6 w-11 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-slate-900',
    className,
  )}
>
  <Switch.Thumb
    class="pointer-events-none block size-5 rounded-full bg-white ring-0 shadow-lg transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
  />
</Switch.Root>
