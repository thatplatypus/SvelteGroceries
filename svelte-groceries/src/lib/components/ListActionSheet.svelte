<script lang="ts">
	import { Dialog, DialogContent, DialogHeader, DialogTitle } from '$lib/components/ui/dialog/';
	import { Button } from '$lib/components/ui/button/';
	import { PencilIcon, CopyIcon, EraserIcon, TrashIcon } from '@lucide/svelte';

	interface Props {
		open: boolean;
		listName: string;
		onRename: () => void;
		onDuplicate: () => void;
		onClear: () => void;
		onDelete: () => void;
	}

	let { open = $bindable(), listName, onRename, onDuplicate, onClear, onDelete }: Props = $props();

	const run = (action: () => void) => {
		open = false;
		action();
	};
</script>

<Dialog bind:open>
	<DialogContent class="sm:max-w-sm">
		<DialogHeader>
			<DialogTitle class="truncate">{listName}</DialogTitle>
		</DialogHeader>
		<div class="flex flex-col gap-1">
			<Button variant="ghost" class="justify-start" onclick={() => run(onRename)}>
				<PencilIcon class="mr-2 h-4 w-4" /> Rename
			</Button>
			<Button variant="ghost" class="justify-start" onclick={() => run(onDuplicate)}>
				<CopyIcon class="mr-2 h-4 w-4" /> Duplicate
			</Button>
			<Button variant="ghost" class="justify-start" onclick={() => run(onClear)}>
				<EraserIcon class="mr-2 h-4 w-4" /> Clear all items
			</Button>
			<Button
				variant="ghost"
				class="justify-start text-red-500 hover:text-red-500"
				onclick={() => run(onDelete)}
			>
				<TrashIcon class="mr-2 h-4 w-4" /> Delete list
			</Button>
		</div>
	</DialogContent>
</Dialog>
