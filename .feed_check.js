const { XMLParser } = require('fast-xml-parser');
const fs = require('fs');
const xml = fs.readFileSync('/tmp/yt.xml', 'utf8');

function pick(o, name) {
	if (!o || typeof o !== 'object') return undefined;
	const k = Object.keys(o).find((key) => key === name || key.endsWith(':' + name));
	return k ? o[k] : undefined;
}
function mapFeed(parsed) {
	const feed = pick(parsed, 'feed') || parsed;
	const raw = pick(feed, 'entry');
	const entries = Array.isArray(raw) ? raw : raw ? [raw] : [];
	return entries.map((e) => {
		const videoId = pick(e, 'videoId') || String(pick(e, 'id') || '').split(':').pop();
		const author = pick(e, 'author');
		return {
			videoId,
			title: pick(e, 'title'),
			published: pick(e, 'published'),
			url: 'https://www.youtube.com/watch?v=' + videoId,
			channel: author ? pick(author, 'name') : undefined,
		};
	});
}

const configs = {
	'explicit-array': { ignoreAttributes: false, attributeNamePrefix: '', explicitArray: true },
	'single-obj': { ignoreAttributes: false, attributeNamePrefix: '', explicitArray: false },
	'ns-removed': { ignoreAttributes: false, attributeNamePrefix: '', removeNSPrefix: true },
	default: {},
};
for (const [label, opts] of Object.entries(configs)) {
	const parsed = new XMLParser(opts).parse(xml);
	const items = mapFeed(parsed);
	console.log(label, '->', items.length, 'items');
	console.log('  first:', JSON.stringify(items[0]));
}
