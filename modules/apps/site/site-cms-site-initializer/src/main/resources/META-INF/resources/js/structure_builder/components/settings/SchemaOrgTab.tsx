/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayAlert from '@clayui/alert';
import {Option, Picker} from '@clayui/core';
import ClayDropDown from '@clayui/drop-down';
import ClayForm from '@clayui/form';
import ClayList from '@clayui/list';
import ClayPanel from '@clayui/panel';
import {openConfirmModal} from '@liferay/layout-js-components-web';
import classNames from 'classnames';
import {useId} from 'frontend-js-components-web';
import {sub} from 'frontend-js-web';
import React, {useState} from 'react';

import RequiredMark from '../../../common/components/forms/RequiredMark';
import getLocalizedValue from '../../../common/utils/getLocalizedValue';
import {config} from '../../config';
import {useSelector, useStateDispatch} from '../../contexts/StateContext';
import selectStructure from '../../selectors/selectStructure';
import {SchemaOrgTypeProperty} from '../../types/SchemaOrgType';
import {SchemaOrgMapping, Structure} from '../../types/Structure';
import {Field} from '../../utils/field';
import getOwnFields from '../../utils/getOwnFields';
import {
	getCompatibleMappings,
	getSchemaOrgPropertyPath,
	getValidMappings,
	hasUnmappedRequiredProperty,
	isFieldCompatible,
} from '../../utils/schemaOrgData';

type Mappings = NonNullable<Structure['schemaOrgData']>['mappings'];

const FIXED_VALUE_OPTION = 'fixed-value';

const PICKER_MESSAGES = {
	itemDescribedby: Liferay.Language.get(
		'you-are-currently-on-a-text-element,-inside-of-a-list-box'
	),
	itemSelected: Liferay.Language.get('x-selected'),
	scrollToBottomAriaLabel: Liferay.Language.get('scroll-to-bottom'),
	scrollToTopAriaLabel: Liferay.Language.get('scroll-to-top'),
};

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

const UNMAPPED_OPTION = 'unmapped';

const MappingPickerTrigger = React.forwardRef<
	HTMLButtonElement,
	React.ButtonHTMLAttributes<HTMLButtonElement> & {mandatoryField: boolean}
>(({children, mandatoryField, ...otherProps}, ref) => (
	<button {...otherProps} ref={ref}>
		{children}

		{mandatoryField ? <MandatoryFieldMark /> : null}
	</button>
));

const getIndentationStyle = (depth: number) => ({
	paddingLeft: `${1.25 * depth}rem`,
});

export default function SchemaOrgTab() {
	const dispatch = useStateDispatch();

	const structure = useSelector(selectStructure);

	const typeSelectId = useId();

	const {children, schemaOrgData} = structure;

	const mappings = getValidMappings({
		children,
		mappings: schemaOrgData?.mappings ?? {},
	});

	const types = config.schemaOrgTypes ?? [];

	const type = types.find(({name}) => name === schemaOrgData?.type);

	const onTypeChange = async (name: string) => {
		const nextType = types.find((type) => type.name === name);

		if (!nextType || nextType === type) {
			return;
		}

		if (Object.keys(mappings).length) {
			const confirmed = await openConfirmModal({
				buttonLabel: Liferay.Language.get('change'),
				center: true,
				status: 'warning',
				text: Liferay.Language.get(
					'the-mappings-of-the-properties-that-also-exist-in-the-new-type-are-kept-and-the-rest-are-discarded'
				),
				title: Liferay.Language.get('change-type'),
			});

			if (!confirmed) {
				return;
			}
		}

		dispatch({
			schemaOrgData: {
				mappings: getCompatibleMappings({
					children,
					mappings,
					properties: nextType.properties,
				}),
				type: name,
			},
			type: 'set-schema-org-data',
		});
	};

	return (
		<div>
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
					fields={getOwnFields(children)}
					mappings={mappings}
					properties={type.properties}
					structureLabel={getLocalizedValue(structure.label)}
					typeName={type.name}
				/>
			) : (
				<p className="text-secondary">
					{Liferay.Language.get(
						'no-markup-is-generated-until-a-type-is-chosen'
					)}
				</p>
			)}
		</div>
	);
}

