<script lang="ts">
  import type { Snippet } from 'svelte';
  
  let {
    variant = 'blue',
    size = 'md',
    fullWidth = true,
    class: customClass = '',
    disabled = false,
    onclick,
    children
  }: {
    variant?: 'red' | 'blue' | 'yellow' | 'green' | 'white' | 'dark' | 'purple';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
    class?: string;
    disabled?: boolean;
    onclick?: (e: MouseEvent) => void;
    children: Snippet;
  } = $props();

  const variantClasses = {
    red: "bg-accent-red text-white",
    blue: "bg-accent-blue text-white",
    yellow: "bg-accent-yellow text-brand-dark",
    green: "bg-accent-green text-white",
    white: "bg-white text-brand-dark",
    dark: "bg-brand-dark text-white",
    purple: "bg-brand-purple text-white"
  };

  const sizeClasses = {
    sm: "p-2 md:p-3 text-sm md:text-base",
    md: "p-3 md:p-4 text-lg md:text-xl",
    lg: "p-4 md:p-5 text-xl md:text-2xl tracking-wide"
  };
</script>

<button 
  class="
    {variantClasses[variant]} 
    {sizeClasses[size]} 
    {fullWidth ? 'w-full' : 'sm:w-auto w-full'} 
    font-extrabold border-chunky rounded-xl cursor-pointer 
    shadow-[4px_4px_0px_var(--color-brand-dark)] 
    hover:-translate-y-1 hover:shadow-[6px_6px_0px_var(--color-brand-dark)] 
    active:translate-y-1 active:shadow-none transition-all uppercase
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none
    {customClass}
  "
  {disabled}
  {onclick}
>
  {@render children()}
</button>
