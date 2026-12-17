<div class="backdrop" aria-hidden="true">
  <!-- Smiling Cartoon Sun -->
  <svg class="sun" viewBox="0 0 140 140">
    <g class="sun-rays" transform-origin="70 70">
      {#each [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as angle}
        <rect
          x="65"
          y="6"
          width="10"
          height="22"
          rx="5"
          fill="#FFD166"
          transform={`rotate(${angle} 70 70)`}
        />
      {/each}
    </g>
    <circle cx="70" cy="70" r="36" fill="#FFE066" stroke="#FFB703" stroke-width="4" />
    <circle cx="58" cy="64" r="4" fill="#5A3800" />
    <circle cx="82" cy="64" r="4" fill="#5A3800" />
    <circle cx="52" cy="73" r="5" fill="#FF9E9E" opacity="0.7" />
    <circle cx="88" cy="73" r="5" fill="#FF9E9E" opacity="0.7" />
    <path d="M58 76 Q70 88 82 76" fill="none" stroke="#5A3800" stroke-width="3.5" stroke-linecap="round" />
  </svg>

  <!-- Fluffy Clouds -->
  <svg class="cloud cloud-1" viewBox="0 0 180 80">
    <path
      d="M35 64 H145 C160 64 170 54 170 42 C170 30 160 22 148 22 C144 10 130 4 116 8 C108 1 92 2 84 12 C72 6 54 12 49 26 C35 26 24 36 24 48 C24 58 29 64 35 64 Z"
      fill="rgba(255,255,255,0.9)"
    />
  </svg>

  <svg class="cloud cloud-2" viewBox="0 0 160 72">
    <path
      d="M28 58 H130 C144 58 152 48 152 38 C152 28 143 20 132 20 C128 10 116 4 104 9 C94 3 78 6 72 16 C60 12 44 18 40 30 C28 31 20 39 20 48 C20 54 24 58 28 58 Z"
      fill="rgba(255,255,255,0.82)"
    />
  </svg>

  <!-- Twinkling Sparkles (from logo.webp) -->
  <svg class="sparkle sparkle-1" viewBox="0 0 40 40">
    <path d="M20 4 L23 17 L36 20 L23 23 L20 36 L17 23 L4 20 L17 17 Z" fill="#F6D04D" opacity="0.85" />
  </svg>
  <svg class="sparkle sparkle-2" viewBox="0 0 40 40">
    <path d="M20 6 L22.5 17.5 L34 20 L22.5 22.5 L20 34 L17.5 22.5 L6 20 L17.5 17.5 Z" fill="#FFFFFF" opacity="0.85" />
  </svg>

  <!-- Rolling Pastel Sky & Mint Hills -->
  <svg class="hills" viewBox="0 0 1440 240" preserveAspectRatio="none">
    <path d="M0 150 Q260 60 560 140 T1120 120 T1440 145 L1440 240 L0 240 Z" fill="#9AE6B4" opacity="0.8" />
    <path d="M0 175 Q340 105 720 175 T1440 160 L1440 240 L0 240 Z" fill="#68D391" opacity="0.88" />
    <path d="M0 205 Q420 160 900 205 T1440 190 L1440 240 L0 240 Z" fill="#6EB8F0" opacity="0.35" />
  </svg>

  <!-- Left & Right Swaying Palm Fronds -->
  <svg class="palm palm-left" viewBox="0 0 180 220">
    <path d="M18 220 Q28 130 56 72" fill="none" stroke="#8D5524" stroke-width="16" stroke-linecap="round" />
    <path d="M56 72 Q10 42 4 84 Q34 86 56 72 Z" fill="#38B000" />
    <path d="M56 72 Q26 16 74 14 Q74 48 56 72 Z" fill="#55A630" />
    <path d="M56 72 Q112 18 142 56 Q96 76 56 72 Z" fill="#70E000" />
    <path d="M56 72 Q122 72 134 114 Q86 102 56 72 Z" fill="#38B000" />
  </svg>

  <svg class="palm palm-right" viewBox="0 0 180 220">
    <path d="M162 220 Q152 130 124 72" fill="none" stroke="#8D5524" stroke-width="16" stroke-linecap="round" />
    <path d="M124 72 Q170 42 176 84 Q146 86 124 72 Z" fill="#38B000" />
    <path d="M124 72 Q154 16 106 14 Q106 48 124 72 Z" fill="#55A630" />
    <path d="M124 72 Q68 18 38 56 Q84 76 124 72 Z" fill="#70E000" />
    <path d="M124 72 Q58 72 46 114 Q94 102 124 72 Z" fill="#38B000" />
  </svg>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 0;
  }

  .sun {
    position: absolute;
    top: 14px;
    right: 34px;
    width: 112px;
    height: 112px;
    opacity: 0.92;
  }

  .sun-rays {
    animation: sunSpin 26s linear infinite;
  }

  .cloud {
    position: absolute;
    animation: cloudDrift 18s ease-in-out infinite;
  }

  .cloud-1 {
    top: 34px;
    left: 11%;
    width: 160px;
  }

  .cloud-2 {
    top: 86px;
    right: 22%;
    width: 126px;
    animation-delay: -7s;
    animation-duration: 24s;
  }

  .hills {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 210px;
  }

  .palm {
    position: absolute;
    bottom: -10px;
    width: 155px;
    height: 190px;
    transform-origin: bottom center;
    animation: palmSway 6s ease-in-out infinite;
  }

  .palm-left {
    left: -18px;
  }

  .palm-right {
    right: -18px;
    animation-delay: -2.8s;
  }

  .sparkle {
    position: absolute;
    animation: floatSlow 4.5s ease-in-out infinite;
  }

  .sparkle-1 {
    top: 130px;
    left: 24%;
    width: 28px;
    height: 28px;
  }

  .sparkle-2 {
    top: 64px;
    right: 36%;
    width: 22px;
    height: 22px;
    animation-delay: -2.1s;
  }
</style>
