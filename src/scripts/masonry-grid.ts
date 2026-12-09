/* Packs the children of a CSS grid like bricks: each card sits directly under the card above it, with only the grid's
 column-gap between them, however tall the cards beside it are.
 The grid (see .collections-cards) uses rows 1px tall, so each card can span as many rows as it is tall. The browser then
 places the cards in order, each in the column that is free soonest. This script measures the cards and sets their spans. */

export function setupMasonryGrid(containerSelector: string) {
	// The grid whose children are packed
	const container = document.querySelector<HTMLElement>(containerSelector);
	if (!container) {
		return;
	}

	// The stylesheet's column-gap is also the space wanted between rows, so it is read from there instead of repeated here
	const gap = () => parseFloat(getComputedStyle(container).columnGap) || 0;

	function place(card: HTMLElement) {
		if (card.hidden) {
			return;
		}
		// How many 1px rows the card spans: its height plus the gap below it
		const rows = Math.ceil(card.getBoundingClientRect().height + gap());
		card.style.gridRowEnd = `span ${rows}`;
	}

	/* A card's height changes when the grid's width changes (the image scales), when its image loads, and when it goes from
	hidden to shown, so observing each card covers all of them. A card's height doesn't depend on its span (the cards are
	aligned to the start of their rows), so setting the span can't trigger the observer again. */
	const observer = new ResizeObserver((entries) => {
		entries.forEach((entry) => place(entry.target as HTMLElement));
	});

	container.classList.add('is-masonry');
	Array.from(container.children).forEach((child) => {
		place(child as HTMLElement);
		observer.observe(child);
	});
}
