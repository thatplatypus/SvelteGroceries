<script lang="ts">
	import { groceryLists } from '../../stores/groceryList.svelte';
	import { longpress } from '$lib/actions/longpress';
	import ListNameDialog from './ListNameDialog.svelte';
	import ListActionSheet from './ListActionSheet.svelte';
	import {
		AlertDialog,
		AlertDialogAction,
		AlertDialogCancel,
		AlertDialogContent,
		AlertDialogDescription,
		AlertDialogFooter,
		AlertDialogHeader,
		AlertDialogTitle
	} from '$lib/components/ui/alert-dialog/';
	import { Button } from '$lib/components/ui/button/';
	import { PlusIcon } from '@lucide/svelte';
	import type { GroceryList } from '../../stores/groceryListOps';

	let sheetOpen = $state(false);
	let newDialogOpen = $state(false);
	let renameDialogOpen = $state(false);
	let deleteConfirmOpen = $state(false);
	let clearConfirmOpen = $state(false);
	let targetList: GroceryList | null = $state(null);

	const openSheet = (list: GroceryList) => {
		targetList = list;
		sheetOpen = true;
	};

	const renameTarget = (name: string) => {
		if (targetList) groceryLists.renameList(targetList.id, name);
	};

	const confirmDelete = () => {
		if (targetList) groceryLists.deleteList(targetList.id);
		deleteConfirmOpen = false;
	};

	const confirmClear = () => {
		if (targetList) groceryLists.clearList(targetList.id);
		clearConfirmOpen = false;
	};
</script>

<div class="flex flex-row gap-2 overflow-x-auto pb-2 -mx-2 px-2">
	{#each groceryLists.lists as list (list.id)}
		<button
			type="button"
			use:longpress={() => openSheet(list)}
			onclick={() => groceryLists.setActive(list.id)}
			class="whitespace-nowrap rounded-full px-3 py-1 text-sm transition-colors {list.id ===
			groceryLists.activeListId
				? 'bg-cyan-700 text-white'
				: 'bg-muted text-muted-foreground'}"
		>
			{list.name}
		</button>
	{/each}
	<Button
		variant="ghost"
		size="icon"
		class="rounded-full size-7 shrink-0 text-cyan-600"
		onclick={() => (newDialogOpen = true)}
	>
		<PlusIcon class="h-4 w-4" />
	</Button>
</div>

<ListNameDialog
	bind:open={newDialogOpen}
	title="New list"
	confirmLabel="Create"
	onConfirm={(name) => groceryLists.createList(name)}
/>

<ListNameDialog
	bind:open={renameDialogOpen}
	title="Rename list"
	confirmLabel="Save"
	initialName={targetList?.name ?? ''}
	onConfirm={renameTarget}
/>

<ListActionSheet
	bind:open={sheetOpen}
	listName={targetList?.name ?? ''}
	onRename={() => (renameDialogOpen = true)}
	onDuplicate={() => {
		if (targetList) groceryLists.duplicateList(targetList.id);
	}}
	onClear={() => (clearConfirmOpen = true)}
	onDelete={() => (deleteConfirmOpen = true)}
/>

<AlertDialog bind:open={deleteConfirmOpen}>
	<AlertDialogContent>
		<AlertDialogHeader>
			<AlertDialogTitle>Delete list</AlertDialogTitle>
			<AlertDialogDescription>
				Delete "{targetList?.name}" and all of its items? This cannot be undone.
			</AlertDialogDescription>
		</AlertDialogHeader>
		<AlertDialogFooter>
			<AlertDialogCancel>Cancel</AlertDialogCancel>
			<AlertDialogAction onclick={confirmDelete}>Delete</AlertDialogAction>
		</AlertDialogFooter>
	</AlertDialogContent>
</AlertDialog>

<AlertDialog bind:open={clearConfirmOpen}>
	<AlertDialogContent>
		<AlertDialogHeader>
			<AlertDialogTitle>Clear all items</AlertDialogTitle>
			<AlertDialogDescription>
				Remove every item from "{targetList?.name}"? The list itself stays.
			</AlertDialogDescription>
		</AlertDialogHeader>
		<AlertDialogFooter>
			<AlertDialogCancel>Cancel</AlertDialogCancel>
			<AlertDialogAction onclick={confirmClear}>Clear</AlertDialogAction>
		</AlertDialogFooter>
	</AlertDialogContent>
</AlertDialog>
