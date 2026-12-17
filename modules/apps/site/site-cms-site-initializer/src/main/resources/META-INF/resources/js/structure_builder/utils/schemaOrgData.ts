/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {
	ObjectDefinition,
	StructuredDataProperty,
} from '../../common/types/ObjectDefinition';
import {SchemaOrgTypeProperty} from '../types/SchemaOrgType';
import {SchemaOrgMapping, Structure} from '../types/Structure';
import {Uuid} from '../types/Uuid';
import {Field, FieldType} from './field';
import getOwnFields from './getOwnFields';

type Mappings = NonNullable<Structure['schemaOrgData']>['mappings'];

const INFO_FIELD_TYPES: Record<FieldType, string> = {
	'boolean': 'boolean',
	'date': 'date',
	'datetime': 'date-time',
	'decimal': 'number',
	'email': 'email',
	'integer': 'number',
	'location': 'location',
	'long-text': 'long-text',
	'phone-number': 'phone-number',
	'rich-text': 'html',
	'select-from-list': 'select',
	'text': 'text',
	'upload': 'file',
};

const PROPERTY_PATH_SEPARATOR = '.';

export function buildStructuredData({
	children,
	properties,
	schemaOrgData,
}: {
	children: Structure['children'];
	properties: SchemaOrgTypeProperty[];
	schemaOrgData: NonNullable<Structure['schemaOrgData']>;
}): ObjectDefinition['structuredData'] {
	const fieldNames = new Map(
		getOwnFields(children).map((field) => [field.uuid, field.name])
	);

	const structuredDataProperties: StructuredDataProperty[] = [];

	for (const [propertyPath, mapping] of Object.entries(
		getValidMappings({children, mappings: schemaOrgData.mappings})
	)) {
		const names = propertyPath.split(PROPERTY_PATH_SEPARATOR);

		let siblings = structuredDataProperties;
		let siblingProperties = properties;

		for (const parentName of names.slice(0, -1)) {
			const parentProperty = siblingProperties.find(
				(property) => property.name === parentName
			);

			siblings = getNestedProperties(
				siblings,
				parentName,
				parentProperty?.type
			);
			siblingProperties = parentProperty?.properties ?? [];
		}

		const name = names[names.length - 1];

		siblings.push(
			'fieldUuid' in mapping
				? {fieldKey: fieldNames.get(mapping.fieldUuid), name}
				: {name, value: mapping.value}
		);
	}

	return {structuredDataProperties, type: schemaOrgData.type};
}

export function getCompatibleMappings({
	children,
	mappings,
	properties,
}: {
	children: Structure['children'];
	mappings: Mappings;
	properties: SchemaOrgTypeProperty[];
}): Mappings {
	const fields = new Map(
		getOwnFields(children).map((field) => [field.uuid, field])
	);

	return Object.fromEntries(
		Object.entries(mappings).filter(([propertyPath, mapping]) => {
			const property = findProperty(
				properties,
				propertyPath.split(PROPERTY_PATH_SEPARATOR)
			);

			if (!property || property.properties || property.system) {
				return false;
			}

			if ('value' in mapping) {
				return true;
			}

			const field = fields.get(mapping.fieldUuid);

			return Boolean(field && isFieldCompatible(field, property));
		})
	);
}

export function getSchemaOrgData({
	children,
	objectDefinition,
}: {
	children: Structure['children'];
	objectDefinition: ObjectDefinition;
}): Structure['schemaOrgData'] {
	const {structuredData} = objectDefinition;

	if (!structuredData?.type) {
		return undefined;
	}

	const fieldUuids = new Map(
		getOwnFields(children).map((field) => [field.name, field.uuid])
	);

	return {
		mappings: Object.fromEntries(
			getMappingEntries({
				fieldUuids,
				structuredDataProperties:
					structuredData.structuredDataProperties,
			})
		),
		type: structuredData.type,
	};
}

export function getSchemaOrgPropertyPath(names: string[]) {
	return names.join(PROPERTY_PATH_SEPARATOR);
}

export function getValidMappings({
	children,
	mappings,
}: {
	children: Structure['children'];
	mappings: Mappings;
}): Mappings {
	const fieldUuids = new Set(
		getOwnFields(children).map((field) => field.uuid)
	);

	return Object.fromEntries(
		Object.entries(mappings).filter(([, mapping]) =>
			'fieldUuid' in mapping
				? fieldUuids.has(mapping.fieldUuid)
				: Boolean(mapping.value)
		)
	);
}

export function hasUnmappedRequiredProperty({
	mappings,
	parentNames = [],
	properties,
}: {
	mappings: Mappings;
	parentNames?: string[];
	properties: SchemaOrgTypeProperty[];
}): boolean {
	return properties.some((property) => {
		if (!property.required || property.system) {
			return false;
		}

		const names = [...parentNames, property.name];

		if (property.properties) {
			return hasUnmappedRequiredProperty({
				mappings,
				parentNames: names,
				properties: property.properties,
			});
		}

		return !mappings[getSchemaOrgPropertyPath(names)];
	});
}

export function isFieldCompatible(
	field: Field,
	property: SchemaOrgTypeProperty
) {
	const infoFieldType =
		'multiselection' in field && field.multiselection
			? 'multiselect'
			: INFO_FIELD_TYPES[field.type];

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

function getMappingEntries({
	fieldUuids,
	parentNames = [],
	structuredDataProperties = [],
}: {
	fieldUuids: Map<Field['name'], Uuid>;
	parentNames?: string[];
	structuredDataProperties?: StructuredDataProperty[];
}): Array<[string, SchemaOrgMapping]> {
	const entries: Array<[string, SchemaOrgMapping]> = [];

	for (const property of structuredDataProperties) {
		const names = [...parentNames, property.name];

		if (property.structuredDataProperties) {
			entries.push(
				...getMappingEntries({
					fieldUuids,
					parentNames: names,
					structuredDataProperties: property.structuredDataProperties,
				})
			);

			continue;
		}

		const fieldUuid =
			property.fieldKey && fieldUuids.get(property.fieldKey);

		const propertyPath = getSchemaOrgPropertyPath(names);

		if (fieldUuid) {
			entries.push([propertyPath, {fieldUuid}]);
		}
		else if (property.value) {
			entries.push([propertyPath, {value: property.value}]);
		}
	}

	return entries;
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
