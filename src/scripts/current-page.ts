/* The value for a link's aria-current attribute: "page" when the link goes to the page being shown (so screen readers can
announce "current page"), and nothing otherwise. A trailing slash makes no difference ("/blog" and "/blog/" are the same page). */
export function currentPage(pathname: string, href?: string) {
	const withoutTrailingSlash = (path: string) => path.replace(/\/+$/, '') || '/';
	return href && withoutTrailingSlash(pathname) === withoutTrailingSlash(href) ? 'page' : undefined;
}
