/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayAlert from '@clayui/alert';
import ClayList from '@clayui/list';
import ClayPanel from '@clayui/panel';
import {useId} from 'frontend-js-components-web';
import {sub} from 'frontend-js-web';
import React from 'react';

import {SchemaOrgTypeProperty} from '../../../types/SchemaOrgType';
import {SchemaOrgData} from '../../../types/Structure';
import {Field} from '../../../utils/field';
import {getSchemaOrgPropertyPath} from '../../../utils/schemaOrgData';
import MappableProperty from './MappableProperty';
import PropertyGroup from './PropertyGroup';
import SystemProperty from './SystemProperty';

const REQUIRED_PROPERTIES_MESSAGES: Record<string, string> = {
	Event: Liferay.Language.get(
		'without-them-entries-of-x-will-not-appear-as-event-rich-results'
	),
	JobPosting: Liferay.Language.get(
		'without-them-entries-of-x-will-not-appear-as-job-listings'
	),
	Product: Liferay.Language.get(
		'without-them-entries-of-x-will-not-appear-as-product-snippets'
	),
};

type PropertyRow = {
	names: string[];
	property: SchemaOrgTypeProperty;
	required: boolean;
};

export default function PropertyMappingPanel({
	fields,
	mappings,
	properties,
	structureLabel,
	typeName,
}: {
	fields: Field[];
	mappings: SchemaOrgData['mappings'];
	properties: SchemaOrgTypeProperty[];
	structureLabel: string;
	typeName: string;
}) {
	const rows = getPropertyRows(properties);

	const hasUnmappedRequiredProperty = rows.some(
		({names, property, required}) =>
			required &&
			!property.properties &&
			!property.system &&
			!mappings[getSchemaOrgPropertyPath(names)]
	);

	return (
		<ClayPanel
			collapsable
			defaultExpanded={true}
			displayTitle={
				<ClayPanel.Title className="panel-title text-secondary">
					{Liferay.Language.get('property-mapping')}
				</ClayPanel.Title>
			}
			displayType="unstyled"
			showCollapseIcon={true}
		>
			<ClayPanel.Body className="pt-3">
				{hasUnmappedRequiredProperty ? (
					<ClayAlert
						displayType="warning"
						role={null}
						title={Liferay.Language.get(
							'map-all-required-properties'
						)}
					>
						{`${sub(
							REQUIRED_PROPERTIES_MESSAGES[typeName] ??
								Liferay.Language.get(
									'without-them-entries-of-x-will-not-appear-as-rich-results'
								),
							structureLabel
						)} ${Liferay.Language.get(
							'the-json-ld-is-still-generated-with-the-properties-that-are-mapped'
						)}`}
					</ClayAlert>
				) : null}

				<PropertyList
					fields={fields}
					key={typeName}
					mappings={mappings}
					rows={rows}
				/>
			</ClayPanel.Body>
		</ClayPanel>
	);
}

function PropertyList({
	fields,
	mappings,
	rows,
}: {
	fields: Field[];
	mappings: SchemaOrgData['mappings'];
	rows: PropertyRow[];
}) {
	const listId = useId();

	return (
		<ClayList showQuickActionsOnHover={false}>
			{rows.map(({names, property, required}) => {
				const depth = names.length - 1;

				const nameIds = names.map(
					(_, index) =>
						`${listId}-${getSchemaOrgPropertyPath(
							names.slice(0, index + 1)
						)}`
				);

				const propertyPath = getSchemaOrgPropertyPath(names);

				if (property.properties) {
					return (
						<PropertyGroup
							depth={depth}
							key={propertyPath}
							nameId={nameIds[depth]}
							property={property}
							required={required}
						/>
					);
				}

				if (property.system) {
					return (
						<SystemProperty
							depth={depth}
							key={propertyPath}
							property={property}
						/>
					);
				}

				return (
					<MappableProperty
						depth={depth}
						fields={fields}
						key={propertyPath}
						mapping={mappings[propertyPath]}
						nameIds={nameIds}
						property={property}
						propertyPath={propertyPath}
						required={required}
					/>
				);
			})}
		</ClayList>
	);
}

function getPropertyRows(
	properties: SchemaOrgTypeProperty[],
	parentNames: string[] = [],
	parentRequired = true
): PropertyRow[] {
	const sortedProperties = sortProperties(
		properties,
		Boolean(parentNames.length)
	);

	return sortedProperties.flatMap((property) => {
		const names = [...parentNames, property.name];

		const required = parentRequired && Boolean(property.required);

		return [
			{names, property, required},
			...getPropertyRows(property.properties ?? [], names, required),
		];
	});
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

	// Place objects last so their siblings do not look like part of them

	return [
		...sortedProperties.filter(({properties}) => !properties),
		...sortedProperties.filter(({properties}) => properties),
	];
}
