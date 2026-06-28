import type { Ingredient } from './ingredient';

export interface GroceryList {
	id: string;
	name: string;
	items: Ingredient[];
	createdAt: number;
}

export interface GroceryListsState {
	lists: GroceryList[];
	activeListId: string;
}

export type ListFactory = (name: string, items?: Ingredient[]) => GroceryList;

function isValidState(state: GroceryListsState | null): state is GroceryListsState {
	return (
		!!state &&
		Array.isArray(state.lists) &&
		state.lists.length > 0 &&
		state.lists.some((list) => list.id === state.activeListId)
	);
}

export function chooseInitialState(
	parsed: GroceryListsState | null,
	legacyItems: Ingredient[] | null,
	makeList: ListFactory
): GroceryListsState {
	if (isValidState(parsed)) return parsed;

	const list =
		legacyItems && legacyItems.length > 0
			? makeList('My list', legacyItems)
			: makeList('My list');

	return { lists: [list], activeListId: list.id };
}

function mapActiveItems(
	state: GroceryListsState,
	fn: (items: Ingredient[]) => Ingredient[]
): GroceryListsState {
	return {
		...state,
		lists: state.lists.map((list) =>
			list.id === state.activeListId ? { ...list, items: fn(list.items) } : list
		)
	};
}

export function addItemTo(
	state: GroceryListsState,
	ingredient: Ingredient,
	amount = 1
): GroceryListsState {
	return mapActiveItems(state, (items) => {
		const existing = items.find((i) => i.id === ingredient.id);
		if (existing) {
			return items.map((i) =>
				i.id === ingredient.id ? { ...i, quantity: i.quantity + amount } : i
			);
		}
		return [...items, { ...ingredient, quantity: amount }];
	});
}

export function addCustomItemTo(state: GroceryListsState, name: string): GroceryListsState {
	const trimmed = name.trim();
	if (!trimmed) return state;
	return mapActiveItems(state, (items) => {
		const nextId = items.length ? Math.max(...items.map((i) => i.id)) + 1 : 1;
		const newItem: Ingredient = { id: nextId, name: trimmed, quantity: 1 };
		return [...items, newItem];
	});
}

export function updateQuantityIn(
	state: GroceryListsState,
	id: number,
	delta: number
): GroceryListsState {
	return mapActiveItems(state, (items) =>
		items.map((i) => (i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i))
	);
}

export function setQuantityIn(
	state: GroceryListsState,
	id: number,
	quantity: number
): GroceryListsState {
	return mapActiveItems(state, (items) =>
		items.map((i) => (i.id === id ? { ...i, quantity: Math.max(0, quantity) } : i))
	);
}

export function removeItemFrom(state: GroceryListsState, id: number): GroceryListsState {
	return mapActiveItems(state, (items) => items.filter((i) => i.id !== id));
}

export function addListTo(state: GroceryListsState, list: GroceryList): GroceryListsState {
	return { lists: [...state.lists, list], activeListId: list.id };
}

export function renameListIn(
	state: GroceryListsState,
	listId: string,
	name: string
): GroceryListsState {
	const trimmed = name.trim();
	if (!trimmed) return state;
	return {
		...state,
		lists: state.lists.map((list) => (list.id === listId ? { ...list, name: trimmed } : list))
	};
}

export function clearListIn(state: GroceryListsState, listId: string): GroceryListsState {
	return {
		...state,
		lists: state.lists.map((list) => (list.id === listId ? { ...list, items: [] } : list))
	};
}

export function setActiveIn(state: GroceryListsState, listId: string): GroceryListsState {
	if (!state.lists.some((list) => list.id === listId)) return state;
	return { ...state, activeListId: listId };
}

export function deleteListFrom(
	state: GroceryListsState,
	listId: string,
	makeFallback: () => GroceryList
): GroceryListsState {
	const index = state.lists.findIndex((list) => list.id === listId);
	const remaining = state.lists.filter((list) => list.id !== listId);

	if (remaining.length === 0) {
		const fallback = makeFallback();
		return { lists: [fallback], activeListId: fallback.id };
	}

	if (state.activeListId !== listId) {
		return { ...state, lists: remaining };
	}

	const neighbor = remaining[Math.min(index, remaining.length - 1)];
	return { lists: remaining, activeListId: neighbor.id };
}
