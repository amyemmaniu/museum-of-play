/* Filters and searches a grid of cards on the page.
 Each card carries data attributes (set in the page):
   data-title, data-keywords      text the search box looks through
   data-category                  one value, e.g. "Exhibit"
   data-age-groups                values joined with "|", e.g. "18 – 24|25+"
   data-start, data-end, data-permanent   dates (YYYY-MM-DD) used for the Time filter
	Rules: inside one filter, no boxes checked means "don't filter"; checked boxes match ANY of them.
	Different filters (and the search box) must ALL match. */

type Group = { label: string; values: (card: HTMLElement) => string[] };

// "Current", "Upcoming" or "Past" for a card, compared with today (UTC, like the dates themselves)
function timeStatus(card: HTMLElement): string {
	if (card.dataset.permanent === 'true') return 'Current';
	const today = new Date().toISOString().slice(0, 10);
	const start = card.dataset.start ?? '';
	const end = card.dataset.end || start; // a single-day item ends the day it starts
	if (today < start) return 'Upcoming';
	if (today > end) return 'Past';
	return 'Current';
}

// The filter dropdown's label decides which card data it looks at
const groups: Group[] = [
	{ label: 'Category', values: (card) => [card.dataset.category ?? ''] },
	{ label: 'Type', values: (card) => [card.dataset.category ?? ''] },
	{ label: 'Age Group', values: (card) => (card.dataset.ageGroups ?? '').split('|') },
	{ label: 'Time', values: (card) => [timeStatus(card)] },
];

export function setupCardFilter(cardsSelector: string, searchSelector: string) {
	const container = document.querySelector<HTMLElement>(cardsSelector);
	const search = document.querySelector<HTMLInputElement>(searchSelector);
	if (!container || !search) return;

	const cards = Array.from(container.children) as HTMLElement[];
	const noResults = document.querySelector<HTMLElement>('.no-results');

	/* Each dropdown on the page, paired with the card data it filters on, and its options: the checkbox, the label
	(without the "(n)" count) and the element showing the count, if the option has one */
	const filters = Array.from(document.querySelectorAll<HTMLElement>('.filter')).flatMap((filter) => {
		const label = filter.querySelector('.filter-button')?.textContent?.trim();
		const group = groups.find((g) => g.label === label);
		if (!group) {
			return [];
		}
		const options = Array.from(filter.querySelectorAll<HTMLElement>('.checkbox-label')).map((row) => ({
			box: row.querySelector<HTMLInputElement>('input')!,
			name: row.querySelector('span')?.textContent?.trim() ?? '',
			count: row.querySelector<HTMLElement>('.item-count'),
		}));
		return [{ filter, group, options }];
	});

	function apply() {
		const query = search!.value.trim().toLowerCase();

		// For each dropdown: the labels of the checked boxes
		const checkedByFilter = filters.map(({ group, options }) => ({
			group,
			options,
			checked: options.filter((option) => option.box.checked).map((option) => option.name),
		}));

		const haystackOf = (card: HTMLElement) => `${card.dataset.title ?? ''} ${card.dataset.keywords ?? ''}`.toLowerCase();
		// All the dropdowns at once, except (optionally) one, which that dropdown's own counts leave out
		const matchesFilters = (card: HTMLElement, skip?: (typeof checkedByFilter)[number]) =>
			checkedByFilter.every((entry) =>
				entry === skip || entry.checked.length === 0 || entry.group.values(card).some((value) => entry.checked.includes(value)),
			);

		let visible = 0;
		for (const card of cards) {
			card.hidden = !(haystackOf(card).includes(query) && matchesFilters(card));
			if (!card.hidden) visible++;
		}

		/* The count beside each option: the cards that match the search and every other dropdown and have this option's
		value, so it is how many cards would show if the option were checked */
		for (const entry of checkedByFilter) {
			const others = cards.filter((card) => haystackOf(card).includes(query) && matchesFilters(card, entry));
			for (const option of entry.options) {
				const count = others.filter((card) => entry.group.values(card).includes(option.name)).length;
				if (option.count) {
					option.count.textContent = `(${count})`;
				}
				// An option no card matches is left out of the list, unless it is checked (the user must still be able to uncheck it)
				const row = option.box.closest<HTMLElement>('.dropdown-item');
				if (row) {
					row.hidden = count === 0 && !option.box.checked;
				}
			}
		}

		if (noResults) noResults.hidden = visible > 0;
	}

	search.addEventListener('input', apply);
	filters.forEach(({ filter }) => filter.addEventListener('change', apply));
	apply();
}

