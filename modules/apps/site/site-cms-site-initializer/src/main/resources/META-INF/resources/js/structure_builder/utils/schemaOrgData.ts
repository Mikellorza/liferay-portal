/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {
	SchemaOrgTypeProperty,
	filterCompatibleSchemaOrgMappings,
	getSchemaOrgFieldKeyEntries,
	getStructuredDataProperties,
	isSchemaOrgPropertyCompatible,
} from '@liferay/layout-js-components-web';

import {ObjectDefinition} from '../../common/types/ObjectDefinition';
import {SchemaOrgData, Structure} from '../types/Structure';
import {Field, getInfoFieldType} from './field';

type Mappings = SchemaOrgData['mappings'];

export function buildStructuredData({
	fields,
	properties,
	schemaOrgData,
}: {
	fields: Field[];
	properties: SchemaOrgTypeProperty[];
	schemaOrgData: SchemaOrgData;
}): ObjectDefinition['structuredData'] {
	const fieldNames = new Map(fields.map((field) => [field.uuid, field.name]));

	return {
		enabled: schemaOrgData.enabled,
		structuredDataProperties: getStructuredDataProperties({
			fieldKeys: Object.fromEntries(
				Object.entries(
					getValidMappings({fields, mappings: schemaOrgData.mappings})
				).map(([propertyPath, mapping]) => [
					propertyPath,
					fieldNames.get(mapping.fieldUuid),
				])
			),
			properties,
		}),
		type: schemaOrgData.type,
	};
}

export function getCompatibleMappings({
	fields,
	mappings,
	properties,
}: {
	fields: Field[];
	mappings: Mappings;
	properties: SchemaOrgTypeProperty[];
}): Mappings {
	return filterCompatibleSchemaOrgMappings({
		isCompatible: (mapping, property) => {
			const field = fields.find(({uuid}) => uuid === mapping.fieldUuid);

			return Boolean(field && isFieldCompatible(field, property));
		},
		mappings,
		properties,
	});
}

export function getSchemaOrgData({
	fields,
	objectDefinition,
}: {
	fields: Field[];
	objectDefinition: ObjectDefinition;
}): Structure['schemaOrgData'] {
	const {structuredData} = objectDefinition;

	if (!structuredData?.type) {
		return undefined;
	}

	const fieldUuids = new Map(fields.map((field) => [field.name, field.uuid]));

	const mappings: Mappings = {};

	for (const [propertyPath, fieldKey] of getSchemaOrgFieldKeyEntries({
		structuredDataProperties: structuredData.structuredDataProperties,
	})) {
		const fieldUuid = fieldUuids.get(fieldKey);

		if (fieldUuid) {
			mappings[propertyPath] = {fieldUuid};
		}
	}

	return {
		enabled: structuredData.enabled ?? false,
		mappings,
		type: structuredData.type,
	};
}

export function getValidMappings({
	fields,
	mappings,
}: {
	fields: Field[];
	mappings: Mappings;
}): Mappings {
	const fieldUuids = new Set(fields.map((field) => field.uuid));

	return Object.fromEntries(
		Object.entries(mappings).filter(([, mapping]) =>
			fieldUuids.has(mapping.fieldUuid)
		)
	);
}

export function isFieldCompatible(
	field: Field,
	property: SchemaOrgTypeProperty
) {
	return isSchemaOrgPropertyCompatible(property, getInfoFieldType(field));
}
