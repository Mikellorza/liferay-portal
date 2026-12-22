/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayPanel from '@clayui/panel';
import {
	SchemaOrgPropertyRow,
	SchemaOrgRequiredPropertiesAlert,
	SchemaOrgTypeProperty,
	getSchemaOrgPropertyPath,
	getSchemaOrgPropertyRows,
	hasUnmappedRequiredSchemaOrgProperty,
} from '@liferay/layout-js-components-web';
import React from 'react';

import MappableProperty from './MappableProperty';
import PropertyGroup from './PropertyGroup';
import SystemProperty from './SystemProperty';
import {Field, Mappings, SelectedSource} from './types';

export default function PropertyMappingPanel({
	fields,
	mappings,
	onMappingChange,
	portletNamespace,
	properties,
	selectedSource,
}: {
	fields: Field[];
	mappings: Mappings;
	onMappingChange: (propertyPath: string, fieldKey?: string) => void;
	portletNamespace: string;
	properties: SchemaOrgTypeProperty[];
	selectedSource: SelectedSource;
}) {
	const rows = getSchemaOrgPropertyRows(properties);

	const renderRows = (parentNames: string[]): React.ReactNode =>
		getChildRows(rows, parentNames).map(({names, property, required}) => {
			const propertyPath = getSchemaOrgPropertyPath(names);

			if (property.properties) {
				return (
					<PropertyGroup
						key={propertyPath}
						property={property}
						required={required}
					>
						{renderRows(names)}
					</PropertyGroup>
				);
			}

			const name = `${portletNamespace}schemaOrgMapping--${propertyPath}--`;

			if (property.system) {
				return (
					<SystemProperty
						fields={fields}
						id={name}
						key={propertyPath}
						name={property.name}
						selectedSource={selectedSource}
					/>
				);
			}

			return (
				<MappableProperty
					fieldKey={mappings[propertyPath]}
					fields={fields}
					key={propertyPath}
					name={name}
					onChange={(fieldKey?: string) =>
						onMappingChange(propertyPath, fieldKey)
					}
					property={property}
					required={required}
					selectedSource={selectedSource}
				/>
			);
		});

	return (
		<ClayPanel
			className="dpt-mapping dpt-schema-org-properties"
			collapsable
			defaultExpanded
			displayTitle={
				<ClayPanel.Title className="panel-title text-secondary">
					{Liferay.Language.get('properties')}
				</ClayPanel.Title>
			}
			displayType="unstyled"
			showCollapseIcon
		>
			<ClayPanel.Body className="pt-3">
				{hasUnmappedRequiredSchemaOrgProperty({mappings, rows}) ? (
					<SchemaOrgRequiredPropertiesAlert
						label={
							selectedSource.classTypeLabel ||
							selectedSource.classNameLabel ||
							''
						}
					/>
				) : null}

				{renderRows([])}
			</ClayPanel.Body>
		</ClayPanel>
	);
}

function getChildRows(rows: SchemaOrgPropertyRow[], parentNames: string[]) {
	return rows.filter(
		({names}) =>
			names.length === parentNames.length + 1 &&
			parentNames.every((name, index) => names[index] === name)
	);
}
