<script lang="ts">
  // The weather where the character is, after the zone's name and the coordinates: a small picture and its words.
  import { weatherText, type Weather } from '../../shared/weather'

  // night: a moon for a clear sky, by the game's hour.
  let { weather, night = false }: { weather: Weather; night?: boolean } = $props()
  const falls = $derived({ light: [12], medium: [8.5, 15.5], heavy: [7, 12, 17] }[weather.strength])
</script>

<span class="weather">
  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
    {#if weather.kind === 'clear'}
      {#if night}
        <path class="moon" d="M15 4a8 8 0 1 0 5 12A8.5 8.5 0 0 1 15 4z" />
      {:else}
        <circle class="sun" cx="12" cy="12" r="4.5" />
        <path class="rays" d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
      {/if}
    {:else if weather.kind === 'sandstorm'}
      <path class="sand" d="M3 7h12a2.5 2.5 0 1 0-2.5-2.5M2 12h17a2.5 2.5 0 1 1-2.5 2.5M4 17h8a2.2 2.2 0 1 1-2.2 2.2" />
    {:else}
      <path class="cloud" d="M7 15a4.5 4.5 0 0 1 .3-9A5.5 5.5 0 0 1 17.6 7 4 4 0 0 1 17 15z" />
      {#each weather.kind === 'other' ? [] : falls as x (x)}
        {#if weather.kind === 'rain'}<path class="drop" d="M{x + 0.8} 17.5l-1.6 4" />{:else}<circle class="flake" cx={x} cy="20" r="1.6" />{/if}
      {/each}
    {/if}
  </svg>
  {weatherText(weather)}
</span>

<style>
  .weather {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-left: 8px;
    white-space: nowrap;
  }
  svg {
    flex: none;
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
  }
  .sun,
  .moon {
    fill: #ffd27a;
  }
  .rays {
    stroke: #ffd27a;
  }
  .moon {
    fill: #cfdcf0;
  }
  .cloud {
    fill: #c9d1dc;
  }
  .drop {
    stroke: #6fc3ff;
  }
  .flake {
    fill: #ffffff;
  }
  .sand {
    stroke: #e3b36b;
  }
</style>
