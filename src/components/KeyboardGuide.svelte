<script lang="ts">
  import { FINGER_COLORS, FINGER_NAMES, KEYBOARD_ROWS, getFingerForChar } from '../lib/keyboard';
  import { UI_TEXT } from '../lib/i18n';
  import type { FingerId, Language } from '../lib/types';

  interface Props {
    expectedChar: string | null;
    wrongKey: string | null;
    pressedKey: string | null;
    language: Language;
    /** Smaller keys and no hands, to leave room for a story scene. */
    compact?: boolean;
  }

  let { expectedChar, wrongKey, pressedKey, language, compact = false }: Props = $props();

  const targetLower = $derived(expectedChar ? expectedChar.toLowerCase() : null);
  const wrongLower = $derived(wrongKey ? wrongKey.toLowerCase() : null);
  const pressedLower = $derived(pressedKey ? pressedKey.toLowerCase() : null);
  const activeFinger = $derived<FingerId | null>(getFingerForChar(expectedChar));
  const fingerHint = $derived(activeFinger ? FINGER_NAMES[activeFinger][language] : '');
  const t = $derived(UI_TEXT[language]);

  function fingerFill(id: FingerId): string {
    return activeFinger === id ? FINGER_COLORS[id] : '#FBE3C6';
  }

  function fingerStroke(id: FingerId): string {
    return activeFinger === id ? '#273043' : '#D4A57A';
  }
</script>

