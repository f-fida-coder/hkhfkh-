<script lang="ts">
  import KeyboardShortcutsWindow from '$lib/components/KeyboardShortcutsWindow';
  import LiveStatsWindow from '$lib/components/LiveStatsWindow/LiveStatsWindow.svelte';
  import Plinko from '$lib/components/Plinko';
  import SettingsWindow from '$lib/components/SettingsWindow';
  import Sidebar from '$lib/components/Sidebar';
  import { betAmount, plinkoEngine, riskLevel } from '$lib/stores/game';
  import { isGameSettingsOpen, isKeyboardShortcutsOpen, isLiveStatsOpen } from '$lib/stores/layout';
  import { BetMode, RiskLevel } from '$lib/types';
  import { setBalanceFromLocalStorage, writeBalanceToLocalStorage } from '$lib/utils/game';
  import GitHubLogo from 'phosphor-svelte/lib/GithubLogo';
  import DotsThreeVertical from 'phosphor-svelte/lib/DotsThreeVertical';

  let betMode = $state<BetMode>(BetMode.MANUAL);
  let autoBetInterval: ReturnType<typeof setInterval> | null = $state(null);

  export function setBetMode(mode: BetMode) {
    betMode = mode;
  }
  export function setAutoBetInterval(interval: ReturnType<typeof setInterval> | null) {
    autoBetInterval = interval;
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    switch (event.key.toLowerCase()) {
      case ' ':
      case 'enter':
        event.preventDefault();
        document.querySelector<HTMLButtonElement>('button[data-play-btn]')?.click();
        break;
      case 'a':
        betMode = betMode === BetMode.MANUAL ? BetMode.AUTO : BetMode.MANUAL;
        break;
      case '+':
      case '=':
        $betAmount = parseFloat(($betAmount + 0.5).toFixed(2));
        break;
      case '-':
      case '_':
        $betAmount = Math.max(0, parseFloat(($betAmount - 0.5).toFixed(2)));
        break;
      case 'r':
        const riskLevels = [RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH];
        const currentIndex = riskLevels.indexOf($riskLevel);
        $riskLevel = riskLevels[(currentIndex + 1) % riskLevels.length];
        break;
      case 'escape':
        $isGameSettingsOpen = false;
        $isLiveStatsOpen = false;
        $isKeyboardShortcutsOpen = false;
        break;
    }
  }

  $effect(() => {
    setBalanceFromLocalStorage();
  });
</script>

<svelte:window onbeforeunload={writeBalanceToLocalStorage} onkeydown={handleKeyDown} />

  <div class="flex h-dvh w-full items-center justify-center p-4">
    <div class="flex w-full max-w-[1200px] flex-col overflow-hidden rounded-2xl bg-[#191d29] shadow-2xl lg:flex-row">
      <Sidebar />
      <div class="flex-1 bg-[#191d29]">
        <Plinko />
      </div>
    </div>
  </div>

  <SettingsWindow />
  <LiveStatsWindow />
  <KeyboardShortcutsWindow />


<style lang="postcss">
  @reference "../app.css";

  :global(body) {
    background-color: #191d29;
    color: white;
  }
</style>
