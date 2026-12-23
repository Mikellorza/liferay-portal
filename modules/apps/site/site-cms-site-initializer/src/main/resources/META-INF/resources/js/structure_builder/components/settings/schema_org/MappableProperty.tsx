/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {Option, Picker} from '@clayui/core';
import ClayDropDown from '@clayui/drop-down';
import ClayForm from '@clayui/form';
import ClayList from '@clayui/list';
import {SchemaOrgTypeProperty} from '@liferay/layout-js-components-web';
import classNames from 'classnames';
import {useId} from 'frontend-js-components-web';
import React, {useState} from 'react';

import RequiredMark from '../../../../common/components/forms/RequiredMark';
import getLocalizedValue from '../../../../common/utils/getLocalizedValue';
import {useStateDispatch} from '../../../contexts/StateContext';
import {SchemaOrgMapping} from '../../../types/Structure';
import {Uuid} from '../../../types/Uuid';
import {Field} from '../../../utils/field';
import getIndentationStyle from '../../../utils/getIndentationStyle';
import {isFieldCompatible} from '../../../utils/schemaOrgData';
import PropertyLabel from './PropertyLabel';

const OPTION_UNMAPPED = 'unmapped';

const PICKER_MESSAGES = {
	itemDescribedby: Liferay.Language.get(
		'you-are-currently-on-a-text-element,-inside-of-a-list-box'
	),
	itemSelected: Liferay.Language.get('x-selected'),
	scrollToBottomAriaLabel: Liferay.Language.get('scroll-to-bottom'),
	scrollToTopAriaLabel: Liferay.Language.get('scroll-to-top'),
};

const MappingPickerTrigger = React.forwardRef<
	HTMLButtonElement,
	React.ButtonHTMLAttributes<HTMLButtonElement> & {showRequiredMark: boolean}
>(({children, showRequiredMark, ...otherProps}, ref) => (
	<button {...otherProps} ref={ref}>
		{children}

		{showRequiredMark ? <RequiredMark /> : null}
	</button>
));

export default function MappableProperty({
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

	const mappedFieldUuid = mapping?.fieldUuid;

	const compatibleFields = fields.filter(
		(field) =>
			field.uuid === mappedFieldUuid || isFieldCompatible(field, property)
	);

	const mappingRequired = required && !mapping && touched;

	const selectedKey = mappedFieldUuid ?? OPTION_UNMAPPED;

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
					UNSAFE_menuClassName="structure-builder__mapping-menu"
					aria-describedby={mappingRequired ? feedbackId : undefined}
					aria-labelledby={nameIds.join(' ')}
					as={MappingPickerTrigger}
					className="structure-builder__mapping-picker"
					id={selectId}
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

						dispatch({
							mapping:
								key === OPTION_UNMAPPED
									? undefined
									: {fieldUuid: key as Uuid},
							propertyPath,
							type: 'set-schema-org-mapping',
						});
					}}
					selectedKey={selectedKey}
					showRequiredMark={compatibleFields.some(
						(field) =>
							field.uuid === mappedFieldUuid && field.required
					)}
				>
					<Option key={OPTION_UNMAPPED}>
						{`-- ${Liferay.Language.get('unmapped')} --`}
					</Option>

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
											<RequiredMark />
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
