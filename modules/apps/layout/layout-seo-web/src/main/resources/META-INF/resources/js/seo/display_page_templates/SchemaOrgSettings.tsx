/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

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

interface Props {
	structuredData: StructuredData;
}

export default function SchemaOrgSettings({structuredData}: Props) {
	const enabledHelpTextId = useId();

	const [enabled, setEnabled] = useState(structuredData.enabled);

	return (
		<ClayForm.Group>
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
	);
}
