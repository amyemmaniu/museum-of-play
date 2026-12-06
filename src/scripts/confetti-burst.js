const PARTICLE_COUNT = 50;
export const ANIMATION_DURATION = 600; // also used by the page, which waits for it to finish on mobile
const FADE_START = 500;
const MIN_ROTATION = 75;
const MAX_ROTATION = 180;
const MIN_DISTANCE = 70;
const MAX_DISTANCE = 160;
const MIN_LENGTH = 6;
const MAX_LENGTH = 12;
const MIN_THICKNESS = 6;
const MAX_THICKNESS = 12;
const SPREAD = 100; // how far either side of straight up a particle can fly

/* The colors are CSS custom properties on the button (--confetti-color-1, --confetti-color-2, and so on), set in
collections.scss from the Sass color variables, because a script can't read Sass variables. */
function getConfettiColors(button) {
	const styles = getComputedStyle(button);
	const colors = [];
	for (let index = 1; ; index++) {
		const color = styles.getPropertyValue(`--confetti-color-${index}`).trim();
		if (!color) {
			break;
		}
		colors.push(color);
	}
	return colors;
}

function randomBetween(min, max) {
	return min + Math.random() * (max - min);
}

function createParticle(originX, originY, colors) {
	const length = randomBetween(MIN_LENGTH, MAX_LENGTH);
	const thickness = randomBetween(MIN_THICKNESS, MAX_THICKNESS);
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
	const distance = randomBetween(MIN_DISTANCE, MAX_DISTANCE);
	const rotation = randomBetween(MIN_ROTATION, MAX_ROTATION);
	return {
		particle,
		x: Math.cos(angle) * distance,
		y: Math.sin(angle) * distance,
		rotation,
	};
}

/* Rectangular confetti shower from the center of the button each time the pointer moves onto it. Every particle flies
upward in a fan above the button in a random direction while rotating 75 to 180 degrees, and fades out from 500ms to 600ms; the whole animation
lasts 600ms. The movement eases out, but the fade is linear and separate, so it happens at exactly those times. */
export function setupConfettiBurst(button) {
	if (!button) {
		return;
	}

	button.addEventListener("mouseenter", () => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			return;
		}

		const colors = getConfettiColors(button);
		if (colors.length === 0) {
			return;
		}

		const bounds = button.getBoundingClientRect();
		const originX = bounds.left + bounds.width / 2;
		const originY = bounds.top + bounds.height / 2;

		for (let index = 0; index < PARTICLE_COUNT; index++) {
			const { particle, x, y, rotation } = createParticle(originX, originY, colors);
			document.body.appendChild(particle);

			particle.animate(
				[
					{ transform: "translate(0, 0) rotate(0deg)" },
					{ transform: `translate(${x}px, ${y}px) rotate(${rotation}deg)` },
				],
				{ duration: ANIMATION_DURATION, easing: "ease-out", fill: "forwards" },
			);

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
	});
}
