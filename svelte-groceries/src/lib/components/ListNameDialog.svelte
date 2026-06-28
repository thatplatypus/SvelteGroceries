<script lang="ts">
	import {
		Dialog,
		DialogContent,
		DialogFooter,
		DialogHeader,
		DialogTitle
	} from '$lib/components/ui/dialog/';
	import { Button } from '$lib/components/ui/button/';
	import { Input } from '$lib/components/ui/input/';

	interface Props {
		open: boolean;
		title: string;
		confirmLabel: string;
		initialName?: string;
		onConfirm: (name: string) => void;
	}

	let { open = $bindable(), title, confirmLabel, initialName = '', onConfirm }: Props = $props();

	let name = $state(initialName);
	let trimmed = $derived(name.trim());

	$effect(() => {
		if (open) name = initialName;
	});

	const submit = () => {
		if (!trimmed) return;
		onConfirm(trimmed);
		open = false;
	};
</script>

<Dialog bind:open>
	<DialogContent class="sm:max-w-sm">
		<DialogHeader>
			<DialogTitle>{title}</DialogTitle>
		</DialogHeader>
		<Input
			bind:value={name}
			placeholder="List name"
			onkeydown={(e) => {
				if (e.key === 'Enter') submit();
			}}
		/>
		<DialogFooter>
			<Button variant="outline" onclick={() => (open = false)}>Cancel</Button>
			<Button onclick={submit} disabled={!trimmed}>{confirmLabel}</Button>
		</DialogFooter>
	</DialogContent>
</Dialog>
