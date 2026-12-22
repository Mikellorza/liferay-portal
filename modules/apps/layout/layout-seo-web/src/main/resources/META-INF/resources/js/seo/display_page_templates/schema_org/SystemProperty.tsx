/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayForm, {ClayInput} from '@clayui/form';
import {getSchemaOrgSystemPropertyDescription} from '@liferay/layout-js-components-web';
import React from 'react';

import {Field, SelectedSource} from './types';

const SYSTEM_PROPERTY_FIELD_KEYS: Record<string, string> = {
	author: 'author',
	dateModified: 'modifiedDate',
	datePublished: 'publishDate',
	url: 'displayPageURL',
};

export default function SystemProperty({
	fields,
	id,
	name,
	selectedSource,
}: {
	fields: Field[];
	id: string;
	name: string;
	selectedSource: SelectedSource;
}) {
	const descriptionId = `${id}_description`;

	const field = fields.find(
		({key}) => key === SYSTEM_PROPERTY_FIELD_KEYS[name]
	);

	return (
		<ClayForm.Group>
			<label htmlFor={id}>{name}</label>

			<ClayInput
				aria-describedby={descriptionId}
				id={id}
				readOnly
				value={
					field
						? [
								selectedSource.classTypeLabel ||
									selectedSource.classNameLabel,
								field.label,
							]
								.filter(Boolean)
								.join(': ')
						: ''
				}
			/>

			<ClayForm.Text id={descriptionId}>
				{getSchemaOrgSystemPropertyDescription(name)}
			</ClayForm.Text>
		</ClayForm.Group>
	);
}
