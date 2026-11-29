/* Local lint rules for the parts of the house style a selector cannot see.
 * Dashes are matched by code point (2013, 2014) so this file stays free of them. */

const DASH_PATTERN = /[\u2013\u2014]/g;

// No em or en dash anywhere in the file: strings, JSX text and comments alike.
const noDashes = {
	meta: { type: 'problem', messages: { dash: 'No em or en dash anywhere (house-style.md). Use a comma, colon, full stop or "to".' } },
	create: (context) => {
		return {
			Program: () => {
				const sourceCode = context.sourceCode;
				const matches = sourceCode.text.matchAll(DASH_PATTERN);
				for (const match of matches) {
					const loc = sourceCode.getLocFromIndex(match.index);
					context.report({ loc, messageId: 'dash' });
				}
			},
		};
	},
};

const isStaticMember = (member) => {
	return member.static === true;
};

const isConstructor = (member) => {
	return member.type === 'MethodDefinition' && member.kind === 'constructor';
};

/* A class whose members are all static only groups functions: export plain
 * functions instead. A class with instance members may still have a static factory. */
const noStaticOnlyClass = {
	meta: { type: 'problem', messages: { staticOnly: 'A class of only static members: export plain functions (house-style.md).' } },
	create: (context) => {
		return {
			ClassBody: (node) => {
				const members = node.body.filter((member) => !isConstructor(member));
				if (members.length > 0 && members.every(isStaticMember)) {
					context.report({ node: node.parent, messageId: 'staticOnly' });
				}
			},
		};
	},
};

export default {
	rules: {
		'no-dashes': noDashes,
		'no-static-only-class': noStaticOnlyClass,
	},
};