/* Collections page: the search box, the toggles, the Category / Place of Origin / Creator filters and the Dates range
	all narrow the ItemCards. Every one of them must match. Inside one filter, no boxes checked means "don't filter" and
	checked boxes match ANY of them. The "(n)" beside each filter option shows how many cards would be shown if that option
	were checked (given everything else that's set), so the numbers change as the other controls do. */

// Which search criterion is selected (lowercase, so "Place of origin" and "Place of Origin" both work) -> which card data the search box looks at
const searchFields: Record<string, (card: HTMLElement) => string> = {
	'title': (card) => card.dataset.title ?? '',
	'place of origin': (card) => card.dataset.placeOfOrigin ?? '',
	'creator': (card) => card.dataset.creator ?? '',
	'accession number': (card) => card.dataset.accessionNumber ?? '',
};
/* "All fields" looks through every one of them. The list is taken before "all fields" is added to searchFields, so
it doesn't include itself (which would call itself forever) */
const singleFields = Object.values(searchFields);
searchFields['all fields'] = (card) => singleFields.map((field) => field(card)).join(' | ');

// The filter dropdown's label -> the card data it filters on
const collectionFacets = [
	{ label: 'Category', value: (card: HTMLElement) => card.dataset.category ?? '' },
	{ label: 'Place of Origin', value: (card: HTMLElement) => card.dataset.placeOfOrigin ?? '' },
	{ label: 'Creator', value: (card: HTMLElement) => card.dataset.creator ?? '' },
];

