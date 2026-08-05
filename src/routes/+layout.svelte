<script lang="ts">
	import './layout.css';
	import '../styles/app.css';

	let { children } = $props();
</script>

<main class="app-container">{@render children()}</main>

<style>
	.app-container {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
</style>