function PropertyMappingPanel({
	fields,
	mappings,
	properties,
	structureLabel,
	typeName,
}: {
	fields: Field[];
	mappings: Mappings;
	properties: SchemaOrgTypeProperty[];
	structureLabel: string;
	typeName: string;
}) {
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
				{hasUnmappedRequiredProperty({mappings, properties}) ? (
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
					properties={properties}
				/>
			</ClayPanel.Body>
		</ClayPanel>
	);
}

function PropertyList({
	fields,
	mappings,
	properties,
}: {
	fields: Field[];
	mappings: Mappings;
	properties: SchemaOrgTypeProperty[];
}) {
	const listId = useId();

	return (
		<ClayList showQuickActionsOnHover={false}>
			{getPropertyRows(properties).map(({names, property, required}) => {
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
					<PropertyMapping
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
): {names: string[]; property: SchemaOrgTypeProperty; required: boolean}[] {
	return [...properties]
		.sort(
			(property1, property2) =>
				(parentNames.length
					? Number(Boolean(property1.properties)) -
						Number(Boolean(property2.properties))
					: 0) ||
				Number(Boolean(property2.required)) -
					Number(Boolean(property1.required))
		)
		.flatMap((property) => {
			const names = [...parentNames, property.name];

			const required = parentRequired && Boolean(property.required);

			return [
				{names, property, required},
				...getPropertyRows(property.properties ?? [], names, required),
			];
		});
}

function PropertyGroup({
	depth,
	nameId,
	property,
	required,
}: {
	depth: number;
	nameId: string;
	property: SchemaOrgTypeProperty;
	required: boolean;
}) {
	return (
		<ClayList.Item header>
			<div style={getIndentationStyle(depth)}>
				<ClayList.ItemTitle className="mt-0">
					<label className="mb-0">
						<PropertyLabel
							id={nameId}
							name={property.name}
							required={required}
						/>
					</label>
				</ClayList.ItemTitle>

				<ClayList.ItemText className="mt-1" subtext>
					{property.type}
				</ClayList.ItemText>
			</div>
		</ClayList.Item>
	);
}

function PropertyMapping({
	depth,
	fields,
	mapping,
	nameIds,
	property,
	propertyPath,
	required,
}: {
	depth: number;
	fields: Field[];
	mapping?: SchemaOrgMapping;
	nameIds: string[];
	property: SchemaOrgTypeProperty;
	propertyPath: string;
	required: boolean;
}) {
	const dispatch = useStateDispatch();

	const [touched, setTouched] = useState(false);

	const feedbackId = useId();
	const selectId = useId();

	const mappedFieldUuid =
		mapping && 'fieldUuid' in mapping ? mapping.fieldUuid : null;

	const compatibleFields = fields.filter(
		(field) =>
			field.uuid === mappedFieldUuid || isFieldCompatible(field, property)
	);

	const mappingRequired = required && !mapping && touched;

	const selectedKey =
		mappedFieldUuid ?? (mapping ? FIXED_VALUE_OPTION : UNMAPPED_OPTION);

	return (
		<ClayList.Item className="align-items-center py-2" flex>
			<ClayList.ItemField expand>
				<div style={getIndentationStyle(depth)}>
					<ClayList.ItemTitle>
						<label
							className="mb-0"
							htmlFor={selectId}
							id={nameIds[depth]}
						>
							<PropertyLabel
								name={property.name}
								required={required}
							/>
						</label>
					</ClayList.ItemTitle>
				</div>
			</ClayList.ItemField>

			<ClayList.ItemField
				className={classNames('w-50', {
					'has-warning': mappingRequired,
					'structure-builder__mapped-field': mappedFieldUuid,
				})}
			>
				<Picker
					aria-describedby={mappingRequired ? feedbackId : undefined}
					aria-labelledby={nameIds.join(' ')}
					as={MappingPickerTrigger}
					id={selectId}
					mandatoryField={compatibleFields.some(
						(field) =>
							field.uuid === mappedFieldUuid && field.required
					)}
					messages={PICKER_MESSAGES}
					onActiveChange={(active: boolean) => {
						if (!active) {
							setTouched(true);
						}
					}}
					onSelectionChange={(key: React.Key) => {
						if (key === selectedKey) {
							return;
						}

						const field = fields.find(({uuid}) => uuid === key);

						dispatch({
							mapping: field && {fieldUuid: field.uuid},
							propertyPath,
							type: 'set-schema-org-mapping',
						});
					}}
					selectedKey={selectedKey}
				>
					<Option key={UNMAPPED_OPTION}>
						{`-- ${Liferay.Language.get('unmapped')} --`}
					</Option>

					{mapping && 'value' in mapping ? (
						<Option key={FIXED_VALUE_OPTION}>
							{sub(
								Liferay.Language.get('fixed-value-x'),
								mapping.value
							)}
						</Option>
					) : null}

					{compatibleFields.length ? (
						<ClayDropDown.Group
							header={Liferay.Language.get('compatible-fields')}
						>
							{compatibleFields.map((field) => {
								const label = getLocalizedValue(field.label);

								return (
									<Option key={field.uuid} textValue={label}>
										{label}

										{field.required ? (
											<MandatoryFieldMark />
										) : null}
									</Option>
								);
							})}
						</ClayDropDown.Group>
					) : null}
				</Picker>

				{mappedFieldUuid || mappingRequired ? (
					<ClayForm.FeedbackGroup id={feedbackId}>
						<ClayForm.FeedbackItem>
							<ClayForm.FeedbackIndicator
								symbol={
									mappedFieldUuid
										? 'dynamic-data-mapping'
										: 'warning-full'
								}
							/>

							{mappedFieldUuid
								? Liferay.Language.get('mapped')
								: Liferay.Language.get('mapping-required')}
						</ClayForm.FeedbackItem>
					</ClayForm.FeedbackGroup>
				) : null}
			</ClayList.ItemField>
		</ClayList.Item>
	);
}

function MandatoryFieldMark() {
	return (
		<>
			<span aria-hidden="true" className="ml-1 text-warning">
				*
			</span>

			<span className="sr-only">{Liferay.Language.get('required')}</span>
		</>
	);
}

function SystemProperty({
	depth,
	property,
}: {
	depth: number;
	property: SchemaOrgTypeProperty;
}) {
	return (
		<ClayList.Item className="align-items-center py-2" flex>
			<ClayList.ItemField expand>
				<div style={getIndentationStyle(depth)}>
					<ClayList.ItemTitle>
						<PropertyLabel name={property.name} required={false} />
					</ClayList.ItemTitle>
				</div>
			</ClayList.ItemField>

			<ClayList.ItemField className="w-50">
				<ClayList.ItemText subtext>
					{SYSTEM_PROPERTY_DESCRIPTIONS[property.name] ??
						Liferay.Language.get(
							'this-value-is-generated-automatically'
						)}
				</ClayList.ItemText>
			</ClayList.ItemField>
		</ClayList.Item>
	);
}

function PropertyLabel({
	id,
	name,
	required,
}: {
	id?: string;
	name: string;
	required: boolean;
}) {
	return (
		<>
			<span className="font-weight-semi-bold" id={id}>
				{name}
			</span>

			{required ? <RequiredMark /> : null}
		</>
	);
}