export function setupCollectionFilter() {
	const container = document.querySelector<HTMLElement>('.collections-cards');
	const search = document.querySelector<HTMLInputElement>('.collections-search');
	if (!container || !search) return;

	const cards = Array.from(container.children) as HTMLElement[];
	const heading = document.querySelector<HTMLElement>('.sidebar h2');
	const noResults = document.querySelector<HTMLElement>('.no-results');
	const toggle = (id: string) => document.querySelector<HTMLInputElement>(`#${id}`);
	const onDisplay = toggle('toggle-on-display');
	const byAppointment = toggle('toggle-by-appointment');
	const hasImage = toggle('toggle-has-image');
	const yearForm = document.querySelector<HTMLFormElement>('.sidebar .year-range');
	const fromYear = yearForm?.querySelector<HTMLInputElement>('[name="from-year"]');
	const toYear = yearForm?.querySelector<HTMLInputElement>('[name="to-year"]');
	// The years the Dates filter is using. They only change when the user presses the search icon, not as they type.
	let appliedFrom = fromYear?.value ?? '';
	let appliedTo = toYear?.value ?? '';

	/* Tells the selected-filter badges (SelectFilters) which years are applied: they are kept on the form, and a
	"years-applied" event says they changed */
	const publishYears = () => {
		if (!yearForm) return;
		yearForm.dataset.appliedFrom = appliedFrom;
		yearForm.dataset.appliedTo = appliedTo;
		yearForm.dispatchEvent(new CustomEvent('years-applied', { bubbles: true }));
	};

	// Each facet: its options (checkbox + the "(n)" element) and the card data it looks at
	const facets = collectionFacets.flatMap(({ label, value }) => {
		const filter = Array.from(document.querySelectorAll<HTMLElement>('.sidebar .filter'))
			.find((f) => f.querySelector('.filter-button')?.textContent?.trim() === label);
		if (!filter) return [];
		const options = Array.from(filter.querySelectorAll<HTMLElement>('.checkbox-label')).map((row) => ({
			box: row.querySelector<HTMLInputElement>('input')!,
			name: row.querySelector('span')?.textContent?.trim() ?? '',
			count: row.querySelector<HTMLElement>('.item-count'),
		}));
		return [{ filter, value, options }];
	});

	// The first 4-digit number in the card's date text, e.g. "1936" or "circa 1950" -> 1950
	const yearOf = (card: HTMLElement) => {
		const match = (card.dataset.date ?? '').match(/\d{4}/);
		return match ? Number(match[0]) : null;
	};

	type Facet = (typeof facets)[number];
	const checkedNames = (facet: Facet) => facet.options.filter((o) => o.box.checked).map((o) => o.name);

	const matchesSearch = (card: HTMLElement) => {
		const query = search.value.trim().toLowerCase();
		if (!query) return true;
		const criterion = (document.querySelector('.collections-search-criteria .dropdown-item.is-selected')?.textContent?.trim() ?? 'All fields').toLowerCase();
		const text = (searchFields[criterion] ?? searchFields['all fields'])(card).toLowerCase();
		return criterion === 'title' ? text.startsWith(query) : text.includes(query);
	};

	const matchesToggles = (card: HTMLElement) => {
		const status = card.dataset.status ?? '';
		// "On display" and "View by appointment" are alternatives: with both on, either one matches
		const statuses: string[] = [];
		if (onDisplay?.checked) statuses.push('On display');
		if (byAppointment?.checked) statuses.push('View by appointment');
		if (statuses.length > 0 && !statuses.includes(status)) return false;
		if (hasImage?.checked && !card.querySelector('img')) return false;
		return true;
	};

	const matchesYears = (card: HTMLElement) => {
		const from = appliedFrom === '' ? NaN : Number(appliedFrom);
		const to = appliedTo === '' ? NaN : Number(appliedTo);
		const min = Number(fromYear?.dataset.min), max = Number(toYear?.dataset.max);
		const narrowed = (!isNaN(from) && from > min) || (!isNaN(to) && to < max);
		if (!narrowed) return true; // the full range of the collection: don't filter
		const year = yearOf(card);
		if (year === null) return false;
		return (isNaN(from) || year >= from) && (isNaN(to) || year <= to);
	};

	// All the facets at once, except (optionally) one, which that facet's own counts leave out
	const matchesFacets = (card: HTMLElement, skip?: Facet) =>
		facets.every((facet) => {
			if (facet === skip) return true;
			const checked = checkedNames(facet);
			return checked.length === 0 || checked.includes(facet.value(card));
		});

	function apply() {
		let visible = 0;
		for (const card of cards) {
			card.hidden = !(matchesSearch(card) && matchesToggles(card) && matchesYears(card) && matchesFacets(card));
			if (!card.hidden) visible++;
		}

		// The count of each option: the cards matching everything else that have this option's value
		for (const facet of facets) {
			const others = cards.filter((card) => matchesSearch(card) && matchesToggles(card) && matchesYears(card) && matchesFacets(card, facet));
			for (const option of facet.options) {
				const count = others.filter((card) => facet.value(card) === option.name).length;
				if (option.count) {
					option.count.textContent = `(${count})`;
				}
				// An option no card matches is left out of the list, unless it is checked (the user must still be able to uncheck it)
				const row = option.box.closest<HTMLElement>('.dropdown-item');
				if (row) {
					row.hidden = count === 0 && !option.box.checked;
				}
			}
		}

		if (heading) heading.textContent = `${visible} ${visible === 1 ? 'object' : 'objects'}`;
		if (noResults) noResults.hidden = visible > 0;
	}

	search.addEventListener('input', apply);
	// toggles and checkboxes apply right away; the year boxes don't (they wait for the search icon)
	document.querySelector('.collections-layout')?.addEventListener('change', (event) => {
		if (!(event.target as HTMLElement).closest('.year-range')) apply();
	});
	/* Each year box checks itself with the browser's own validation: the pattern in DropdownItem.astro accepts an empty
	box (no limit) or a whole number of 1 to 4 digits, and the CSS shows the red border and the error text. The boxes are
	text inputs (not type="number") so the user can type anything and see the error, instead of the browser silently
	dropping letters. The one thing a pattern can't check is two boxes together: a From year after the To year matches
	nothing, so both boxes are marked invalid until it is fixed. */
	const yearError = yearForm?.closest('.dropdown-item')?.querySelector<HTMLElement>('.year-error');
	const checkYearRange = () => {
		const bothYears = !!fromYear?.value && !!toYear?.value && !fromYear.validity.patternMismatch && !toYear.validity.patternMismatch;
		const reversed = bothYears && Number(fromYear?.value) > Number(toYear?.value);
		[fromYear, toYear].forEach((box) => box?.setCustomValidity(reversed ? 'The From year must not be after the To year.' : ''));
		if (yearError) {
			yearError.textContent = reversed ? 'The From year must not be after the To year.' : 'Please enter a valid year.';
		}
	};
	[fromYear, toYear].forEach((box) => {
		box?.addEventListener('input', checkYearRange);
		box?.addEventListener('invalid', (event) => event.preventDefault()); // the red border and the error text replace the browser's pop-up
	});

	// The browser doesn't submit while a box is invalid, so the range that is already applied stays until both boxes are fine
	yearForm?.addEventListener('submit', (event) => {
		event.preventDefault(); // the search icon applies the range here instead of reloading the page
		appliedFrom = fromYear?.value ?? '';
		appliedTo = toYear?.value ?? '';
		publishYears();
		apply();
	});
	publishYears();
	apply();
}
