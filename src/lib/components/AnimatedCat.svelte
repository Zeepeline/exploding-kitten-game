<script lang="ts">
  import blackCatImg from '$lib/assets/black_cat_transparent.png';
  import { onMount, onDestroy } from 'svelte';

  let catContainer: HTMLDivElement;
  let rotateX = $state(0);
  let rotateY = $state(0);

  function handleMouseMove(e: MouseEvent) {
    if (!catContainer) return;
    const rect = catContainer.getBoundingClientRect();
    // Use the middle of the cat image as the pivot point
    const catCenterX = rect.left + rect.width / 2;
    const catCenterY = rect.top + rect.height / 2;
    
    // Calculate how far the mouse is from the cat's center
    const deltaX = (e.clientX - catCenterX) / (window.innerWidth / 2);
    const deltaY = (e.clientY - catCenterY) / (window.innerHeight / 2);

    // Turn head/body towards cursor (max 20 degrees horizontal, 10 degrees vertical)
    rotateY = deltaX * 20; 
    rotateX = -(deltaY * 10); 
  }

  onMount(() => {
    window.addEventListener('mousemove', handleMouseMove);
  });

  onDestroy(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('mousemove', handleMouseMove);
    }
  });
</script>

<div class="perspective-container" style="perspective: 1000px;">
  <div 
    class="cat-container" 
    bind:this={catContainer}
    style="transform: rotateX({rotateX}deg) rotateY({rotateY}deg);"
  >
    <img 
      src={blackCatImg} 
      alt="Black Cat on Red Cushion" 
      class="animated-cat" 
    />
  </div>
</div>

<style>
  .perspective-container {
    width: 100%;
    height: auto;
    /* Add the float animation here so it doesn't conflict with rotate transform */
    animation: float 4s ease-in-out infinite;
  }

  .cat-container {
    width: 100%;
    height: auto;
    display: flex;
    justify-content: center;
    align-items: flex-end;
    /* Smooth out the tracking movement slightly */
    transition: transform 0.1s ease-out;
    transform-style: preserve-3d;
  }

  .animated-cat {
    width: 100%;
    height: auto;
    object-fit: contain;
    /* Add a breathing/squish animation to the image */
    transform-origin: bottom center;
    animation: breathe 3s ease-in-out infinite;
    /* Optional: drop shadow for depth */
    filter: drop-shadow(-10px 20px 15px rgba(0, 0, 0, 0.4));
  }

  /* Make it float up and down */
  @keyframes float {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-15px);
    }
  }

  /* Make it breathe (squish slightly) */
  @keyframes breathe {
    0%, 100% {
      transform: scaleY(1) scaleX(1);
    }
    50% {
      transform: scaleY(0.96) scaleX(1.02);
    }
  }
</style>
