// How many pieces of confetti are in each burst
const PARTICLE_COUNT = 75;
export const ANIMATION_DURATION = 600; // also used by the page, which waits for it to finish on mobile
// When the pieces start to fade out, in milliseconds after the burst starts
const FADE_START = 500;
// The least a piece turns during the burst, in degrees
const MIN_ROTATION = 75;
// The most a piece turns during the burst, in degrees
const MAX_ROTATION = 180;
// The shortest distance a piece flies from the center of the button, in pixels
const MIN_DISTANCE = 70;
// The longest distance a piece flies from the center of the button, in pixels
const MAX_DISTANCE = 160;
// The shortest a piece's length can be, in pixels
const MIN_LENGTH = 6;
// The longest a piece's length can be, in pixels
const MAX_LENGTH = 12;
// The thinnest a piece can be, in pixels
const MIN_THICKNESS = 6;
// The thickest a piece can be, in pixels
const MAX_THICKNESS = 12;
const SPREAD = 100; // how far either side of straight up a particle can fly

/* The colors are CSS custom properties on the button (--confetti-color-1, --confetti-color-2, and so on), set in
collections.scss from the Sass color variables, because a script can't read Sass variables. */
function getConfettiColors(button: HTMLElement): string[] {
	// The button's computed styles, where the confetti color custom properties are read
	const styles = getComputedStyle(button);
	// The confetti colors found so far
	const colors: string[] = [];
	for (let index = 1; ; index++) {
		// The next confetti color, or an empty string when there are no more
		const color = styles.getPropertyValue(`--confetti-color-${index}`).trim();
		if (!color) {
			break;
		}
		colors.push(color);
	}
	return colors;
}

function randomBetween(min: number, max: number): number {
	return min + Math.random() * (max - min);
}

/* A piece of confetti and where it flies to, relative to the center of the button */
interface ConfettiParticle {
	particle: HTMLSpanElement;
	offsetX: number;
	offsetY: number;
	rotation: number;
}

function createParticle(originX: number, originY: number, colors: string[]): ConfettiParticle {
	// How long this piece of confetti is, in pixels
	const length = randomBetween(MIN_LENGTH, MAX_LENGTH);
	// How thick this piece of confetti is, in pixels
	const thickness = randomBetween(MIN_THICKNESS, MAX_THICKNESS);
	// The element that is the piece of confetti
	const particle = document.createElement("span");
	particle.className = "confetti-particle";
	particle.style.width = `${length}px`;
	particle.style.height = `${thickness}px`;
	particle.style.left = `${originX - length / 2}px`;
	particle.style.top = `${originY - thickness / 2}px`;
	particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

	/* Straight up is -90 degrees (the y axis points down on screen). Flying within SPREAD_DEGREES of it keeps every
	particle above the center of the button, so none ends up below it. */
	const angle = (-90 + randomBetween(-SPREAD, SPREAD)) * (Math.PI / 180);
	// How far this piece flies from the center of the button, in pixels
	const distance = randomBetween(MIN_DISTANCE, MAX_DISTANCE);
	// How far this piece turns while it flies, in degrees
	const rotation = randomBetween(MIN_ROTATION, MAX_ROTATION);
	return {
		particle,
		offsetX: Math.cos(angle) * distance,
		offsetY: Math.sin(angle) * distance,
		rotation,
	};
}

/* Rectangular confetti shower from the center of the button each time the pointer moves onto it. Every particle flies
upward in a fan above the button in a random direction while rotating 75 to 180 degrees, and fades out from 500ms to 600ms; the whole animation
lasts 600ms. The movement eases out, but the fade is linear and separate, so it happens at exactly those times. */
export function setupConfettiBurst(button: HTMLElement | null): void {
	if (!button) {
		return;
	}

	/* The button, now known not to be null. TypeScript forgets the null check above inside launchConfetti, so the function
	reads the button from this constant instead. */
	const confettiButton: HTMLElement = button;

	function launchConfetti(): void {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			return;
		}

		// The confetti colors set on the button
		const colors = getConfettiColors(confettiButton);
		if (colors.length === 0) {
			return;
		}

		// The button's position and size on screen
		const bounds = confettiButton.getBoundingClientRect();
		// The x position of the center of the button, where the confetti starts
		const originX = bounds.left + bounds.width / 2;
		// The y position of the center of the button, where the confetti starts
		const originY = bounds.top + bounds.height / 2;

		for (let index = 0; index < PARTICLE_COUNT; index++) {
			// The piece of confetti, and where and how far it flies
			const { particle, offsetX, offsetY, rotation } = createParticle(originX, originY, colors);
			document.body.appendChild(particle);

			particle.animate(
				[
					{ transform: "translate(0, 0) rotate(0deg)" },
					{ transform: `translate(${offsetX}px, ${offsetY}px) rotate(${rotation}deg)` },
				],
				{ duration: ANIMATION_DURATION, easing: "ease-out", fill: "forwards" },
			);

			// The fade-out animation, so the piece can be removed when it finishes
			const fade = particle.animate(
				[
					{ opacity: 1, offset: 0 },
					{ opacity: 1, offset: FADE_START / ANIMATION_DURATION },
					{ opacity: 0, offset: 1 },
				],
				{ duration: ANIMATION_DURATION, easing: "linear", fill: "forwards" },
			);
			fade.addEventListener("finish", () => {
				particle.remove();
			});
		}
	}

	button.addEventListener("mouseenter", launchConfetti);

	/* Pressing Enter or Space on the focused button counts as a click too, so it starts the confetti as well. A click
	from the keyboard has a detail of 0. A click from a mouse or a tap (detail 1 or more) is skipped because the pointer
	already started the confetti when it reached the button, and a second burst would play on top of it. */
	button.addEventListener("click", (event) => {
		if (event.detail === 0) {
			launchConfetti();
		}
	});
}
