import { browser } from '$app/environment';
import type { Ingredient } from './ingredient';
import {
	chooseInitialState,
	addItemTo,
	addCustomItemTo,
	updateQuantityIn,
	setQuantityIn,
	removeItemFrom,
	addListTo,
	renameListIn,
	clearListIn,
	setActiveIn,
	deleteListFrom,
	type GroceryList,
	type GroceryListsState
} from './groceryListOps';

const STORAGE_KEY = 'groceryLists';
const LEGACY_KEY = 'ingredientList';

function makeList(name: string, items: Ingredient[] = []): GroceryList {
	return {
		id: crypto.randomUUID(),
		name: name.trim() || 'Untitled list',
		items,
		createdAt: Date.now()
	};
}

function loadInitialState(): GroceryListsState {
	if (!browser) return chooseInitialState(null, null, makeList);

	let parsed: GroceryListsState | null = null;
	const rawState = localStorage.getItem(STORAGE_KEY);
	if (rawState) {
		try {
			parsed = JSON.parse(rawState) as GroceryListsState;
		} catch {
			parsed = null;
		}
	}

	let legacy: Ingredient[] | null = null;
	const rawLegacy = localStorage.getItem(LEGACY_KEY);
	if (rawLegacy) {
		try {
			legacy = JSON.parse(rawLegacy) as Ingredient[];
		} catch {
			legacy = null;
		}
	}

	return chooseInitialState(parsed, legacy, makeList);
}

class GroceryListsStore {
	private state = $state<GroceryListsState>(loadInitialState());
	private _initialized = false;

	initialize() {
		if (this._initialized) return;
		this._initialized = true;
		this.persist();
	}

	private persist() {
		if (browser && this._initialized) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
		}
	}

	private apply(next: GroceryListsState) {
		this.state = next;
		this.persist();
	}

	get lists(): GroceryList[] {
		return [...this.state.lists].sort((a, b) => a.createdAt - b.createdAt);
	}

	get activeListId(): string {
		return this.state.activeListId;
	}

	get activeList(): GroceryList {
		return (
			this.state.lists.find((list) => list.id === this.state.activeListId) ?? this.state.lists[0]
		);
	}

	setActive(id: string) {
		this.apply(setActiveIn(this.state, id));
	}

	createList(name: string): GroceryList {
		const list = makeList(name);
		this.apply(addListTo(this.state, list));
		return list;
	}

	renameList(id: string, name: string) {
		this.apply(renameListIn(this.state, id, name));
	}

	duplicateList(id: string) {
		const source = this.state.lists.find((list) => list.id === id);
		if (!source) return;
		const copy = makeList(`${source.name} copy`, structuredClone(source.items));
		this.apply(addListTo(this.state, copy));
	}

	clearList(id: string) {
		this.apply(clearListIn(this.state, id));
	}

	deleteList(id: string) {
		this.apply(deleteListFrom(this.state, id, () => makeList('My list')));
	}

	addItem(ingredient: Ingredient) {
		this.apply(addItemTo(this.state, ingredient, 1));
	}

	addMealIngredients(ingredients: Ingredient[]) {
		let next = this.state;
		for (const ingredient of ingredients) {
			next = addItemTo(next, ingredient, ingredient.quantity);
		}
		this.apply(next);
	}

	addCustomItem(name: string) {
		this.apply(addCustomItemTo(this.state, name));
	}

	updateQuantity(id: number, delta: number) {
		this.apply(updateQuantityIn(this.state, id, delta));
	}

	setQuantity(id: number, quantity: number) {
		this.apply(setQuantityIn(this.state, id, quantity));
	}

	removeItem(id: number) {
		this.apply(removeItemFrom(this.state, id));
	}
}

export const groceryLists = new GroceryListsStore();
