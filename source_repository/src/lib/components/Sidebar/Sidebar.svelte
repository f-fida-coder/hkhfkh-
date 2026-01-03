<script lang="ts">
  import { Select } from '$lib/components/ui';
  import { autoBetIntervalMs, rowCountOptions } from '$lib/constants/game';
  import {
    balance,
    betAmount,
    betAmountOfExistingBalls,
    plinkoEngine,
    riskLevel,
    rowCount,
  } from '$lib/stores/game';
  import { isGameSettingsOpen, isKeyboardShortcutsOpen, isLiveStatsOpen } from '$lib/stores/layout';
  import { BetMode, RiskLevel } from '$lib/types';
  import { flyAndScale } from '$lib/utils/transitions';
  import { Popover, Tooltip } from 'bits-ui';
  import ChartLine from 'phosphor-svelte/lib/ChartLine';
  import GearSix from 'phosphor-svelte/lib/GearSix';
  import Infinity from 'phosphor-svelte/lib/Infinity';
  import Question from 'phosphor-svelte/lib/Question';
  import type { FormEventHandler } from 'svelte/elements';
  import { twMerge } from 'tailwind-merge';
  import { getRgsUrl, getSessionToken } from '$lib/utils/rgs';
  import plinkoLogo from '$lib/assets/plinkologo.png';

  let betMode: BetMode = $state(BetMode.MANUAL);

  let autoBetInput = $state(0);

  let autoBetsLeft: number | null = $state(null);

  let autoBetInterval: ReturnType<typeof setInterval> | null = $state(null);

  let isBetAmountNegative = $derived($betAmount < 0);
  let isBetExceedBalance = $derived($betAmount > $balance);
  let isAutoBetInputNegative = $derived(autoBetInput < 0);

  let isDropBallDisabled = $derived(
    $plinkoEngine === null || isBetAmountNegative || isBetExceedBalance || isAutoBetInputNegative,
  );

  let hasOutstandingBalls = $derived(Object.keys($betAmountOfExistingBalls).length > 0);

  const handleBetAmountFocusOut: FormEventHandler<HTMLInputElement> = (e) => {
    const parsedValue = parseFloat(e.currentTarget.value.trim());
    if (isNaN(parsedValue)) {
      $betAmount = -1; 
      $betAmount = 0;
    } else {
      $betAmount = parsedValue;
    }
  };

  function resetAutoBetInterval() {
    if (autoBetInterval !== null) {
      clearInterval(autoBetInterval);
      autoBetInterval = null;
    }
  }

  function autoBetDropBall() {
    if (isBetExceedBalance) {
      resetAutoBetInterval();
      return;
    }

    if (autoBetsLeft === null) {
      getSimulationPath().then(path => $plinkoEngine?.dropBall(path || undefined));
      return;
    }

    if (autoBetsLeft > 0) {
      getSimulationPath().then(path => $plinkoEngine?.dropBall(path || undefined));
      autoBetsLeft -= 1;
    }
    if (autoBetsLeft === 0 && autoBetInterval !== null) {
      resetAutoBetInterval();
      return;
    }
  }

  const handleAutoBetInputFocusOut: FormEventHandler<HTMLInputElement> = (e) => {
    const parsedValue = parseInt(e.currentTarget.value.trim());
    if (isNaN(parsedValue)) {
      autoBetInput = -1; 
      autoBetInput = 0;
    } else {
      autoBetInput = parsedValue;
    }
  };

  async function handleBetClick() {
    if (betMode === BetMode.MANUAL) {
      const path = await getSimulationPath();
      $plinkoEngine?.dropBall(path || undefined);
    } else if (autoBetInterval === null) {
      autoBetsLeft = autoBetInput === 0 ? null : autoBetInput;
      autoBetInterval = setInterval(autoBetDropBall, autoBetIntervalMs);
    } else if (autoBetInterval !== null) {
      resetAutoBetInterval();
    }
  }

  const betModes = [
    { value: BetMode.MANUAL, label: 'Manual' },
    { value: BetMode.AUTO, label: 'Auto' },
  ];
  const riskLevels = [
    { value: RiskLevel.LOW, label: 'Low' },
    { value: RiskLevel.MEDIUM, label: 'Medium' },
    { value: RiskLevel.HIGH, label: 'High' },
  ];
  const rowCounts = rowCountOptions.map((value) => ({ value, label: value.toString() }));

  async function getSimulationPath() {
    try {
      const rgsUrl = getRgsUrl();
      const sessionToken = getSessionToken();
      const response = await fetch(`${rgsUrl}/play?session_token=${sessionToken}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: $betAmount,
          sessionID: sessionToken,
          mode: `${$riskLevel}-${$rowCount}`
        })
      });
      
      const data = await response.json();
      
      // Handle both 'path' (standard) and 'simulation_path' (previous) keys
      const path = data.path || data.simulation_path;
      
      if (!path) {
        throw new Error('No simulation path received from server');
      }
      
      return path;
    } catch (error) {
      console.error('Failed to get simulation path from Stake Engine:', error);
      return null;
    }
  }
</script>

<div class="flex flex-col gap-5 bg-[#191d29] p-5 w-full lg:w-[320px] lg:max-w-none h-auto lg:h-full border-b lg:border-r lg:border-b-0 border-[#2A4554] order-last lg:order-none">
  <!-- Logo Section - Hidden on Mobile -->
  <div class="hidden lg:flex items-center justify-center mb-2 pt-2">
    <div class="size-24 overflow-hidden rounded-full border-4 border-[#CAFF33] shadow-[0_0_20px_rgba(202,255,51,0.4)] transition-transform hover:scale-105 duration-300">
      <img src={plinkoLogo} alt="Plinko Logo" class="size-full object-cover" />
    </div>
  </div>

  <div class="flex gap-1 rounded-full bg-[#0F212E] p-1 order-6 lg:order-none">
    {#each betModes as { value, label }}
      <button
        disabled={autoBetInterval !== null}
        onclick={() => (betMode = value)}
        class={twMerge(
          'flex-1 rounded-full py-2 px-4 text-sm font-bold text-slate-900 transition disabled:cursor-not-allowed disabled:opacity-50',
          betMode === value ? 'bg-[#CAFF33] text-black hover:bg-[#b0e02b]' : 'text-[#8695a0] hover:not-disabled:text-white',
        )}
      >
        {label}
      </button>
    {/each}
  </div>

  <div class="order-3 lg:order-none">
    <div class="flex items-center justify-between mb-2">
      <label for="betAmount" class="text-sm font-medium text-slate-300">Play Amount</label>
    </div>
    <div class="flex gap-2">
      <div class="relative flex-1">
        <input
          id="betAmount"
          value={$betAmount}
          onfocusout={handleBetAmountFocusOut}
          disabled={autoBetInterval !== null}
          type="number"
          min="0"
          step="0.01"
          inputmode="decimal"
          class={twMerge(
            'w-full rounded-md border-2 border-[#2F4553] bg-[#0F212E] py-2 pr-2 pl-7 text-sm text-white font-bold transition-colors hover:cursor-pointer hover:not-disabled:border-[#557086] focus:border-[#557086] focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
            (isBetAmountNegative || isBetExceedBalance) &&
              'border-red-500 hover:not-disabled:border-red-400 focus:border-red-400',
          )}
        />
        <div class="absolute top-2 left-3 text-slate-500 select-none" aria-hidden="true">$</div>
      </div>
      <button
        disabled={autoBetInterval !== null}
        onclick={() => {
          $betAmount = parseFloat(($betAmount / 2).toFixed(2));
        }}
        class="touch-manipulation bg-[#2F4553] px-3 font-bold text-white text-sm rounded-md transition-colors hover:not-disabled:bg-[#557086] active:not-disabled:bg-[#2F4553] disabled:cursor-not-allowed disabled:opacity-50"
      >
        ½
      </button>
      <button
        disabled={autoBetInterval !== null}
        onclick={() => {
          $betAmount = parseFloat(($betAmount * 2).toFixed(2));
        }}
        class="touch-manipulation bg-[#2F4553] px-3 text-sm font-bold text-white rounded-md transition-colors hover:not-disabled:bg-[#557086] active:not-disabled:bg-[#2F4553] disabled:cursor-not-allowed disabled:opacity-50"
      >
        2x
      </button>
    </div>
    {#if isBetAmountNegative}
      <p class="text-xs leading-5 text-red-400 mt-1">
        This must be greater than or equal to 0.
      </p>
    {:else if isBetExceedBalance}
      <p class="text-xs leading-5 text-red-400 mt-1">Can't bet more than your balance!</p>
    {/if}
  </div>

  <div class="order-5 lg:order-none">
    <div class="text-sm font-medium text-slate-300 block mb-2">Risk</div>
    <div class="flex gap-2">
      {#each riskLevels as { value, label }}
        <button
          disabled={hasOutstandingBalls || autoBetInterval !== null}
          onclick={() => ($riskLevel = value)}
          class={twMerge(
            'flex-1 py-2 px-3 text-sm font-medium rounded-lg transition border-2',
            $riskLevel === value
              ? 'border-[#E6941F] text-[#E6941F] bg-[#213743]'
              : 'border-[#2F4553] text-[#B1BAD3] bg-[#0F212E] hover:not-disabled:border-[#557086] hover:not-disabled:text-white',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {label}
        </button>
      {/each}
    </div>
  </div>

  <div class="order-2 lg:order-none">
    <div class="flex items-center justify-between mb-3">
      <div class="text-sm font-medium text-slate-300">Rows</div>
      <span class="text-sm font-medium text-slate-300">{$rowCount}</span>
    </div>
    <input
      type="range"
      min="8"
      max="16"
      bind:value={$rowCount}
      disabled={hasOutstandingBalls || autoBetInterval !== null}
      class="w-full h-2 bg-[#2F4553] rounded-lg appearance-none cursor-pointer accent-[#CAFF33] disabled:opacity-50 disabled:cursor-not-allowed"
    />
  </div>

  {#if betMode === BetMode.AUTO}
    <div class="order-4 lg:order-none">
      <div class="flex items-center gap-1">
        <label for="autoBetInput" class="text-sm font-medium text-slate-300">Number of Bets</label>
        <Popover.Root>
          <Popover.Trigger class="p-1">
            <Question class="text-slate-300" weight="bold" />
          </Popover.Trigger>
          <Popover.Content
            class="z-30 max-w-lg rounded-md bg-white p-3 text-sm font-medium text-gray-950 drop-shadow-xl"
          >
            <p>Enter '0' for unlimited bets.</p>
            <Popover.Arrow />
          </Popover.Content>
        </Popover.Root>
      </div>
      <div class="relative">
        <input
          id="autoBetInput"
          value={autoBetInterval === null ? autoBetInput : autoBetsLeft ?? 0}
          disabled={autoBetInterval !== null}
          onfocusout={handleAutoBetInputFocusOut}
          type="number"
          min="0"
          inputmode="numeric"
          class={twMerge(
            'w-full rounded-md border-2 border-slate-600 bg-slate-900 py-2 pr-8 pl-3 text-sm text-white transition-colors hover:cursor-pointer hover:not-disabled:border-slate-500 focus:border-slate-500 focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
            isAutoBetInputNegative && 'border-red-500 hover:border-red-400 focus:border-red-400',
          )}
        />
        {#if autoBetInput === 0}
          <Infinity class="absolute top-3 right-3 size-4 text-slate-400" weight="bold" />
        {/if}
      </div>
      {#if isAutoBetInputNegative}
        <p class="text-xs leading-5 text-red-400">This must be greater than or equal to 0.</p>
      {/if}
    </div>
  {/if}

  <div class="mt-0 lg:mt-auto pt-5 order-1 lg:order-last">
    <button
      data-play-btn
      onclick={handleBetClick}
      disabled={isDropBallDisabled}
      class={twMerge(
        'w-full touch-manipulation rounded-xl py-3 font-bold text-slate-900 transition-colors disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed',
        autoBetInterval === null && 'bg-[#CAFF33] hover:bg-[#b0e02b] active:bg-[#a0d020]',
        autoBetInterval !== null && 'bg-yellow-400 hover:bg-yellow-300 active:bg-yellow-500',
      )}
    >
      {#if betMode === BetMode.MANUAL}
        PLAY
      {:else if autoBetInterval === null}
        START
      {:else}
        STOP
      {/if}
    </button>
  </div>
  <div class="flex items-center justify-center gap-8 border-t border-slate-700 mt-5 pt-4 order-7 lg:order-last">
      <Tooltip.Provider delayDuration={0} disableCloseOnTriggerClick>
        <Tooltip.Root>
          <Tooltip.Trigger
            onclick={() => ($isGameSettingsOpen = !$isGameSettingsOpen)}
            class={twMerge(
              'rounded-full p-2 text-slate-400 transition hover:text-slate-200 active:text-slate-100',
              $isGameSettingsOpen && 'text-slate-100',
            )}
          >
            <GearSix class="size-6" weight="fill" />
          </Tooltip.Trigger>
          <Tooltip.Content
            forceMount
            sideOffset={4}
            class="z-30 max-w-lg rounded-md bg-white p-3 text-sm font-medium text-gray-950 drop-shadow-xl"
          >
            {#snippet child({ wrapperProps, props, open })}
              {#if open}
                <div {...wrapperProps}>
                  <div {...props} transition:flyAndScale>
                    <Tooltip.Arrow class="text-white" />
                    <p>{$isGameSettingsOpen ? 'Close' : 'Open'} Game Settings</p>
                  </div>
                </div>
              {/if}
            {/snippet}
          </Tooltip.Content>
        </Tooltip.Root>

        <Tooltip.Root>
          <Tooltip.Trigger
            onclick={() => ($isKeyboardShortcutsOpen = !$isKeyboardShortcutsOpen)}
            class={twMerge(
              'rounded-full p-2 text-slate-400 transition hover:text-slate-200 active:text-slate-100',
              $isKeyboardShortcutsOpen && 'text-slate-100',
            )}
          >
            <svg class="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </Tooltip.Trigger>
          <Tooltip.Content
            forceMount
            sideOffset={4}
            class="z-30 max-w-lg rounded-md bg-white p-3 text-sm font-medium text-gray-950 drop-shadow-xl"
          >
            {#snippet child({ wrapperProps, props, open })}
              {#if open}
                <div {...wrapperProps}>
                  <div {...props} transition:flyAndScale>
                    <Tooltip.Arrow class="text-white" />
                    <p>{$isKeyboardShortcutsOpen ? 'Close' : 'Open'} Keyboard Shortcuts</p>
                  </div>
                </div>
              {/if}
            {/snippet}
          </Tooltip.Content>
        </Tooltip.Root>

        <Tooltip.Root>
          <Tooltip.Trigger
            onclick={() => ($isLiveStatsOpen = !$isLiveStatsOpen)}
            class={twMerge(
              'rounded-full p-2 text-slate-400 transition hover:text-slate-200 active:text-slate-100',
              $isLiveStatsOpen && 'text-slate-100',
            )}
          >
            <ChartLine class="size-6" weight="bold" />
          </Tooltip.Trigger>
          <Tooltip.Content
            forceMount
            sideOffset={4}
            class="z-30 max-w-lg rounded-md bg-white p-3 text-sm font-medium text-gray-950 drop-shadow-xl"
          >
            {#snippet child({ wrapperProps, props, open })}
              {#if open}
                <div {...wrapperProps}>
                  <div {...props} transition:flyAndScale>
                    <Tooltip.Arrow class="text-white" />
                    <p>{$isLiveStatsOpen ? 'Close' : 'Open'} Live Stats</p>
                  </div>
                </div>
              {/if}
            {/snippet}
          </Tooltip.Content>
        </Tooltip.Root>
      </Tooltip.Provider>
    </div>

</div>
