/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {
	filterCompatibleSchemaOrgMappings,
	getSchemaOrgFieldKeyEntries,
	getSchemaOrgPropertyRows,
	getSchemaOrgSystemPropertyDescription,
	getStructuredDataProperties,
	hasUnmappedRequiredSchemaOrgProperty,
	isSchemaOrgPropertyCompatible,
} from '../../src/main/resources/META-INF/resources/js/utils/schemaOrg';

const PROPERTIES = [
	{fieldTypes: ['text'], name: 'description'},
	{
		name: 'location',
		properties: [
			{fieldTypes: ['text'], name: 'name', required: true},
			{
				name: 'address',
				properties: [{fieldTypes: ['text'], name: 'streetAddress'}],
				type: 'PostalAddress',
			},
		],
		required: true,
		type: 'Place',
	},
	{fieldTypes: ['date', 'date-time'], name: 'startDate', required: true},
	{name: 'url', system: true},
];

describe('filterCompatibleSchemaOrgMappings', () => {
	it('keeps the mappings of compatible properties of the type', () => {
		expect(
			filterCompatibleSchemaOrgMappings({
				isCompatible: (fieldType, property) =>
					isSchemaOrgPropertyCompatible(property, fieldType),
				mappings: {
					'description': 'text',
					'location': 'text',
					'location.name': 'text',
					'startDate': 'text',
					'unknown': 'text',
					'url': 'text',
				},
				properties: PROPERTIES,
			})
		).toEqual({'description': 'text', 'location.name': 'text'});
	});
});

describe('getSchemaOrgFieldKeyEntries', () => {
	it('gets the field of each mapped property by its path', () => {
		expect(
			getSchemaOrgFieldKeyEntries({
				structuredDataProperties: [
					{fieldKey: 'title', name: 'description'},
					{
						name: 'location',
						structuredDataProperties: [
							{fieldKey: 'venue', name: 'name'},
							{name: 'url'},
						],
						type: 'Place',
					},
				],
			})
		).toEqual([
			['description', 'title'],
			['location.name', 'venue'],
		]);
	});
});

describe('getSchemaOrgPropertyRows', () => {
	it('lists required properties first and nested properties after their parent', () => {
		expect(
			getSchemaOrgPropertyRows(PROPERTIES).map(({names, required}) => [
				names.join('.'),
				required,
			])
		).toEqual([
			['location', true],
			['location.name', true],
			['location.address', false],
			['location.address.streetAddress', false],
			['startDate', true],
			['description', false],
			['url', false],
		]);
	});
});

describe('getSchemaOrgSystemPropertyDescription', () => {
	it('describes where generated properties get their value', () => {
		expect(getSchemaOrgSystemPropertyDescription('author')).toBe(
			'this-value-is-generated-from-the-author-of-the-entry'
		);
		expect(getSchemaOrgSystemPropertyDescription('identifier')).toBe(
			'this-value-is-generated-automatically'
		);
	});
});

describe('getStructuredDataProperties', () => {
	it('nests the mapped properties with the type of each level', () => {
		expect(
			getStructuredDataProperties({
				fieldKeys: {
					'description': 'title',
					'location.address.streetAddress': 'street',
					'location.name': 'venue',
				},
				properties: PROPERTIES,
			})
		).toEqual([
			{fieldKey: 'title', name: 'description'},
			{
				name: 'location',
				structuredDataProperties: [
					{
						name: 'address',
						structuredDataProperties: [
							{fieldKey: 'street', name: 'streetAddress'},
						],
						type: 'PostalAddress',
					},
					{fieldKey: 'venue', name: 'name'},
				],
				type: 'Place',
			},
		]);
	});
});

describe('hasUnmappedRequiredSchemaOrgProperty', () => {
	const rows = getSchemaOrgPropertyRows(PROPERTIES);

	it('detects required properties without a mapping', () => {
		expect(
			hasUnmappedRequiredSchemaOrgProperty({
				mappings: {'location.name': 'venue'},
				rows,
			})
		).toBe(true);
	});

	it('ignores levels and generated properties', () => {
		expect(
			hasUnmappedRequiredSchemaOrgProperty({
				mappings: {'location.name': 'venue', 'startDate': 'date'},
				rows,
			})
		).toBe(false);
	});
});

describe('isSchemaOrgPropertyCompatible', () => {
	it('accepts the field types of the property', () => {
		expect(isSchemaOrgPropertyCompatible(PROPERTIES[2], 'date-time')).toBe(
			true
		);
	});

	it('rejects other field types', () => {
		expect(isSchemaOrgPropertyCompatible(PROPERTIES[2], 'text')).toBe(
			false
		);
	});
});
