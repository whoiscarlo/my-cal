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

// A `static {}` block counts as static even though the parser gives it no `static` flag.
const isStaticMember = (member) => {
	return member.type === 'StaticBlock' || member.static === true;
};

const isConstructor = (member) => {
	return member.type === 'MethodDefinition' && member.kind === 'constructor';
};

// `constructor(public name: string)` declares instance fields, so the class holds state.
const hasParameterProperties = (constructor) => {
	return constructor.value.params.some((param) => param.type === 'TSParameterProperty');
};

/* A class whose members are all static only groups functions: export plain
 * functions instead. A class with instance members may still have a static factory. */
const noStaticOnlyClass = {
	meta: { type: 'problem', messages: { staticOnly: 'A class of only static members: export plain functions (house-style.md).' } },
	create: (context) => {
		return {
			ClassBody: (node) => {
				const constructors = node.body.filter(isConstructor);
				if (constructors.some(hasParameterProperties)) return;
				const members = node.body.filter((member) => !isConstructor(member));
				if (members.length > 0 && members.every(isStaticMember)) {
					context.report({ node: node.parent, messageId: 'staticOnly' });
				}
			},
		};
	},
};

const PASCAL_CASE = /^[A-Z]/;

// The name a function is stored under, or null for one passed straight into a call or JSX.
const getFunctionName = (node) => {
	const parent = node.parent;
	if (parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier') return parent.id.name;
	if (parent.type === 'Property' || parent.type === 'PropertyDefinition' || parent.type === 'MethodDefinition') {
		return parent.key.type === 'Identifier' ? parent.key.name : '[computed]';
	}
	return null;
};

// Every `type Name = (...) => ...` in the file. Aliases imported from other files need type information.
const collectFunctionAliases = (program) => {
	const names = new Set();
	for (const statement of program.body) {
		const declaration = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
		if (declaration?.type === 'TSTypeAliasDeclaration' && declaration.typeAnnotation.type === 'TSFunctionType') {
			names.add(declaration.id.name);
		}
	}
	return names;
};

const isFunctionType = (typeNode, aliases) => {
	if (typeNode.type === 'TSFunctionType') return true;
	if (typeNode.type === 'TSTypeReference' && typeNode.typeName.type === 'Identifier') return aliases.has(typeNode.typeName.name);
	if (typeNode.type === 'TSUnionType') return typeNode.types.some((member) => isFunctionType(member, aliases));
	if (typeNode.type === 'TSTypeLiteral') {
		return typeNode.members.some((member) => member.type === 'TSMethodSignature' || (member.typeAnnotation && isFunctionType(member.typeAnnotation.typeAnnotation, aliases)));
	}
	return false;
};

// `cb = () => {}` and `...rest: T` wrap the typed node one level down.
const getParamType = (param) => {
	const target = param.type === 'AssignmentPattern' ? param.left : param;
	return target.typeAnnotation?.typeAnnotation ?? null;
};

/* Our own named helpers must not take a function to decide what they do.
 * Callbacks passed into .map, Solid APIs or JSX are not named, so they pass.
 * Components (PascalCase) take event handlers as props, which the platform needs. */
const noFunctionParams = {
	meta: { type: 'problem', messages: { functionParam: 'A helper must not take a function to decide what it does: write one helper per case (house-style.md).' } },
	create: (context) => {
		let aliases = new Set();
		const check = (node) => {
			const name = getFunctionName(node);
			if (name === null || PASCAL_CASE.test(name)) return;
			for (const param of node.params) {
				const typeNode = getParamType(param);
				if (typeNode && isFunctionType(typeNode, aliases)) context.report({ node: param, messageId: 'functionParam' });
			}
		};
		return {
			Program: (program) => {
				aliases = collectFunctionAliases(program);
			},
			ArrowFunctionExpression: check,
			FunctionExpression: check,
		};
	},
};

export default {
	rules: {
		'no-dashes': noDashes,
		'no-static-only-class': noStaticOnlyClass,
		'no-function-params': noFunctionParams,
	},
};
