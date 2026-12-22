/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {Option, Picker} from '@clayui/core';
import ClayForm, {ClayToggle} from '@clayui/form';
import {useId} from 'frontend-js-components-web';
import React, {useState} from 'react';

type StructuredDataProperty = {
	fieldKey?: string;
	name: string;
	structuredDataProperties?: StructuredDataProperty[];
};

type StructuredData = {
	enabled: boolean;
	structuredDataProperties: StructuredDataProperty[];
	type: string;
};

type SchemaOrgType = {
	name: string;
};

interface Props {
	structuredData: StructuredData;
	types: SchemaOrgType[];
}

const PICKER_MESSAGES = {
	itemDescribedby: Liferay.Language.get(
		'you-are-currently-on-a-text-element,-inside-of-a-list-box'
	),
	itemSelected: Liferay.Language.get('x-selected'),
	scrollToBottomAriaLabel: Liferay.Language.get('scroll-to-bottom'),
	scrollToTopAriaLabel: Liferay.Language.get('scroll-to-top'),
};

export default function SchemaOrgSettings({structuredData, types}: Props) {
	const enabledHelpTextId = useId();

	const typeSelectId = useId();

	const [enabled, setEnabled] = useState(structuredData.enabled);
	const [typeName, setTypeName] = useState(structuredData.type);

	const type = types.find(({name}) => name === typeName);

	return (
		<>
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
								setTypeName(String(key))
							}
							placeholder={Liferay.Language.get('select-a-type')}
							selectedKey={type?.name ?? ''}
						>
							{({name}) => <Option key={name}>{name}</Option>}
						</Picker>
					</ClayForm.Group>

					{type ? null : (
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
