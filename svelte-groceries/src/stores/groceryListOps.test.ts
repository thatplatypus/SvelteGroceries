import { describe, it, expect, beforeEach } from 'vitest';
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

const item = (id: number, name: string, quantity = 1): Ingredient =>
	({ id, name, quantity }) as Ingredient;

let counter = 0;
const makeList = (name: string, items: Ingredient[] = []): GroceryList => {
	counter += 1;
	return { id: `id-${counter}`, name: name.trim() || 'Untitled list', items, createdAt: counter };
};

beforeEach(() => {
	counter = 0;
});

describe('chooseInitialState', () => {
	it('keeps a valid parsed state as-is', () => {
		const parsed: GroceryListsState = {
			lists: [{ id: 'a', name: 'A', items: [], createdAt: 1 }],
			activeListId: 'a'
		};
		expect(chooseInitialState(parsed, null, makeList)).toBe(parsed);
	});

	it('migrates legacy items into a single "My list" when no parsed state', () => {
		const legacy = [item(1, 'Milk', 2)];
		const result = chooseInitialState(null, legacy, makeList);
		expect(result.lists).toHaveLength(1);
		expect(result.lists[0].name).toBe('My list');
		expect(result.lists[0].items).toEqual(legacy);
		expect(result.activeListId).toBe(result.lists[0].id);
	});

	it('creates one empty "My list" when nothing exists', () => {
		const result = chooseInitialState(null, null, makeList);
		expect(result.lists).toHaveLength(1);
		expect(result.lists[0].name).toBe('My list');
		expect(result.lists[0].items).toEqual([]);
		expect(result.activeListId).toBe(result.lists[0].id);
	});

	it('treats an invalid parsed state (active id missing) as empty', () => {
		const broken = { lists: [], activeListId: 'gone' } as GroceryListsState;
		const result = chooseInitialState(broken, null, makeList);
		expect(result.lists).toHaveLength(1);
		expect(result.lists[0].name).toBe('My list');
	});
});

const stateWith = (items: Ingredient[]): GroceryListsState => ({
	lists: [{ id: 'a', name: 'A', items, createdAt: 1 }],
	activeListId: 'a'
});

const active = (state: GroceryListsState): Ingredient[] =>
	state.lists.find((l) => l.id === state.activeListId)!.items;

describe('item ops', () => {
	it('addItemTo appends a new item with amount default 1', () => {
		const result = addItemTo(stateWith([]), item(5, 'Eggs'));
		expect(active(result)).toEqual([{ id: 5, name: 'Eggs', quantity: 1 }]);
	});

	it('addItemTo increments quantity by amount when id exists', () => {
		const result = addItemTo(stateWith([item(5, 'Eggs', 2)]), item(5, 'Eggs'), 3);
		expect(active(result)[0].quantity).toBe(5);
	});

	it('addItemTo does not mutate the input state', () => {
		const start = stateWith([]);
		addItemTo(start, item(5, 'Eggs'));
		expect(active(start)).toEqual([]);
	});

	it('addCustomItemTo assigns max id + 1', () => {
		const result = addCustomItemTo(stateWith([item(2, 'A'), item(7, 'B')]), '  Bread ');
		expect(active(result)).toContainEqual({ id: 8, name: 'Bread', quantity: 1 });
	});

	it('addCustomItemTo assigns id 1 to the first custom item', () => {
		const result = addCustomItemTo(stateWith([]), 'Salt');
		expect(active(result)).toEqual([{ id: 1, name: 'Salt', quantity: 1 }]);
	});

	it('addCustomItemTo is a no-op for a blank name', () => {
		const start = stateWith([]);
		expect(addCustomItemTo(start, '   ')).toBe(start);
	});

	it('updateQuantityIn clamps at zero', () => {
		const result = updateQuantityIn(stateWith([item(5, 'Eggs', 1)]), 5, -3);
		expect(active(result)[0].quantity).toBe(0);
	});

	it('setQuantityIn clamps negatives to zero', () => {
		const result = setQuantityIn(stateWith([item(5, 'Eggs', 4)]), 5, -2);
		expect(active(result)[0].quantity).toBe(0);
	});

	it('removeItemFrom drops the matching item', () => {
		const result = removeItemFrom(stateWith([item(5, 'Eggs'), item(6, 'Ham')]), 5);
		expect(active(result).map((i) => i.id)).toEqual([6]);
	});
});

const list = (id: string, createdAt: number, items: Ingredient[] = []): GroceryList => ({
	id,
	name: id.toUpperCase(),
	items,
	createdAt
});

const threeLists = (): GroceryListsState => ({
	lists: [list('a', 1), list('b', 2), list('c', 3)],
	activeListId: 'b'
});

describe('list ops', () => {
	it('addListTo appends and activates the new list', () => {
		const added = list('d', 4);
		const result = addListTo(threeLists(), added);
		expect(result.lists.map((l) => l.id)).toEqual(['a', 'b', 'c', 'd']);
		expect(result.activeListId).toBe('d');
	});

	it('renameListIn trims and renames', () => {
		const result = renameListIn(threeLists(), 'a', '  Weekend  ');
		expect(result.lists.find((l) => l.id === 'a')!.name).toBe('Weekend');
	});

	it('renameListIn is a no-op for a blank name', () => {
		const start = threeLists();
		expect(renameListIn(start, 'a', '  ')).toBe(start);
	});

	it('clearListIn empties only the targeted list', () => {
		const start: GroceryListsState = {
			lists: [list('a', 1, [item(1, 'X')]), list('b', 2, [item(2, 'Y')])],
			activeListId: 'a'
		};
		const result = clearListIn(start, 'a');
		expect(result.lists.find((l) => l.id === 'a')!.items).toEqual([]);
		expect(result.lists.find((l) => l.id === 'b')!.items).toHaveLength(1);
	});

	it('setActiveIn switches active when id exists', () => {
		expect(setActiveIn(threeLists(), 'c').activeListId).toBe('c');
	});

	it('setActiveIn is a no-op for an unknown id', () => {
		const start = threeLists();
		expect(setActiveIn(start, 'zzz')).toBe(start);
	});

	it('deleteListFrom moves active to the neighbor at the same index', () => {
		const result = deleteListFrom(threeLists(), 'b', () => list('fallback', 99));
		expect(result.lists.map((l) => l.id)).toEqual(['a', 'c']);
		expect(result.activeListId).toBe('c');
	});

	it('deleteListFrom keeps active unchanged when deleting a non-active list', () => {
		const result = deleteListFrom(threeLists(), 'a', () => list('fallback', 99));
		expect(result.activeListId).toBe('b');
	});

	it('deleteListFrom clamps active to the last remaining list', () => {
		const start: GroceryListsState = {
			lists: [list('a', 1), list('b', 2)],
			activeListId: 'b'
		};
		const result = deleteListFrom(start, 'b', () => list('fallback', 99));
		expect(result.activeListId).toBe('a');
	});

	it('deleteListFrom recreates a fallback list when deleting the last one', () => {
		const start: GroceryListsState = { lists: [list('a', 1)], activeListId: 'a' };
		const result = deleteListFrom(start, 'a', () => list('fallback', 99));
		expect(result.lists.map((l) => l.id)).toEqual(['fallback']);
		expect(result.activeListId).toBe('fallback');
	});
});
