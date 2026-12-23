/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import ClayForm from '@clayui/form';
import {
	SchemaOrgTypeProperty,
	isSchemaOrgPropertyCompatible,
} from '@liferay/layout-js-components-web';
import React, {useState} from 'react';

import MappingSelector from '../components/MappingSelector';
import PropertyLabel from './PropertyLabel';
import {Field, SelectedSource} from './types';

export default function MappableProperty({
	fieldKey,
	fields,
	name,
	onChange,
	property,
	required,
	selectedSource,
}: {
	fieldKey?: string;
	fields: Field[];
	name: string;
	onChange: (fieldKey?: string) => void;
	property: SchemaOrgTypeProperty;
	required: boolean;
	selectedSource: SelectedSource;
}) {
	const [touched, setTouched] = useState(false);

	const mappingRequired = required && !fieldKey && touched;

	return (
		<div className={mappingRequired ? 'has-warning' : undefined}>
			<MappingSelector
				fields={fields.filter((field) =>
					isSchemaOrgPropertyCompatible(property, field.type)
				)}
				helpMessage={
					mappingRequired ? (
						<ClayForm.FeedbackItem>
							<ClayForm.FeedbackIndicator symbol="warning-full" />

							{Liferay.Language.get('mapping-required')}
						</ClayForm.FeedbackItem>
					) : undefined
				}
				label={
					<PropertyLabel name={property.name} required={required} />
				}
				name={name}
				onChange={onChange}
				onClose={() => setTouched(true)}
				selectedFieldKey={fieldKey}
				selectedSource={selectedSource}
			/>
		</div>
	);
}
