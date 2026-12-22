/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {
	SchemaOrgPropertyRow,
	SchemaOrgTypeProperty,
	StructuredDataProperty,
} from '../types/SchemaOrg';

const PROPERTY_PATH_SEPARATOR = '.';

const SYSTEM_PROPERTY_DESCRIPTIONS: Record<string, string> = {
	author: Liferay.Language.get(
		'this-value-is-generated-from-the-author-of-the-entry'
	),
	dateModified: Liferay.Language.get(
		'this-value-is-generated-from-the-last-modified-date'
	),
	datePublished: Liferay.Language.get(
		'this-value-is-generated-from-the-publish-date'
	),
	inLanguage: Liferay.Language.get(
		'this-value-is-generated-from-the-language-of-the-entry'
	),
	url: Liferay.Language.get(
		'this-value-is-generated-from-the-default-display-page'
	),
};

export function filterCompatibleSchemaOrgMappings<T>({
	isCompatible,
	mappings,
	properties,
}: {
	isCompatible: (mapping: T, property: SchemaOrgTypeProperty) => boolean;
	mappings: Record<string, T>;
	properties: SchemaOrgTypeProperty[];
}): Record<string, T> {
	return Object.fromEntries(
		Object.entries(mappings).filter(([propertyPath, mapping]) => {
			const property = findProperty(
				properties,
				propertyPath.split(PROPERTY_PATH_SEPARATOR)
			);

			return Boolean(
				property &&
					!property.properties &&
					!property.system &&
					isCompatible(mapping, property)
			);
		})
	);
}

export function getSchemaOrgFieldKeyEntries({
	parentNames = [],
	structuredDataProperties = [],
}: {
	parentNames?: string[];
	structuredDataProperties?: StructuredDataProperty[];
}): Array<[string, string]> {
	const entries: Array<[string, string]> = [];

	for (const property of structuredDataProperties) {
		const names = [...parentNames, property.name];

		if (property.structuredDataProperties) {
			entries.push(
				...getSchemaOrgFieldKeyEntries({
					parentNames: names,
					structuredDataProperties: property.structuredDataProperties,
				})
			);

			continue;
		}

		if (property.fieldKey) {
			entries.push([getSchemaOrgPropertyPath(names), property.fieldKey]);
		}
	}

	return entries;
}

export function getSchemaOrgPropertyPath(names: string[]) {
	return names.join(PROPERTY_PATH_SEPARATOR);
}

export function getSchemaOrgSystemPropertyDescription(name: string) {
	return (
		SYSTEM_PROPERTY_DESCRIPTIONS[name] ??
		Liferay.Language.get('this-value-is-generated-automatically')
	);
}

export function getSchemaOrgPropertyRows(
	properties: SchemaOrgTypeProperty[],
	parentNames: string[] = [],
	parentRequired = true
): SchemaOrgPropertyRow[] {
	const sortedProperties = sortProperties(
		properties,
		Boolean(parentNames.length)
	);

	return sortedProperties.flatMap((property) => {
		const names = [...parentNames, property.name];

		const required = parentRequired && Boolean(property.required);

		return [
			{names, property, required},
			...getSchemaOrgPropertyRows(
				property.properties ?? [],
				names,
				required
			),
		];
	});
}

export function getStructuredDataProperties({
	fieldKeys,
	properties,
}: {
	fieldKeys: Record<string, string | undefined>;
	properties: SchemaOrgTypeProperty[];
}) {
	const structuredDataProperties: StructuredDataProperty[] = [];

	for (const [propertyPath, fieldKey] of Object.entries(fieldKeys)) {
		const names = propertyPath.split(PROPERTY_PATH_SEPARATOR);

		let siblings = structuredDataProperties;

		for (let index = 0; index < names.length - 1; index++) {
			siblings = getNestedProperties(
				siblings,
				names[index],
				findProperty(properties, names.slice(0, index + 1))?.type
			);
		}

		const name = names[names.length - 1];

		siblings.push({fieldKey, name});
	}

	return structuredDataProperties;
}

export function hasUnmappedRequiredSchemaOrgProperty({
	mappings,
	rows,
}: {
	mappings: Record<string, unknown>;
	rows: SchemaOrgPropertyRow[];
}) {
	return rows.some(
		({names, property, required}) =>
			required &&
			!property.properties &&
			!property.system &&
			!mappings[getSchemaOrgPropertyPath(names)]
	);
}

export function isSchemaOrgPropertyCompatible(
	property: SchemaOrgTypeProperty,
	infoFieldType: string
) {
	return Boolean(property.fieldTypes?.includes(infoFieldType));
}

function findProperty(
	properties: SchemaOrgTypeProperty[],
	[name, ...nestedNames]: string[]
): SchemaOrgTypeProperty | undefined {
	const property = properties.find((property) => property.name === name);

	if (!property || !nestedNames.length) {
		return property;
	}

	return findProperty(property.properties ?? [], nestedNames);
}

function getNestedProperties(
	structuredDataProperties: StructuredDataProperty[],
	name: string,
	type?: string
) {
	const property = structuredDataProperties.find(
		(property) => property.name === name
	);

	if (property?.structuredDataProperties) {
		return property.structuredDataProperties;
	}

	const nestedProperties: StructuredDataProperty[] = [];

	structuredDataProperties.push({
		name,
		structuredDataProperties: nestedProperties,
		type,
	});

	return nestedProperties;
}

function sortProperties(
	properties: SchemaOrgTypeProperty[],
	isNested: boolean
): SchemaOrgTypeProperty[] {
	const sortedProperties = [
		...properties.filter(({required}) => required),
		...properties.filter(({required}) => !required),
	];

	if (!isNested) {
		return sortedProperties;
	}

	return [
		...sortedProperties.filter(({properties}) => !properties),
		...sortedProperties.filter(({properties}) => properties),
	];
}
