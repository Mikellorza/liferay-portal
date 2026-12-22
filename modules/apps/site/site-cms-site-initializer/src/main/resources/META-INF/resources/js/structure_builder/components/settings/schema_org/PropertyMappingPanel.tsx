/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayList from '@clayui/list';
import ClayPanel from '@clayui/panel';
import {
	SchemaOrgPropertyRow,
	SchemaOrgRequiredPropertiesAlert,
	SchemaOrgTypeProperty,
	getSchemaOrgPropertyPath,
	getSchemaOrgPropertyRows,
	hasUnmappedRequiredSchemaOrgProperty,
} from '@liferay/layout-js-components-web';
import {useId} from 'frontend-js-components-web';
import React from 'react';

import {SchemaOrgData} from '../../../types/Structure';
import {Field} from '../../../utils/field';
import MappableProperty from './MappableProperty';
import PropertyGroup from './PropertyGroup';
import SystemProperty from './SystemProperty';

export default function PropertyMappingPanel({
	fields,
	mappings,
	properties,
	structureLabel,
}: {
	fields: Field[];
	mappings: SchemaOrgData['mappings'];
	properties: SchemaOrgTypeProperty[];
	structureLabel: string;
}) {
	const rows = getSchemaOrgPropertyRows(properties);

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
				{hasUnmappedRequiredSchemaOrgProperty({mappings, rows}) ? (
					<SchemaOrgRequiredPropertiesAlert label={structureLabel} />
				) : null}

				<PropertyList fields={fields} mappings={mappings} rows={rows} />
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
	rows: SchemaOrgPropertyRow[];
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