<div class="keyboard-shell" class:compact>
  <div class="finger-banner">
    {#if activeFinger}
      <span class="dot" style={`background:${FINGER_COLORS[activeFinger]}`}></span>
      <span>{fingerHint}</span>
    {:else}
      <span>✨</span>
    {/if}
  </div>

  <div class="keys-board" role="presentation">
    {#each KEYBOARD_ROWS as row, rIdx}
      <div class={`key-row row-${rIdx}`}>
        {#each row as k}
          {@const isTarget = targetLower === k.key}
          {@const isWrong = wrongLower === k.key}
          {@const isPressed = pressedLower === k.key}
          <div
            class="key-cap"
            class:target={isTarget}
            class:wrong={isWrong}
            class:pressed={isPressed}
            class:space={k.key === ' '}
            style={`--finger-color: ${FINGER_COLORS[k.finger]}`}
          >
            <span>{k.key === ' ' ? t.spacebar : k.label}</span>
            {#if k.homeBump}
              <i class="bump"></i>
            {/if}
          </div>
        {/each}
      </div>
    {/each}
  </div>

  {#if !compact}
  <!-- Animated Cartoon Left & Right Hands -->
  <div class="hands-row" aria-hidden="true">
    <!-- Left Hand -->
    <svg class="hand-svg" viewBox="0 0 180 100">
      <rect x="44" y="48" width="84" height="44" rx="22" fill="#FBE3C6" stroke="#D4A57A" stroke-width="3" />
      <!-- Left Pinky -->
      <rect
        x="38"
        y="24"
        width="16"
        height="36"
        rx="8"
        fill={fingerFill('left-pinky')}
        stroke={fingerStroke('left-pinky')}
        stroke-width="3"
        class:finger-active={activeFinger === 'left-pinky'}
      />
      <!-- Left Ring -->
      <rect
        x="58"
        y="12"
        width="17"
        height="44"
        rx="8.5"
        fill={fingerFill('left-ring')}
        stroke={fingerStroke('left-ring')}
        stroke-width="3"
        class:finger-active={activeFinger === 'left-ring'}
      />
      <!-- Left Middle -->
      <rect
        x="79"
        y="7"
        width="18"
        height="48"
        rx="9"
        fill={fingerFill('left-middle')}
        stroke={fingerStroke('left-middle')}
        stroke-width="3"
        class:finger-active={activeFinger === 'left-middle'}
      />
      <!-- Left Index -->
      <rect
        x="101"
        y="14"
        width="18"
        height="43"
        rx="9"
        fill={fingerFill('left-index')}
        stroke={fingerStroke('left-index')}
        stroke-width="3"
        class:finger-active={activeFinger === 'left-index'}
      />
      <!-- Left Thumb -->
      <rect
        x="124"
        y="46"
        width="28"
        height="16"
        rx="8"
        transform="rotate(24 124 46)"
        fill={fingerFill('thumb')}
        stroke={fingerStroke('thumb')}
        stroke-width="3"
        class:finger-active={activeFinger === 'thumb'}
      />
    </svg>

    <!-- Right Hand -->
    <svg class="hand-svg" viewBox="0 0 180 100">
      <rect x="52" y="48" width="84" height="44" rx="22" fill="#FBE3C6" stroke="#D4A57A" stroke-width="3" />
      <!-- Right Thumb -->
      <rect
        x="28"
        y="57"
        width="28"
        height="16"
        rx="8"
        transform="rotate(-24 28 57)"
        fill={fingerFill('thumb')}
        stroke={fingerStroke('thumb')}
        stroke-width="3"
        class:finger-active={activeFinger === 'thumb'}
      />
      <!-- Right Index -->
      <rect
        x="61"
        y="14"
        width="18"
        height="43"
        rx="9"
        fill={fingerFill('right-index')}
        stroke={fingerStroke('right-index')}
        stroke-width="3"
        class:finger-active={activeFinger === 'right-index'}
      />
      <!-- Right Middle -->
      <rect
        x="83"
        y="7"
        width="18"
        height="48"
        rx="9"
        fill={fingerFill('right-middle')}
        stroke={fingerStroke('right-middle')}
        stroke-width="3"
        class:finger-active={activeFinger === 'right-middle'}
      />
      <!-- Right Ring -->
      <rect
        x="105"
        y="12"
        width="17"
        height="44"
        rx="8.5"
        fill={fingerFill('right-ring')}
        stroke={fingerStroke('right-ring')}
        stroke-width="3"
        class:finger-active={activeFinger === 'right-ring'}
      />
      <!-- Right Pinky -->
      <rect
        x="126"
        y="24"
        width="16"
        height="36"
        rx="8"
        fill={fingerFill('right-pinky')}
        stroke={fingerStroke('right-pinky')}
        stroke-width="3"
        class:finger-active={activeFinger === 'right-pinky'}
      />
    </svg>
  </div>
  {/if}
</div>

<style>
  .keyboard-shell {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    background: linear-gradient(180deg, #c9ecfc 0%, #a4ddf7 100%);
    border-radius: 28px;
    padding: 14px 20px 10px;
    box-shadow: 0 7px 0 #75b9da, var(--shadow-soft);
    border: 3px solid #eef9ff;
  }

  .finger-banner {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 800;
    color: var(--ink-soft);
    min-height: 22px;
  }

  .dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid var(--ink);
  }

  .keys-board {
    display: flex;
    flex-direction: column;
    gap: 7px;
    align-items: center;
  }

  .key-row {
    display: flex;
    gap: 7px;
    justify-content: center;
  }

  .row-1 {
    padding-left: 16px;
  }

  .row-2 {
    padding-left: 34px;
  }

  .key-cap {
    position: relative;
    width: 52px;
    height: 48px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 900;
    font-size: 19px;
    color: #273043;
    background: color-mix(in srgb, var(--finger-color) 42%, #ffffff);
    border: 2.5px solid color-mix(in srgb, var(--finger-color) 80%, #273043);
    box-shadow: 0 5px 0 rgba(30, 53, 77, 0.18), inset 0 2px 0 rgba(255, 255, 255, 0.65);
    transition: transform 0.12s ease, background 0.12s ease;
  }

  .key-cap.space {
    width: 280px;
    height: 42px;
    font-size: 15px;
    letter-spacing: 0.14em;
    background: linear-gradient(
      90deg,
      rgba(242, 102, 102, 0.35) 0%,
      rgba(246, 208, 77, 0.42) 26%,
      rgba(126, 208, 104, 0.38) 52%,
      rgba(110, 184, 240, 0.38) 76%,
      rgba(154, 122, 230, 0.38) 100%
    );
  }

  .key-cap.target {
    background: var(--finger-color);
    border-color: #273043;
    animation: keyPulse 1s ease-in-out infinite;
    z-index: 2;
  }

  .key-cap.pressed {
    transform: translateY(3px) scale(0.95);
    box-shadow: 0 1px 0 rgba(39, 48, 67, 0.2);
  }

  .key-cap.wrong {
    background: #ffcad4;
    border-color: #e63946;
    animation: keyWiggle 0.35s ease;
  }

  .bump {
    position: absolute;
    bottom: 5px;
    width: 14px;
    height: 3px;
    border-radius: 3px;
    background: rgba(39, 48, 67, 0.45);
  }

  .hands-row {
    display: flex;
    justify-content: center;
    gap: 54px;
    margin-top: -2px;
  }

  .hand-svg {
    width: 142px;
    height: 76px;
  }

  .finger-active {
    filter: drop-shadow(0 0 6px rgba(255, 202, 58, 0.9));
  }

  .compact {
    padding: 8px 16px 12px;
    flex-shrink: 0;
  }

  .compact .keys-board,
  .compact .key-row {
    gap: 5px;
  }

  .compact .key-cap {
    width: 48px;
    height: 36px;
    border-radius: 11px;
    font-size: 17px;
  }

  .compact .key-cap.space {
    width: 270px;
    height: 32px;
    font-size: 13px;
  }
</style>
