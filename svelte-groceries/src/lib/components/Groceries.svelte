<script lang="ts">
	import { TypeAhead } from '$lib/components/ui/typeahead/';
	import type { Ingredient } from '../../stores/ingredient';
	import { ingredientStore } from '../../stores/ingredient';
	import { groceryLists } from '../../stores/groceryList.svelte';
	import IngredientListItem from './IngredientListItem.svelte';
	import ListChips from './ListChips.svelte';
	import { ShoppingCartIcon } from '@lucide/svelte';

	let selectedIngredient: Ingredient | null = $state(null);
	let searchValue = $state('');
	let availableIngredients: Ingredient[] = $state([]);

	$effect(() => {
		groceryLists.initialize();
		(async () => {
			try {
				availableIngredients = await $ingredientStore;
			} catch (error) {
				console.error('Groceries: Failed to load ingredients:', error);
				availableIngredients = [];
			}
		})();
	});

	const handleSelect = (event: any) => {
		groceryLists.addItem(event.detail.item);
		selectedIngredient = null;
		searchValue = '';
	};

	const addCustom = (name: string) => {
		groceryLists.addCustomItem(name);
		selectedIngredient = null;
		searchValue = '';
	};
</script>

<ListChips />

<div class="flex flex-row gap-2">
	<TypeAhead
		items={availableIngredients}
		bind:value={selectedIngredient}
		bind:searchValue
		placeholder="Search ingredients..."
		class="grow"
		getItemKey={(ingredient) => ingredient.id.toString()}
		getItemLabel={(ingredient) => ingredient.name}
		getItemDescription={(ingredient) => ingredient.category || ''}
		fuseOptions={{
			keys: ['name', 'category'],
			threshold: 0.3
		}}
		allowCustomValue={true}
		onCustomValue={addCustom}
		on:select={handleSelect}
	/>
</div>
{#each groceryLists.activeList.items as ingredient (ingredient.id)}
	<IngredientListItem
		{ingredient}
		onUpdateQuantity={(i, delta) => groceryLists.updateQuantity(i.id, delta)}
		onDelete={(i) => groceryLists.removeItem(i.id)}
		onQuantityChange={(i, quantity) => groceryLists.setQuantity(i.id, quantity)}
	/>
{/each}
{#if !groceryLists.activeList.items.length}
	<div class="flex items-center justify-center w-full h-[50vh] flex-col gap-4">
		<span class="w-[15%] h-[15%] text-cyan-700"><ShoppingCartIcon size="large" /></span>
		<span class="text-2xl">No items in this list!</span>
		<span class="text-muted-foreground">Add items by searching for ingredients</span>
	</div>
{/if}
