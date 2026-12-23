/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {Option, Picker} from '@clayui/core';
import ClayForm, {ClayToggle} from '@clayui/form';
import {
	SchemaOrgType,
	SchemaOrgTypeProperty,
	StructuredDataProperty,
	confirmSchemaOrgTypeChange,
	filterCompatibleSchemaOrgMappings,
	getSchemaOrgFieldKeyEntries,
	getStructuredDataProperties,
	isSchemaOrgPropertyCompatible,
} from '@liferay/layout-js-components-web';
import {useId} from 'frontend-js-components-web';
import React, {useMemo, useState} from 'react';

import PropertyMappingPanel from './schema_org/PropertyMappingPanel';
import {Field, Mappings, SelectedSource} from './schema_org/types';

const PICKER_MESSAGES = {
	itemDescribedby: Liferay.Language.get(
		'you-are-currently-on-a-text-element,-inside-of-a-list-box'
	),
	itemSelected: Liferay.Language.get('x-selected'),
	scrollToBottomAriaLabel: Liferay.Language.get('scroll-to-bottom'),
	scrollToTopAriaLabel: Liferay.Language.get('scroll-to-top'),
};

type StructuredData = {
	enabled: boolean;
	structuredDataProperties: StructuredDataProperty[];
	type: string;
};

const EMPTY_STRUCTURED_DATA: StructuredData = {
	enabled: false,
	structuredDataProperties: [],
	type: '',
};

interface Props {
	fields: Field[];
	inheritedStructuredData?: StructuredData;
	portletNamespace: string;
	selectedSource: SelectedSource;
	structuredData?: StructuredData;
	types: SchemaOrgType[];
}

export default function SchemaOrgSettings({
	fields,
	inheritedStructuredData,
	portletNamespace,
	selectedSource,
	structuredData,
	types,
}: Props) {
	const enabledHelpTextId = useId();
	const typeSelectId = useId();

	const initialStructuredData =
		structuredData ?? inheritedStructuredData ?? EMPTY_STRUCTURED_DATA;

	const initialMappings = useMemo(
		() =>
			getInitialMappings({
				fields,
				structuredData: initialStructuredData,
				types,
			}),
		[fields, initialStructuredData, types]
	);

	const [enabled, setEnabled] = useState(initialStructuredData.enabled);
	const [mappings, setMappings] = useState<Mappings>(initialMappings);
	const [typeName, setTypeName] = useState(initialStructuredData.type);

	const type = types.find(({name}) => name === typeName);

	const value = getStructuredDataValue({enabled, mappings, type});

	const overridden =
		Boolean(structuredData) ||
		enabled !== initialStructuredData.enabled ||
		typeName !== initialStructuredData.type ||
		!isSameMappings(mappings, initialMappings);

	const onTypeChange = async (name: string) => {
		const nextType = types.find((type) => type.name === name);

		if (!nextType || nextType === type) {
			return;
		}

		if (
			Object.keys(mappings).length &&
			!(await confirmSchemaOrgTypeChange())
		) {
			return;
		}

		setMappings(
			getCompatibleMappings({
				fields,
				mappings,
				properties: nextType.properties,
			})
		);
		setTypeName(name);
	};

	return (
		<>
			{value && overridden ? (
				<input
					name={`${portletNamespace}structuredData`}
					type="hidden"
					value={value}
				/>
			) : null}

			<ClayForm.Group className="mb-4">
				<ClayToggle
					aria-describedby={enabledHelpTextId}
					label={Liferay.Language.get('enable-schema.org')}
					onToggle={setEnabled}
					toggled={enabled}
				/>

				<ClayForm.FeedbackGroup id={enabledHelpTextId}>
					<ClayForm.FeedbackItem className="font-weight-normal text-secondary">
						{Liferay.Language.get(
							'this-adds-json-ld-to-the-head-of-this-page.-turn-it-off-if-the-page-already-adds-its-own.-the-values-are-kept-for-when-you-turn-it-back-on'
						)}
					</ClayForm.FeedbackItem>
				</ClayForm.FeedbackGroup>
			</ClayForm.Group>

			{enabled ? (
				<>
					<ClayForm.Group className="mb-4">
						<label htmlFor={typeSelectId}>
							{Liferay.Language.get('schema.org-type')}
						</label>

						<Picker
							id={typeSelectId}
							items={types}
							messages={PICKER_MESSAGES}
							onSelectionChange={(key: React.Key) =>
								onTypeChange(String(key))
							}
							placeholder={Liferay.Language.get('select-a-type')}
							selectedKey={type?.name ?? ''}
						>
							{({name}) => <Option key={name}>{name}</Option>}
						</Picker>
					</ClayForm.Group>

					{type ? (
						<PropertyMappingPanel
							fields={fields}
							key={type.name}
							mappings={mappings}
							onMappingChange={(propertyPath, fieldKey) =>
								setMappings((mappings) =>
									setMapping(mappings, propertyPath, fieldKey)
								)
							}
							portletNamespace={portletNamespace}
							properties={type.properties}
							selectedSource={selectedSource}
						/>
					) : (
						<p className="small text-secondary">
							{Liferay.Language.get(
								'no-markup-is-generated-until-a-type-is-chosen'
							)}
						</p>
					)}
				</>
			) : null}
		</>
	);
}

function getCompatibleMappings({
	fields,
	mappings,
	properties,
}: {
	fields: Field[];
	mappings: Mappings;
	properties: SchemaOrgTypeProperty[];
}): Mappings {
	return filterCompatibleSchemaOrgMappings({
		isCompatible: (fieldKey, property) =>
			fields.some(
				(field) =>
					field.key === fieldKey &&
					isSchemaOrgPropertyCompatible(property, field.type)
			),
		mappings,
		properties,
	});
}

function getInitialMappings({
	fields,
	structuredData,
	types,
}: {
	fields: Field[];
	structuredData: StructuredData;
	types: SchemaOrgType[];
}): Mappings {
	const type = types.find(({name}) => name === structuredData.type);

	return getCompatibleMappings({
		fields,
		mappings: Object.fromEntries(
			getSchemaOrgFieldKeyEntries({
				structuredDataProperties:
					structuredData.structuredDataProperties,
			})
		),
		properties: type?.properties ?? [],
	});
}

function getStructuredDataValue({
	enabled,
	mappings,
	type,
}: {
	enabled: boolean;
	mappings: Mappings;
	type?: SchemaOrgType;
}) {
	if (!type) {
		return null;
	}

	return JSON.stringify({
		enabled,
		structuredDataProperties: getStructuredDataProperties({
			fieldKeys: mappings,
			properties: type.properties,
		}),
		type: type.name,
	});
}

function isSameMappings(mappings: Mappings, otherMappings: Mappings) {
	const propertyPaths = Object.keys(mappings);

	return (
		propertyPaths.length === Object.keys(otherMappings).length &&
		propertyPaths.every(
			(propertyPath) =>
				mappings[propertyPath] === otherMappings[propertyPath]
		)
	);
}

function setMapping(
	mappings: Mappings,
	propertyPath: string,
	fieldKey?: string
): Mappings {
	const nextMappings = {...mappings};

	if (fieldKey) {
		nextMappings[propertyPath] = fieldKey;
	}
	else {
		delete nextMappings[propertyPath];
	}

	return nextMappings;
}
